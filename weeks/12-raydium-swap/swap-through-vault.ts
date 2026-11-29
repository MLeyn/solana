import { AnchorProvider, Idl, Program, Wallet } from "@coral-xyz/anchor";
import {
  ClmmInstrument,
  DEVNET_PROGRAM_ID,
  getPdaExBitmapAccount,
  swapInternal,
  TickArrayBitmapExtensionLayout,
} from "@raydium-io/raydium-sdk-v2";
import { getAssociatedTokenAddressSync } from "@solana/spl-token";
import { PublicKey } from "@solana/web3.js";
import BN from "bn.js";
import { connection, initRaydium, owner } from "../raydium-config";
import idl from "../../target/idl/my_solana_program.json";

async function main() {
  const poolId = process.env.POOL_ID;
  const inputMintText = process.env.INPUT_MINT;
  const amountText = process.env.AMOUNT_IN;
  const minimumText = process.env.MINIMUM_OUT;
  if (!poolId || !inputMintText || !amountText || !minimumText) {
    throw new Error("Set POOL_ID, INPUT_MINT, AMOUNT_IN and MINIMUM_OUT");
  }
  const raydium = await initRaydium();
  const firstRead = await raydium.clmm.getPoolInfoFromRpc(poolId);
  const mintA = new PublicKey(firstRead.poolInfo.mintA.address);
  const mintB = new PublicKey(firstRead.poolInfo.mintB.address);
  const inputMint = new PublicKey(inputMintText);
  const zeroForOne = inputMint.equals(mintA);
  if (!zeroForOne && !inputMint.equals(mintB)) throw new Error("INPUT_MINT is not in this pool");

  const { poolInfo, rpcData, configInfo, tickArrays } =
    await raydium.clmm.getSwapPoolInfo(poolId, zeroForOne);
  const poolKey = new PublicKey(poolInfo.id);
  const programId = new PublicKey(poolInfo.programId);
  const configList = await raydium.api.getClmmConfigs();
  const ammConfig = configList.find((item) => item.id === poolInfo.config.id);
  if (!ammConfig) throw new Error("Could not resolve the pool fee config");
  const bitmapAddress = getPdaExBitmapAccount(programId, poolKey).publicKey;
  const bitmapInfo = await connection.getAccountInfo(bitmapAddress);
  const amountIn = new BN(amountText);
  const quote = swapInternal({
    programId,
    poolId: poolKey,
    poolInfo: rpcData,
    tickArrays,
    configInfo,
    tickarrayBitmapExtension: bitmapInfo
      ? TickArrayBitmapExtensionLayout.decode(bitmapInfo.data)
      : undefined,
    amountSpecified: amountIn,
    sqrtPriceLimitX64: new BN(0),
    zeroForOne,
    isBaseInput: true,
    blockTimestamp: Math.floor(Date.now() / 1000),
    includeExtraTickArrays: true,
  });
  const minimumOut = new BN(minimumText);
  if (quote.amountCalculated.lt(minimumOut)) {
    throw new Error("Quoted output is below MINIMUM_OUT");
  }

  const idlAddress = new PublicKey((idl as Idl & { address: string }).address);
  const [configPda] = PublicKey.findProgramAddressSync(
    [Buffer.from("vault_config")],
    idlAddress,
  );
  const outputMint = zeroForOne ? mintB : mintA;
  const inputProgram = new PublicKey(zeroForOne ? poolInfo.mintA.programId : poolInfo.mintB.programId);
  const outputProgram = new PublicKey(zeroForOne ? poolInfo.mintB.programId : poolInfo.mintA.programId);
  const vaultInput = getAssociatedTokenAddressSync(inputMint, configPda, true, inputProgram);
  const vaultOutput = getAssociatedTokenAddressSync(outputMint, configPda, true, outputProgram);
  const innerSwap = ClmmInstrument.swapV2Instruction(
    programId,
    configPda,
    poolKey,
    ammConfig.id,
    vaultInput,
    vaultOutput,
    new PublicKey(zeroForOne ? poolInfo.vault.A : poolInfo.vault.B),
    new PublicKey(zeroForOne ? poolInfo.vault.B : poolInfo.vault.A),
    inputMint,
    outputMint,
    quote.accounts,
    new PublicKey(rpcData.observationId),
    amountIn,
    minimumOut,
    new BN(0),
    true,
    bitmapInfo ? bitmapAddress : undefined,
  );

  const provider = new AnchorProvider(connection, new Wallet(owner), { commitment: "confirmed" });
  const program: any = new Program(idl as Idl, provider);
  const signature = await program.methods
    .swapThroughVault(amountIn, minimumOut)
    .accounts({
      authority: owner.publicKey,
      config: configPda,
      clmmProgram: DEVNET_PROGRAM_ID.CLMM_PROGRAM_ID,
      vaultInput,
      vaultOutput,
    })
    .remainingAccounts(
      innerSwap.keys.map((key) => ({
        pubkey: key.pubkey,
        isWritable: key.isWritable,
        isSigner: key.pubkey.equals(configPda) ? false : key.isSigner,
      })),
    )
    .signers([owner])
    .rpc({ commitment: "confirmed", preflightCommitment: "confirmed" });

  console.log("Vault swap signature:", signature);
  console.log("Explorer: https://explorer.solana.com/tx/" + signature + "?cluster=devnet");
  console.log("Quoted output:", quote.amountCalculated.toString(), "minimum:", minimumOut.toString());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});


