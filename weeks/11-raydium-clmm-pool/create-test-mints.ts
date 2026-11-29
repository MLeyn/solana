import {
  TOKEN_2022_PROGRAM_ID,
  createMint,
  getOrCreateAssociatedTokenAccount,
  mintTo,
} from "@solana/spl-token";
import { connection, owner } from "../raydium-config";

async function createFundedMint(label: string) {
  const decimals = Number(process.env.TOKEN_DECIMALS ?? "6");
  const amount = BigInt(process.env.TOKEN_SUPPLY ?? "1000000") * 10n ** BigInt(decimals);
  const mint = await createMint(
    connection,
    owner,
    owner.publicKey,
    owner.publicKey,
    decimals,
    undefined,
    { commitment: "confirmed" },
    TOKEN_2022_PROGRAM_ID,
  );
  const ata = await getOrCreateAssociatedTokenAccount(
    connection,
    owner,
    mint,
    owner.publicKey,
    false,
    "confirmed",
    undefined,
    TOKEN_2022_PROGRAM_ID,
  );
  const signature = await mintTo(
    connection,
    owner,
    mint,
    ata.address,
    owner,
    amount,
    [],
    { commitment: "confirmed" },
    TOKEN_2022_PROGRAM_ID,
  );
  console.log(label + " mint: " + mint.toBase58());
  console.log(label + " ATA: " + ata.address.toBase58());
  console.log(label + " mint tx: https://explorer.solana.com/tx/" + signature + "?cluster=devnet");
}

async function main() {
  await createFundedMint("A");
  await createFundedMint("B");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
