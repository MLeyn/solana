import { ASSOCIATED_TOKEN_PROGRAM_ID, getAssociatedTokenAddressSync } from "@solana/spl-token";
import { PublicKey, SystemProgram } from "@solana/web3.js";
import BN from "bn.js";
import { owner, pda, program, tokenProgram } from "../anchor-client";

async function main() {
  const mintText = process.env.UNDERLYING_MINT;
  const amountText = process.env.AMOUNT;
  if (!mintText || !amountText) throw new Error("Set UNDERLYING_MINT and AMOUNT in base units");
  const config = pda("vault_config");
  const shareMint = pda("share_mint");
  const mint = new PublicKey(mintText);
  const userVault = pda("user_vault", owner.publicKey.toBuffer());
  const userUnderlying = getAssociatedTokenAddressSync(mint, owner.publicKey, false, tokenProgram);
  const vaultUnderlying = getAssociatedTokenAddressSync(mint, config, true, tokenProgram);
  const userShares = getAssociatedTokenAddressSync(shareMint, owner.publicKey, false, tokenProgram);
  const signature = await program.methods
    .deposit(new BN(amountText))
    .accounts({
      authority: owner.publicKey,
      config,
      underlyingMint: mint,
      shareMint,
      userVault,
      userUnderlying,
      vaultUnderlying,
      userShares,
      tokenProgram,
      associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
      systemProgram: SystemProgram.programId,
    })
    .signers([owner])
    .rpc();
  console.log("Deposit signature:", signature);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
