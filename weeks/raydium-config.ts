import { readFileSync } from "node:fs";
import { Connection, Keypair } from "@solana/web3.js";
import { Raydium } from "@raydium-io/raydium-sdk-v2";

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error("Set " + name + " in your environment");
  return value;
}

export const connection = new Connection(required("RPC_URL"), "confirmed");
export const owner = Keypair.fromSecretKey(
  Uint8Array.from(JSON.parse(readFileSync(required("KEYPAIR_PATH"), "utf8"))),
);

export async function initRaydium() {
  return Raydium.load({
    connection,
    owner,
    cluster: "devnet",
    disableFeatureCheck: true,
    blockhashCommitment: "confirmed",
  });
}
