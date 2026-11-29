# Неделя 12 — swap через Raydium CLMM из Vault

## Подготовка
Сначала выполните anchor build для генерации target/idl/my_solana_program.json. Настройте Vault и добавьте ATA для mint обоих активов через add_vault_asset. Затем задайте RPC_URL, KEYPAIR_PATH, POOL_ID, INPUT_MINT, AMOUNT_IN и MINIMUM_OUT (минимальные единицы токенов).

Сценарий запуска: npx tsx weeks/12-raydium-swap/swap-through-vault.ts

Клиент получает tick arrays и котировку из Raydium SDK, строит SwapV2 и передаёт его аккаунты в Anchor CPI. Внутри программы authority подтверждается через VaultConfig, оба token account должны принадлежать config PDA, CPI подписывается PDA, а фактический output проверяется против MINIMUM_OUT. Raydium-программа ограничена официальным Devnet CLMM ID.

Простой сценарий swap.ts оставлен для сравнения direct-wallet и Vault-пути. Транзакция с Vault требует предварительно созданного ATA для входного и выходного mint.
