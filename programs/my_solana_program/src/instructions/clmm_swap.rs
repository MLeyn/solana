use anchor_lang::{prelude::*, solana_program::{instruction::{AccountMeta, Instruction}, program::invoke_signed}};
use anchor_spl::token_interface::TokenAccount;
use crate::{constants::RAYDIUM_DEVNET_CLMM_PROGRAM_ID, state::VaultConfig};

#[derive(Accounts)]
pub struct SwapThroughVault<'info> {
    pub authority: Signer<'info>,
    #[account(seeds = [b"vault_config"], bump = config.bump, has_one = authority)]
    pub config: Account<'info, VaultConfig>,
    /// CHECK: constrained to the official Raydium Devnet CLMM program ID.
    #[account(address = RAYDIUM_DEVNET_CLMM_PROGRAM_ID)]
    pub clmm_program: UncheckedAccount<'info>,
    #[account(mut, constraint = vault_input.owner == config.key())]
    pub vault_input: InterfaceAccount<'info, TokenAccount>,
    #[account(mut, constraint = vault_output.owner == config.key())]
    pub vault_output: InterfaceAccount<'info, TokenAccount>,
}

pub fn swap_through_vault(
    ctx: Context<SwapThroughVault>,
    amount_in: u64,
    minimum_out: u64,
) -> Result<()> {
    require!(amount_in > 0 && minimum_out > 0, crate::error::ErrorCode::ZeroAmount);
    require!(ctx.accounts.vault_input.key() != ctx.accounts.vault_output.key(), crate::error::ErrorCode::InvalidSwapAccounts);
    require!(ctx.accounts.vault_input.mint != ctx.accounts.vault_output.mint, crate::error::ErrorCode::InvalidSwapAccounts);
    require!(
        ctx.remaining_accounts.iter().any(|account| account.key() == ctx.accounts.config.key())
            && ctx.remaining_accounts.iter().any(|account| account.key() == ctx.accounts.vault_input.key())
            && ctx.remaining_accounts.iter().any(|account| account.key() == ctx.accounts.vault_output.key()),
        crate::error::ErrorCode::InvalidSwapAccounts
    );

    let input_before = ctx.accounts.vault_input.amount;
    let output_before = ctx.accounts.vault_output.amount;
    let mut data = vec![43, 4, 237, 11, 26, 201, 30, 98];
    data.extend_from_slice(&amount_in.to_le_bytes());
    data.extend_from_slice(&minimum_out.to_le_bytes());
    data.extend_from_slice(&0u128.to_le_bytes());
    data.push(1);

    let accounts = ctx.remaining_accounts.iter().map(|account| {
        let signer = account.is_signer || account.key() == ctx.accounts.config.key();
        if account.is_writable {
            AccountMeta::new(account.key(), signer)
        } else {
            AccountMeta::new_readonly(account.key(), signer)
        }
    }).collect();
    let instruction = Instruction {
        program_id: RAYDIUM_DEVNET_CLMM_PROGRAM_ID,
        accounts,
        data,
    };
    let mut infos = ctx.remaining_accounts.to_vec();
    infos.push(ctx.accounts.clmm_program.to_account_info());
    let bump = [ctx.accounts.config.bump];
    let signer_seeds: &[&[u8]] = &[b"vault_config", &bump];
    invoke_signed(&instruction, &infos, &[signer_seeds])?;

    ctx.accounts.vault_input.reload()?;
    ctx.accounts.vault_output.reload()?;
    let spent = input_before.saturating_sub(ctx.accounts.vault_input.amount);
    let received = ctx.accounts.vault_output.amount.saturating_sub(output_before);
    require!(spent == amount_in, crate::error::ErrorCode::InvalidSwapAccounts);
    require!(received >= minimum_out, crate::error::ErrorCode::SlippageExceeded);
    msg!("Vault CLMM swap: spent {}, received {}", spent, received);
    Ok(())
}
