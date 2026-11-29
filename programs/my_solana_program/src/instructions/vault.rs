use anchor_lang::prelude::*;
use anchor_spl::{
    associated_token::AssociatedToken,
    token_interface::{self, Burn, Mint, MintTo, TokenAccount, TokenInterface, TransferChecked},
};

use crate::state::{UserVault, VaultConfig};

#[derive(Accounts)]
#[instruction(share_decimals: u8)]
pub struct InitializeVault<'info> {
    #[account(mut)]
    pub authority: Signer<'info>,
    #[account(
        init,
        payer = authority,
        space = 8 + VaultConfig::INIT_SPACE,
        seeds = [b"vault_config"],
        bump
    )]
    pub config: Account<'info, VaultConfig>,
    pub underlying_mint: InterfaceAccount<'info, Mint>,
    #[account(
        init,
        payer = authority,
        seeds = [b"share_mint"],
        bump,
        mint::decimals = underlying_mint.decimals,
        mint::authority = config,
        mint::token_program = token_program
    )]
    pub share_mint: InterfaceAccount<'info, Mint>,
    #[account(
        init,
        payer = authority,
        associated_token::mint = underlying_mint,
        associated_token::authority = config,
        associated_token::token_program = token_program
    )]
    pub vault_token_account: InterfaceAccount<'info, TokenAccount>,
    pub token_program: Interface<'info, TokenInterface>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub system_program: Program<'info, System>,
    pub rent: Sysvar<'info, Rent>,
}

#[derive(Accounts)]
pub struct Deposit<'info> {
    #[account(mut)]
    pub authority: Signer<'info>,
    #[account(seeds = [b"vault_config"], bump = config.bump, has_one = underlying_mint, has_one = share_mint)]
    pub config: Account<'info, VaultConfig>,
    pub underlying_mint: InterfaceAccount<'info, Mint>,
    #[account(mut, seeds = [b"share_mint"], bump = config.share_mint_bump)]
    pub share_mint: InterfaceAccount<'info, Mint>,
    #[account(
        init_if_needed,
        payer = authority,
        space = 8 + UserVault::INIT_SPACE,
        seeds = [b"user_vault", authority.key().as_ref()],
        bump
    )]
    pub user_vault: Account<'info, UserVault>,
    #[account(mut, associated_token::mint = underlying_mint, associated_token::authority = authority, associated_token::token_program = token_program)]
    pub user_underlying: InterfaceAccount<'info, TokenAccount>,
    #[account(mut, associated_token::mint = underlying_mint, associated_token::authority = config, associated_token::token_program = token_program)]
    pub vault_underlying: InterfaceAccount<'info, TokenAccount>,
    #[account(mut, associated_token::mint = share_mint, associated_token::authority = authority, associated_token::token_program = token_program)]
    pub user_shares: InterfaceAccount<'info, TokenAccount>,
    pub token_program: Interface<'info, TokenInterface>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Withdraw<'info> {
    #[account(mut)]
    pub authority: Signer<'info>,
    #[account(seeds = [b"vault_config"], bump = config.bump, has_one = underlying_mint, has_one = share_mint)]
    pub config: Account<'info, VaultConfig>,
    pub underlying_mint: InterfaceAccount<'info, Mint>,
    #[account(mut, seeds = [b"share_mint"], bump = config.share_mint_bump)]
    pub share_mint: InterfaceAccount<'info, Mint>,
    #[account(mut, seeds = [b"user_vault", authority.key().as_ref()], bump = user_vault.bump, has_one = authority)]
    pub user_vault: Account<'info, UserVault>,
    #[account(mut, associated_token::mint = underlying_mint, associated_token::authority = authority, associated_token::token_program = token_program)]
    pub user_underlying: InterfaceAccount<'info, TokenAccount>,
    #[account(mut, associated_token::mint = underlying_mint, associated_token::authority = config, associated_token::token_program = token_program)]
    pub vault_underlying: InterfaceAccount<'info, TokenAccount>,
    #[account(mut, associated_token::mint = share_mint, associated_token::authority = authority, associated_token::token_program = token_program)]
    pub user_shares: InterfaceAccount<'info, TokenAccount>,
    pub token_program: Interface<'info, TokenInterface>,
}

