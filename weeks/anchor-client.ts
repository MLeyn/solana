import { AnchorProvider, Idl, Program, Wallet } from "@coral-xyz/anchor";
import { TOKEN_2022_PROGRAM_ID, TOKEN_PROGRAM_ID } from "@solana/spl-token";
import { Connection, Keypair, PublicKey } from "@solana/web3.js";
import { readFileSync } from "node:fs";
import idl from "../target/idl/my_solana_program.json";

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error("Set " + name + " in your environment");
  return value;
}

export const connection = new Connection(required("RPC_URL"), "confirmed");
export const owner = Keypair.fromSecretKey(
  Uint8Array.from(JSON.parse(readFileSync(required("KEYPAIR_PATH"), "utf8"))),
);
export const tokenProgram =
  process.env.TOKEN_PROGRAM === "token2022" ? TOKEN_2022_PROGRAM_ID : TOKEN_PROGRAM_ID;
export const programId = new PublicKey((idl as Idl & { address: string }).address);

const provider = new AnchorProvider(connection, new Wallet(owner), { commitment: "confirmed" });
export const program: any = new Program(idl as Idl, provider);

export function pda(seed: string, ...extraSeeds: Buffer[]) {
  return PublicKey.findProgramAddressSync(
    [Buffer.from(seed), ...extraSeeds],
    programId,
  )[0];
}
