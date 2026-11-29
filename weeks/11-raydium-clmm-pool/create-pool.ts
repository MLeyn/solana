import {
  DEVNET_PROGRAM_ID,
  getPdaAmmConfigId,
  TxVersion,
} from "@raydium-io/raydium-sdk-v2";
import { PublicKey } from "@solana/web3.js";
import Decimal from "decimal.js";
import { initRaydium } from "../raydium-config";

async function main() {
  const raydium = await initRaydium();
  const mintAAddress = process.env.MINT_A;
  const mintBAddress = process.env.MINT_B;
  if (!mintAAddress || !mintBAddress) throw new Error("Set MINT_A and MINT_B");
  const [mintA, mintB] = await Promise.all([
    raydium.token.getTokenInfo(mintAAddress),
    raydium.token.getTokenInfo(mintBAddress),
  ]);
  const configList = await raydium.api.getClmmConfigs();
  const configIndexText = process.env.CLMM_CONFIG_INDEX;
  const config = configList.find(
    (item) => configIndexText === undefined || item.index === Number(configIndexText),
  );
  if (!config) throw new Error("No matching Devnet CLMM fee configuration found");

  const configAddress = getPdaAmmConfigId(
    DEVNET_PROGRAM_ID.CLMM_PROGRAM_ID,
    config.index,
  ).publicKey;
  const result = await raydium.clmm.createPool({
    programId: DEVNET_PROGRAM_ID.CLMM_PROGRAM_ID,
    mint1: mintA,
    mint2: mintB,
    ammConfig: {
      ...config,
      id: configAddress,
      fundOwner: "",
      description: config.description ?? "",
    },
    initialPrice: new Decimal(process.env.INITIAL_PRICE ?? "1"),
    txVersion: TxVersion.V0,
  });
  const { txId } = await result.execute({ sendAndConfirm: true });
  console.log("CLMM pool:", result.extInfo.address.id);
  console.log("Devnet transaction: https://explorer.solana.com/tx/" + txId + "?cluster=devnet");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
