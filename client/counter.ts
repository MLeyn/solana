
import fs from "node:fs";
import os from "node:os";
import crypto from "node:crypto";
import {
  Connection,
  Keypair,
  PublicKey,
  SystemProgram,
  Transaction,
  TransactionInstruction,
  sendAndConfirmTransaction,
} from "@solana/web3.js";

const RPC_URL = "http://127.0.0.1:8899";

const PROGRAM_ID = new PublicKey(
  "714AawqgpXw5cyr1K6coa7n69f3fTLoAw5WHsVVxYEkm"
);

const connection = new Connection(RPC_URL, "confirmed");

const walletPath = `${os.homedir()}/.config/solana/id.json`;
const secretKey = Uint8Array.from(
  JSON.parse(fs.readFileSync(walletPath, "utf8"))
);
const wallet = Keypair.fromSecretKey(secretKey);

function discriminator(name: string): Buffer {
  return crypto
    .createHash("sha256")
    .update(`global:${name}`)
    .digest()
    .subarray(0, 8);
}

async function main() {
  const [counter] = PublicKey.findProgramAddressSync(
    [Buffer.from("counter")],
    PROGRAM_ID
  );

  console.log("Wallet:", wallet.publicKey.toBase58());
  console.log("Counter PDA:", counter.toBase58());

  let account = await connection.getAccountInfo(counter);

  if (!account) {
    const initializeIx = new TransactionInstruction({
      programId: PROGRAM_ID,
      keys: [
        { pubkey: wallet.publicKey, isSigner: true, isWritable: true },
        { pubkey: counter, isSigner: false, isWritable: true },
        {
          pubkey: SystemProgram.programId,
          isSigner: false,
          isWritable: false,
        },
      ],
      data: discriminator("initialize"),
    });

    const tx = new Transaction().add(initializeIx);
    const signature = await sendAndConfirmTransaction(connection, tx, [
      wallet,
    ]);

    console.log("Counter initialized. Transaction:", signature);
  } else {
    console.log("Counter already exists.");
  }

  account = await connection.getAccountInfo(counter);

  if (!account) {
    throw new Error("Counter account was not created.");
  }

  console.log("Current count:", account.data.readBigUInt64LE(8).toString());

  const incrementIx = new TransactionInstruction({
    programId: PROGRAM_ID,
    keys: [
      { pubkey: counter, isSigner: false, isWritable: true },
      { pubkey: wallet.publicKey, isSigner: true, isWritable: false },
    ],
    data: discriminator("increment"),
  });

  const tx = new Transaction().add(incrementIx);
  const signature = await sendAndConfirmTransaction(connection, tx, [
    wallet,
  ]);

  console.log("Increment transaction:", signature);

  account = await connection.getAccountInfo(counter);

  if (!account) {
    throw new Error("Counter account not found after increment.");
  }

  console.log("New count:", account.data.readBigUInt64LE(8).toString());
}

main().catch((error) => {
  console.error("Client error:", error);
  process.exitCode = 1;
});
