use anchor_lang::prelude::*;

#[account]
#[derive(InitSpace)]
pub struct Counter {
    pub count: u64,
    pub authority: Pubkey,
}
#[account]
#[derive(InitSpace)]
pub struct Profile {
    pub authority: Pubkey,

    #[max_len(32)]
    pub name: String,

    #[max_len(160)]
    pub bio: String,

    pub bump: u8,
}

#[account]
#[derive(InitSpace)]
pub struct VaultConfig {
    pub authority: Pubkey,
    pub underlying_mint: Pubkey,
    pub share_mint: Pubkey,
    pub bump: u8,
    pub share_mint_bump: u8,
}

#[account]
#[derive(InitSpace)]
pub struct UserVault {
    pub authority: Pubkey,
    pub shares_issued: u64,
    pub bump: u8,
}
