use anchor_lang::prelude::*;

#[error_code]
pub enum ErrorCode {
    #[msg("Only the counter authority can update this counter")]
    Unauthorized,
    #[msg("Counter has reached the maximum value")]
    CounterOverflow,
    #[msg("Name cannot be empty")]
    EmptyName,
    #[msg("Name must be at most 32 bytes")]
    NameTooLong,
    #[msg("Bio must be at most 160 bytes")]
    BioTooLong,
    #[msg("Amount must be greater than zero")]
    ZeroAmount,
    #[msg("Insufficient token balance")]
    InsufficientFunds,
    #[msg("Arithmetic overflow")]
    MathOverflow,
    #[msg("Invalid Raydium swap accounts")]
    InvalidSwapAccounts,
    #[msg("Swap output did not meet the minimum amount")]
    SlippageExceeded,
}
