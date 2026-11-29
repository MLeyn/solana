
import {
  Connection,
  Keypair,
  PublicKey,
  SystemProgram,
  Transaction,
  TransactionInstruction,
  sendAndConfirmTransaction,
} from "@solana/web3.js";
import * as fs from "fs";
import * as crypto from "crypto";

const connection = new Connection("http://127.0.0.1:8899", "confirmed");

const PROGRAM_ID = new PublicKey(
  "714AawqgpXw5cyr1K6coa7n69f3fTLoAw5WHsVVxYEkm"
);

const walletPath = `${process.env.HOME}/.config/solana/id.json`;
const secretKey = Uint8Array.from(JSON.parse(fs.readFileSync(walletPath, "utf8")));
const wallet = Keypair.fromSecretKey(secretKey);

function discriminator(name: string): Buffer {
  return crypto
    .createHash("sha256")
    .update(`global:${name}`)
    .digest()
    .subarray(0, 8);
}

function encodeString(value: string): Buffer {
  const bytes = Buffer.from(value, "utf8");
  const length = Buffer.alloc(4);
  length.writeUInt32LE(bytes.length);
  return Buffer.concat([length, bytes]);
}

function encodeProfileData(name: string, bio: string): Buffer {
  return Buffer.concat([
    discriminator("create_profile"),
    encodeString(name),
    encodeString(bio),
  ]);
}

function decodeProfile(data: Buffer) {
  let offset = 8 + 32;

  const nameLength = data.readUInt32LE(offset);
  offset += 4;
  const name = data.subarray(offset, offset + nameLength).toString("utf8");
  offset += nameLength;

  const bioLength = data.readUInt32LE(offset);
  offset += 4;
  const bio = data.subarray(offset, offset + bioLength).toString("utf8");

  return { name, bio };
}

async function main() {
  const [profilePda] = PublicKey.findProgramAddressSync(
    [Buffer.from("profile"), wallet.publicKey.toBuffer()],
    PROGRAM_ID
  );

  console.log("Wallet:", wallet.publicKey.toBase58());
  console.log("Profile PDA:", profilePda.toBase58());

  const existing = await connection.getAccountInfo(profilePda);

  let instruction: TransactionInstruction;

  if (existing) {
    console.log("Profile already exists. Updating it...");

    instruction = new TransactionInstruction({
      programId: PROGRAM_ID,
      keys: [
        { pubkey: profilePda, isSigner: false, isWritable: true },
        { pubkey: wallet.publicKey, isSigner: true, isWritable: false },
      ],
      data: Buffer.concat([
        discriminator("update_profile"),
        encodeString("LeyN"),
        encodeString("My on-chain Solana profile"),
      ]),
    });
  } else {
    console.log("Creating a new profile...");

    instruction = new TransactionInstruction({
      programId: PROGRAM_ID,
      keys: [
        { pubkey: profilePda, isSigner: false, isWritable: true },
        { pubkey: wallet.publicKey, isSigner: true, isWritable: true },
        { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
      ],
      data: encodeProfileData("LeyN", "My on-chain Solana profile"),
    });
  }

  const signature = await sendAndConfirmTransaction(
    connection,
    new Transaction().add(instruction),
    [wallet]
  );

  console.log("Transaction:", signature);

  const account = await connection.getAccountInfo(profilePda);
  if (!account) {
    throw new Error("Profile account was not found after transaction");
  }

  console.log("Saved profile:", decodeProfile(account.data));
}

main().catch(console.error);
