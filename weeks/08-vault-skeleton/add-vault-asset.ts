import { ASSOCIATED_TOKEN_PROGRAM_ID, getAssociatedTokenAddressSync } from "@solana/spl-token";
import { PublicKey, SystemProgram } from "@solana/web3.js";
import { owner, pda, program, tokenProgram } from "../anchor-client";

async function main() {
  const mintText = process.env.ASSET_MINT;
  if (!mintText) throw new Error("Set ASSET_MINT");
  const config = pda("vault_config");
  const mint = new PublicKey(mintText);
  const vaultTokenAccount = getAssociatedTokenAddressSync(mint, config, true, tokenProgram);
  const signature = await program.methods
    .addVaultAsset()
    .accounts({
      authority: owner.publicKey,
      config,
      mint,
      vaultTokenAccount,
      tokenProgram,
      associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
      systemProgram: SystemProgram.programId,
    })
    .signers([owner])
    .rpc();
  console.log("Vault asset ATA:", vaultTokenAccount.toBase58());
  console.log("Signature:", signature);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
