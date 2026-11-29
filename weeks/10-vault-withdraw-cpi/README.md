# Неделя 10 — вывод через CPI

После депозита задайте RPC_URL, KEYPAIR_PATH, UNDERLYING_MINT, TOKEN_PROGRAM и SHARES (минимальные единицы). Запуск: npx tsx weeks/10-vault-withdraw-cpi/withdraw.ts

Инструкция withdraw сжигает доли пользователя, затем вызывает Token Program transfer_checked. Config PDA подписывает перевод своими seeds. Это простая модель 1:1, без расчёта стоимости позиций, комиссий и доходности.
