use anchor_lang::prelude::*;

pub mod constants;
pub mod error;
pub mod instructions;
pub mod state;

use instructions::*;

declare_id!("714AawqgpXw5cyr1K6coa7n69f3fTLoAw5WHsVVxYEkm");

#[program]
pub mod my_solana_program {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        instructions::initialize::handle_initialize(ctx)
    }

    pub fn increment(ctx: Context<Increment>) -> Result<()> {
        instructions::increment::handle_increment(ctx)
    }

    pub fn create_profile(ctx: Context<CreateProfile>, name: String, bio: String) -> Result<()> {
        instructions::profile::handle_create_profile(ctx, name, bio)
    }

    pub fn update_profile(ctx: Context<UpdateProfile>, name: String, bio: String) -> Result<()> {
        instructions::profile::handle_update_profile(ctx, name, bio)
    }

    pub fn add_vault_asset(ctx: Context<AddVaultAsset>) -> Result<()> {
        instructions::vault::add_vault_asset(ctx)
    }

    pub fn initialize_vault(ctx: Context<InitializeVault>) -> Result<()> {
        instructions::vault::initialize_vault(ctx)
    }

    pub fn deposit(ctx: Context<Deposit>, amount: u64) -> Result<()> {
        instructions::vault::deposit(ctx, amount)
    }

    pub fn withdraw(ctx: Context<Withdraw>, share_amount: u64) -> Result<()> {
        instructions::vault::withdraw(ctx, share_amount)
    }

    pub fn swap_through_vault(
        ctx: Context<SwapThroughVault>,
        amount_in: u64,
        minimum_out: u64,
    ) -> Result<()> {
        instructions::clmm_swap::swap_through_vault(ctx, amount_in, minimum_out)
    }
}
