import {
  getPdaExBitmapAccount,
  TickArrayBitmapExtensionLayout,
  TxVersion,
  swapInternal,
} from "@raydium-io/raydium-sdk-v2";
import BN from "bn.js";
import { PublicKey } from "@solana/web3.js";
import { connection, initRaydium } from "../raydium-config";

async function main() {
  const poolId = process.env.POOL_ID;
  const amount = process.env.AMOUNT_IN;
  if (!poolId || !amount) throw new Error("Set POOL_ID and AMOUNT_IN in base units");
  const slippageBps = Number(process.env.SLIPPAGE_BPS ?? "100");
  if (!Number.isInteger(slippageBps) || slippageBps < 0 || slippageBps >= 10_000) {
    throw new Error("SLIPPAGE_BPS must be an integer from 0 to 9999");
  }

  const raydium = await initRaydium();
  const zeroForOne = process.env.SELL_MINT_A === "true";
  const { poolInfo, rpcData, configInfo, tickArrays } =
    await raydium.clmm.getSwapPoolInfo(poolId, zeroForOne);
  const programId = new PublicKey(poolInfo.programId);
  const poolKey = new PublicKey(poolInfo.id);
  const bitmapKey = getPdaExBitmapAccount(programId, poolKey).publicKey;
  const bitmapInfo = await connection.getAccountInfo(bitmapKey);
  if (!bitmapInfo) throw new Error("CLMM tick-array bitmap extension not found");

  const input = new BN(amount);
  const quote = swapInternal({
    programId,
    poolId: poolKey,
    poolInfo: rpcData,
    tickArrays,
    configInfo,
    tickarrayBitmapExtension: TickArrayBitmapExtensionLayout.decode(bitmapInfo.data),
    amountSpecified: input,
    sqrtPriceLimitX64: new BN(0),
    zeroForOne,
    isBaseInput: true,
    blockTimestamp: Math.floor(Date.now() / 1000),
    includeExtraTickArrays: true,
  });
  const minimumOut = quote.amountCalculated.muln(10_000 - slippageBps).divn(10_000);
  const inputMint = zeroForOne ? poolInfo.mintA.address : poolInfo.mintB.address;
  const result = await raydium.clmm.swap({
    poolInfo,
    inputMint,
    amountIn: input,
    amountOutMin: minimumOut,
    observationId: rpcData.observationId,
    ownerInfo: { useSOLBalance: false },
    remainingAccounts: quote.accounts,
    txVersion: TxVersion.V0,
  });
  console.log("Quoted output:", quote.amountCalculated.toString());
  console.log("Minimum output:", minimumOut.toString());
  const { txId } = await result.execute({ sendAndConfirm: true });
  console.log("Devnet transaction:", `https://explorer.solana.com/tx/${txId}?cluster=devnet`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