pub fn initialize_vault(ctx: Context<InitializeVault>) -> Result<()> {
    let config = &mut ctx.accounts.config;
    config.authority = ctx.accounts.authority.key();
    config.underlying_mint = ctx.accounts.underlying_mint.key();
    config.share_mint = ctx.accounts.share_mint.key();
    config.bump = ctx.bumps.config;
    config.share_mint_bump = ctx.bumps.share_mint;
    msg!("Vault initialized; share mint: {}", config.share_mint);
    Ok(())
}

pub fn deposit(ctx: Context<Deposit>, amount: u64) -> Result<()> {
    require!(amount > 0, crate::error::ErrorCode::ZeroAmount);
    require!(ctx.accounts.user_underlying.amount >= amount, crate::error::ErrorCode::InsufficientFunds);
    let user = &mut ctx.accounts.user_vault;
    if user.authority == Pubkey::default() {
        user.authority = ctx.accounts.authority.key();
        user.bump = ctx.bumps.user_vault;
    }
    let decimals = ctx.accounts.underlying_mint.decimals;
    token_interface::transfer_checked(
        CpiContext::new(ctx.accounts.token_program.to_account_info(), TransferChecked {
            from: ctx.accounts.user_underlying.to_account_info(),
            mint: ctx.accounts.underlying_mint.to_account_info(),
            to: ctx.accounts.vault_underlying.to_account_info(),
            authority: ctx.accounts.authority.to_account_info(),
        }), amount, decimals,
    )?;
    token_interface::mint_to(
        CpiContext::new(ctx.accounts.token_program.to_account_info(), MintTo {
            mint: ctx.accounts.share_mint.to_account_info(),
            to: ctx.accounts.user_shares.to_account_info(),
            authority: ctx.accounts.config.to_account_info(),
        }).with_signer(&[&[b"vault_config", &[ctx.accounts.config.bump]]]),
        amount,
    )?;
    user.shares_issued = user.shares_issued.checked_add(amount).ok_or(crate::error::ErrorCode::MathOverflow)?;
    msg!("Deposited {} base units; issued equal shares", amount);
    Ok(())
}

pub fn withdraw(ctx: Context<Withdraw>, share_amount: u64) -> Result<()> {
    require!(share_amount > 0, crate::error::ErrorCode::ZeroAmount);
    require!(ctx.accounts.user_shares.amount >= share_amount, crate::error::ErrorCode::InsufficientFunds);
    require!(ctx.accounts.vault_underlying.amount >= share_amount, crate::error::ErrorCode::InsufficientFunds);
    token_interface::burn(
        CpiContext::new(ctx.accounts.token_program.to_account_info(), Burn {
            mint: ctx.accounts.share_mint.to_account_info(),
            from: ctx.accounts.user_shares.to_account_info(),
            authority: ctx.accounts.authority.to_account_info(),
        }), share_amount,
    )?;
    let bump = [ctx.accounts.config.bump];
    let seeds: &[&[u8]] = &[b"vault_config", &bump];
    token_interface::transfer_checked(
        CpiContext::new(ctx.accounts.token_program.to_account_info(), TransferChecked {
            from: ctx.accounts.vault_underlying.to_account_info(),
            mint: ctx.accounts.underlying_mint.to_account_info(),
            to: ctx.accounts.user_underlying.to_account_info(),
            authority: ctx.accounts.config.to_account_info(),
        }).with_signer(&[seeds]), share_amount, ctx.accounts.underlying_mint.decimals,
    )?;
    ctx.accounts.user_vault.shares_issued = ctx.accounts.user_vault.shares_issued.checked_sub(share_amount).ok_or(crate::error::ErrorCode::InsufficientFunds)?;
    msg!("Burned {} shares and returned underlying tokens", share_amount);
    Ok(())
}



#[derive(Accounts)]
pub struct AddVaultAsset<'info> {
    #[account(mut)]
    pub authority: Signer<'info>,
    #[account(seeds = [b"vault_config"], bump = config.bump, has_one = authority)]
    pub config: Account<'info, VaultConfig>,
    pub mint: InterfaceAccount<'info, Mint>,
    #[account(
        init_if_needed,
        payer = authority,
        associated_token::mint = mint,
        associated_token::authority = config,
        associated_token::token_program = token_program
    )]
    pub vault_token_account: InterfaceAccount<'info, TokenAccount>,
    pub token_program: Interface<'info, TokenInterface>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub system_program: Program<'info, System>,
}

pub fn add_vault_asset(_ctx: Context<AddVaultAsset>) -> Result<()> {
    msg!("Vault ATA initialized for the selected mint");
    Ok(())
}
