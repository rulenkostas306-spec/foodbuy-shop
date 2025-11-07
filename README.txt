
README — FoodBuy mini-shop (Telegram Web App)
-------------------------------------------

Вміст архіву:
- index.html  — головна сторінка магазину (Web App)
- script.js   — логіка кошика та відправки замовлення в бот
- style.css   — базові стилі
- products.json — список товарів (редагуйте тут)

Як це працює:
1) Ви розгортаєте цей проект на Vercel (див. інструкцію нижче).
2) У Telegram-боті створюйте кнопку WebApp з URL на ваш розгорнутий сайт.
   Наприклад: WebAppInfo(url="https://your-deploy.vercel.app")
3) Коли користувач відкриває WebApp, переглядає товари, додає у кошик і натискає Оформити —
   відкривається форма, після підтвердження сайт викликає Telegram.WebApp.sendData(orderJson).
4) Бот отримає повідомлення типу message.web_app_data (див. приклад бота) — парсить JSON і надсилає адміну повідомлення.

products.json:
- Ви можете змінювати, додавати товари. Кожен об'єкт має поля:
  id, name, price (EUR), image (url), description

Заміни у bot (приклад):
- У вашому Telegram-боті треба мати обробник CallbackQuery або Message з web_app_data:
  if update.message and update.message.web_app_data:
    payload = json.loads(update.message.web_app_data.data)
    # далі зберегти в базу та надіслати адміну

Розгортання на Vercel через GitHub:
- Створіть репозиторій на GitHub, завантажте файли (index.html, script.js, style.css, products.json)
- У Vercel: New Project → виберіть репозиторій → Deploy

Підказка: WebApp не може напряму змінити статус "online/offline" бота.
Перевірку доступності магазину краще робити в боті при відправці кнопки WebApp:
- якщо бот офлайн — не надсилайте WebApp кнопку, а відправляйте повідомлення "Магазин зачинений".

-------------------------------------------
