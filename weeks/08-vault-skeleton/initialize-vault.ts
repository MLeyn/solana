import { ASSOCIATED_TOKEN_PROGRAM_ID, getAssociatedTokenAddressSync } from "@solana/spl-token";
import { PublicKey, SystemProgram, SYSVAR_RENT_PUBKEY } from "@solana/web3.js";
import { owner, pda, program, tokenProgram } from "../anchor-client";

async function main() {
  const mintText = process.env.UNDERLYING_MINT;
  if (!mintText) throw new Error("Set UNDERLYING_MINT");
  const underlyingMint = new PublicKey(mintText);
  const config = pda("vault_config");
  const shareMint = pda("share_mint");
  const vaultTokenAccount = getAssociatedTokenAddressSync(
    underlyingMint, config, true, tokenProgram,
  );
  const signature = await program.methods
    .initializeVault()
    .accounts({
      authority: owner.publicKey,
      config,
      underlyingMint,
      shareMint,
      vaultTokenAccount,
      tokenProgram,
      associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
      systemProgram: SystemProgram.programId,
      rent: SYSVAR_RENT_PUBKEY,
    })
    .signers([owner])
    .rpc();
  console.log("Vault config:", config.toBase58());
  console.log("Share mint:", shareMint.toBase58());
  console.log("Vault token account:", vaultTokenAccount.toBase58());
  console.log("Signature:", signature);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
