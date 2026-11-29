# Неделя 9 — депозит и share-токены

После anchor build и initialize-vault задайте RPC_URL, KEYPAIR_PATH, UNDERLYING_MINT, TOKEN_PROGRAM и AMOUNT (минимальные единицы токена). Запуск: npx tsx weeks/09-vault-deposit/deposit.ts

Инструкция deposit(amount) проверяет сумму, переводит SPL/Token-2022 токены на ATA vault и выпускает равное количество share-токенов. UserVault PDA хранит владельца и число выпущенных долей.
