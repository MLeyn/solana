
import {
  Connection,
  Keypair,
  PublicKey,
} from "@solana/web3.js";
import {
  TOKEN_2022_PROGRAM_ID,
  getMint,
  getTokenMetadata,
  getAccount,
  getAssociatedTokenAddressSync,
  mintTo,
  transfer,
} from "@solana/spl-token";
import * as fs from "fs";

const connection = new Connection("http://127.0.0.1:8899", "confirmed");

const MINT = new PublicKey(
  "F7UN8VhYmmWKqVz8aeuJPMERytDJ2howa7uWMYG73eki"
);

const RECIPIENT = new PublicKey(
  "4Nb8rnYm7b94H9gWds8BwJTbag8RYxQoANaU8f2FYGCN"
);

const walletPath = `${process.env.HOME}/.config/solana/id.json`;
const secretKey = Uint8Array.from(
  JSON.parse(fs.readFileSync(walletPath, "utf8"))
);
const wallet = Keypair.fromSecretKey(secretKey);

async function main() {
  const command = process.argv[2] ?? "info";

  const mint = await getMint(
    connection,
    MINT,
    "confirmed",
    TOKEN_2022_PROGRAM_ID
  );

  const metadata = await getTokenMetadata(
    connection,
    MINT,
    "confirmed",
    TOKEN_2022_PROGRAM_ID
  );

  const ownerAccount = getAssociatedTokenAddressSync(
    MINT,
    wallet.publicKey,
    false,
    TOKEN_2022_PROGRAM_ID
  );

  const recipientAccount = getAssociatedTokenAddressSync(
    MINT,
    RECIPIENT,
    false,
    TOKEN_2022_PROGRAM_ID
  );

  if (command === "info") {
    console.log("Name:", metadata?.name);
    console.log("Symbol:", metadata?.symbol);
    console.log("URI:", metadata?.uri);
    console.log("Decimals:", mint.decimals);
    console.log("Mint:", MINT.toBase58());

    for (const [label, address] of [
      ["Sender", ownerAccount],
      ["Recipient", recipientAccount],
    ] as const) {
      try {
        const account = await getAccount(
          connection,
          address,
          "confirmed",
          TOKEN_2022_PROGRAM_ID
        );
        console.log(`${label} balance:`, account.amount.toString());
      } catch {
        console.log(`${label} token account not found`);
      }
    }
    return;
  }

  if (command === "mint") {
    const amount = Number(process.argv[3] ?? "10");
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new Error("Enter a positive token amount");
    }

    const signature = await mintTo(
      connection,
      wallet,
      MINT,
      ownerAccount,
      wallet,
      BigInt(Math.round(amount * 10 ** mint.decimals)),
      [],
      { commitment: "confirmed" },
      TOKEN_2022_PROGRAM_ID
    );

    console.log(`Minted ${amount} tokens`);
    console.log("Transaction:", signature);
    return;
  }

  if (command === "transfer") {
    const amount = Number(process.argv[3] ?? "1");
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new Error("Enter a positive token amount");
    }

    const signature = await transfer(
      connection,
      wallet,
      ownerAccount,
      recipientAccount,
      wallet,
      BigInt(Math.round(amount * 10 ** mint.decimals)),
      [],
      { commitment: "confirmed" },
      TOKEN_2022_PROGRAM_ID
    );

    console.log(`Transferred ${amount} tokens`);
    console.log("Transaction:", signature);
    return;
  }

  throw new Error("Use: info, mint [amount], or transfer [amount]");
}

main().catch((error) => {
  console.error("Client error:", error);
  process.exitCode = 1;
});
