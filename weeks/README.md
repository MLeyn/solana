# Liquidity Vault — недели 8–13

Материалы идут по порядку выполнения курса. Код Anchor интегрируется в `programs/my_solana_program`; папки недель содержат конкретные задания, инструкции и клиентские сценарии.

1. `08-vault-skeleton` — Config PDA, UserVault PDA и share mint.
2. `09-vault-deposit` — перевод токенов в хранилище и выпуск долей.
3. `10-vault-withdraw-cpi` — сжигание долей и вывод токенов через Token Program CPI с подписью PDA.
4. `11-raydium-clmm-pool` — создание тестовых токенов и CLMM-пула Raydium в Devnet.
5. `12-raydium-swap` — swap через CLMM с минимальным выходом и slippage.
6. `13-clmm-position` — открытие/закрытие позиции, сбор комиссий и повторное размещение.

Перед Devnet: anchor build, затем anchor deploy --provider.cluster devnet. Операции с Devnet требуют кошелька и явного подписания транзакций. Локальная реализация сама по себе не подтверждает фактический деплой или транзакции в Devnet.

