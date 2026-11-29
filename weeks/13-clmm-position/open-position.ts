import { TickUtil, TxVersion } from "@raydium-io/raydium-sdk-v2";
import BN from "bn.js";
import Decimal from "decimal.js";
import { initRaydium } from "../raydium-config";

async function main() {
  const poolId = process.env.POOL_ID;
  const amountRaw = process.env.AMOUNT_A;
  const amountBMax = process.env.AMOUNT_B_MAX;
  const lowerPrice = process.env.LOWER_PRICE;
  const upperPrice = process.env.UPPER_PRICE;
  if (!poolId || !amountRaw || !amountBMax || !lowerPrice || !upperPrice) {
    throw new Error("Set POOL_ID, AMOUNT_A, AMOUNT_B_MAX, LOWER_PRICE and UPPER_PRICE");
  }

  const raydium = await initRaydium();
  const { poolInfo, poolKeys } = await raydium.clmm.getPoolInfoFromRpc(poolId);
  const spacing = poolInfo.config.tickSpacing;
  const tickLower = TickUtil.toTickIndex(
    TickUtil.priceToTick(new Decimal(lowerPrice), poolInfo.mintA.decimals, poolInfo.mintB.decimals),
    spacing,
  );
  const tickUpper = TickUtil.toTickIndex(
    TickUtil.priceToTick(new Decimal(upperPrice), poolInfo.mintA.decimals, poolInfo.mintB.decimals),
    spacing,
  );
  if (tickLower >= tickUpper) throw new Error("Price range must produce lower tick < upper tick");

  const result = await raydium.clmm.openPositionFromBase({
    poolInfo,
    poolKeys,
    tickLower,
    tickUpper,
    base: "MintA",
    ownerInfo: { useSOLBalance: false },
    liquidity: new BN(0),
    baseAmount: new BN(amountRaw),
    otherAmountMax: new BN(amountBMax),
    nft2022: true,
    txVersion: TxVersion.V0,
  });
  const { txId } = await result.execute({ sendAndConfirm: true });
  console.log("Position NFT:", result.extInfo.nftMint.toBase58());
  console.log("Devnet transaction: https://explorer.solana.com/tx/" + txId + "?cluster=devnet");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
