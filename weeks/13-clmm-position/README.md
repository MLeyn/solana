# Неделя 13 — позиция CLMM, комиссии и смена диапазона

## Открытие
Задайте RPC_URL, KEYPAIR_PATH, POOL_ID, AMOUNT_A, AMOUNT_B_MAX, LOWER_PRICE и UPPER_PRICE. Цена округляется к tick spacing пула. Запуск: npx tsx weeks/13-clmm-position/open-position.ts

## Закрытие и перенос диапазона
Укажите POSITION_NFT и минимальные выходы MIN_AMOUNT_A/MIN_AMOUNT_B. Команда проверяет, что позиция принадлежит подключённому кошельку и относится к POOL_ID, затем выводит ликвидность с начисленными комиссиями и закрывает позицию: npx tsx weeks/13-clmm-position/manage-position.ts

Чтобы переставить диапазон, повторно запустите open-position.ts с новыми LOWER_PRICE/UPPER_PRICE. Скрипты сейчас управляют позицией, принадлежащей keypair-кошельку; CPI позиции, принадлежащей Vault PDA, в проект ещё не добавлен.
