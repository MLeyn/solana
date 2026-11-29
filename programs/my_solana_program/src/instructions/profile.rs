use anchor_lang::prelude::*;
use crate::{error::ErrorCode, state::Profile};

#[derive(Accounts)]
pub struct CreateProfile<'info> {
    #[account(
        init,
        payer = authority,
        space = 8 + Profile::INIT_SPACE,
        seeds = [b"profile", authority.key().as_ref()],
        bump
    )]
    pub profile: Account<'info, Profile>,

    #[account(mut)]
    pub authority: Signer<'info>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct UpdateProfile<'info> {
    #[account(
        mut,
        seeds = [b"profile", authority.key().as_ref()],
        bump = profile.bump,
        has_one = authority
    )]
    pub profile: Account<'info, Profile>,

    pub authority: Signer<'info>,
}

pub fn handle_create_profile(
    ctx: Context<CreateProfile>,
    name: String,
    bio: String,
) -> Result<()> {
    validate_text(&name, &bio)?;

    let profile = &mut ctx.accounts.profile;
    profile.authority = ctx.accounts.authority.key();
    profile.name = name;
    profile.bio = bio;
    profile.bump = ctx.bumps.profile;

    msg!("On-chain profile created");
    Ok(())
}

pub fn handle_update_profile(
    ctx: Context<UpdateProfile>,
    name: String,
    bio: String,
) -> Result<()> {
    validate_text(&name, &bio)?;

    let profile = &mut ctx.accounts.profile;
    profile.name = name;
    profile.bio = bio;

    msg!("On-chain profile updated");
    Ok(())
}

fn validate_text(name: &str, bio: &str) -> Result<()> {
    require!(!name.trim().is_empty(), ErrorCode::EmptyName);
    require!(name.len() <= 32, ErrorCode::NameTooLong);
    require!(bio.len() <= 160, ErrorCode::BioTooLong);
    Ok(())
}
