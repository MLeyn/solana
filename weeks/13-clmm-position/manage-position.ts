import { DEVNET_PROGRAM_ID, TxVersion } from "@raydium-io/raydium-sdk-v2";
import { PublicKey } from "@solana/web3.js";
import BN from "bn.js";
import { initRaydium } from "../raydium-config";

async function main() {
  const poolId = process.env.POOL_ID;
  const nftMint = process.env.POSITION_NFT;
  const minA = process.env.MIN_AMOUNT_A;
  const minB = process.env.MIN_AMOUNT_B;
  if (!poolId || !nftMint || !minA || !minB) {
    throw new Error("Set POOL_ID, POSITION_NFT, MIN_AMOUNT_A and MIN_AMOUNT_B");
  }

  const raydium = await initRaydium();
  const pool = new PublicKey(poolId);
  const nft = new PublicKey(nftMint);
  const positions = await raydium.clmm.getOwnerPositionInfo({
    programId: DEVNET_PROGRAM_ID.CLMM_PROGRAM_ID,
  });
  const position = positions.find(
    (item) => item.poolId.equals(pool) && item.nftMint.equals(nft),
  );
  if (!position) throw new Error("No matching position NFT in the connected wallet");

  const { poolInfo, poolKeys } = await raydium.clmm.getPoolInfoFromRpc(poolId);
  const result = await raydium.clmm.decreaseLiquidity({
    poolInfo,
    poolKeys,
    ownerPosition: position,
    ownerInfo: { useSOLBalance: false, closePosition: true },
    liquidity: position.liquidity,
    amountMinA: new BN(minA),
    amountMinB: new BN(minB),
    txVersion: TxVersion.V0,
  });
  const { txId } = await result.execute({ sendAndConfirm: true });
  console.log("Liquidity removed, owed fees collected, position closed.");
  console.log("Devnet transaction: https://explorer.solana.com/tx/" + txId + "?cluster=devnet");
  console.log("Reopen with open-position.ts and a new LOWER_PRICE/UPPER_PRICE range.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
