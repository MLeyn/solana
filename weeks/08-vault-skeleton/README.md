# Неделя 8 — каркас Liquidity Vault

Перед запуском выполните anchor build, задайте RPC_URL, KEYPAIR_PATH, UNDERLYING_MINT и TOKEN_PROGRAM=spl либо token2022. Создание конфигурации и share mint: npx tsx weeks/08-vault-skeleton/initialize-vault.ts. ATA для дополнительного mint создаётся командой add-vault-asset.ts с ASSET_MINT.

Основные исходники: ../../programs/my_solana_program/src/state.rs и ../../programs/my_solana_program/src/instructions/vault.rs. Share mint использует decimals базового mint для модели 1:1. Модель пока не учитывает доходность, комиссии и NAV.
