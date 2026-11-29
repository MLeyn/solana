# Неделя 11 — тестовые mint и CLMM pool в Devnet

## Подготовка mint
Установить RPC_URL и KEYPAIR_PATH, затем выполнить: npx tsx weeks/11-raydium-clmm-pool/create-test-mints.ts
Скрипт создаёт два Token-2022 mint и выпускает тестовое количество на ATA кошелька. Адреса mint он печатает; задайте их как MINT_A и MINT_B.

## Создание пула
Необязательно задайте CLMM_CONFIG_INDEX и INITIAL_PRICE, затем выполните: npx tsx weeks/11-raydium-clmm-pool/create-pool.ts
Скрипт получает fee config через API Raydium и создаёт пул с DEVNET_PROGRAM_ID.CLMM_PROGRAM_ID. Он запрашивает подпись кошелька напрямую через keypair-файл и печатает ссылку Devnet Explorer. Не храните секретный keypair в репозитории.

