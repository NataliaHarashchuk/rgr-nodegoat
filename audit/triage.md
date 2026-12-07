# Тріаж знахідок SAST і сканера секретів (стан «до»)

| № | Інструмент | Правило | Розташування | Рівень | Висновок | Обґрунтування |
|---|---|---|---|---|---|---|
| 1 | Semgrep | `github-actions-mutable-action-tag` | `.github/workflows/e2e-test.yml:16` | WARNING | Істинна (низький ризик) | Дії CI вказані за змінним тегом. Залишковий ризик, див. план. |
| 2 | Semgrep | `github-actions-mutable-action-tag` | `.github/workflows/e2e-test.yml:21` | WARNING | Істинна (низький ризик) | Дії CI вказані за змінним тегом. Залишковий ризик, див. план. |
| 3 | Semgrep | `github-actions-mutable-action-tag` | `.github/workflows/e2e-test.yml:26` | WARNING | Істинна (низький ризик) | Дії CI вказані за змінним тегом. Залишковий ризик, див. план. |
| 4 | Semgrep | `github-actions-mutable-action-tag` | `.github/workflows/e2e-test.yml:58` | WARNING | Істинна (низький ризик) | Дії CI вказані за змінним тегом. Залишковий ризик, див. план. |
| 5 | Semgrep | `github-actions-mutable-action-tag` | `.github/workflows/lint.yml:16` | WARNING | Істинна (низький ризик) | Дії CI вказані за змінним тегом. Залишковий ризик, див. план. |
| 6 | Semgrep | `github-actions-mutable-action-tag` | `.github/workflows/lint.yml:21` | WARNING | Істинна (низький ризик) | Дії CI вказані за змінним тегом. Залишковий ризик, див. план. |
| 7 | Semgrep | `rgr-mongo-where-operator` | `app/data/allocations-dao.js:77` | ERROR | Істинна | Значення порогу входить у JavaScript-вираз $where. Усунено. |
| 8 | Semgrep | `rgr-eval-of-request-data` | `app/routes/contributions.js:32` | ERROR | Істинна | Параметр форми передається в eval(). Усунено. |
| 9 | Semgrep | `code-string-concat` | `app/routes/contributions.js:32` | ERROR | Істинна (дублікат) | Той самий дефект, що й rgr-eval-of-request-data. |
| 10 | Semgrep | `rgr-eval-of-request-data` | `app/routes/contributions.js:33` | ERROR | Істинна | Параметр форми передається в eval(). Усунено. |
| 11 | Semgrep | `code-string-concat` | `app/routes/contributions.js:33` | ERROR | Істинна (дублікат) | Той самий дефект, що й rgr-eval-of-request-data. |
| 12 | Semgrep | `rgr-eval-of-request-data` | `app/routes/contributions.js:34` | ERROR | Істинна | Параметр форми передається в eval(). Усунено. |
| 13 | Semgrep | `code-string-concat` | `app/routes/contributions.js:34` | ERROR | Істинна (дублікат) | Той самий дефект, що й rgr-eval-of-request-data. |
| 14 | Semgrep | `rgr-redirect-from-request` | `app/routes/index.js:72` | WARNING | Істинна | Адреса переходу береться з параметра без перевірки. Усунено. |
| 15 | Semgrep | `express-open-redirect` | `app/routes/index.js:72` | WARNING | Істинна (дублікат) | Той самий дефект, що й rgr-redirect-from-request. |
| 16 | Semgrep | `plaintext-http-link` | `app/views/tutorial/a2.html:207` | WARNING | Хибнопозитивна | Посилання в навчальному тексті, чутливі дані ними не передаються. |
| 17 | Semgrep | `plaintext-http-link` | `app/views/tutorial/a2.html:209` | WARNING | Хибнопозитивна | Посилання в навчальному тексті, чутливі дані ними не передаються. |
| 18 | Semgrep | `plaintext-http-link` | `app/views/tutorial/a2.html:210` | WARNING | Хибнопозитивна | Посилання в навчальному тексті, чутливі дані ними не передаються. |
| 19 | Semgrep | `plaintext-http-link` | `app/views/tutorial/a5.html:50` | WARNING | Хибнопозитивна | Посилання в навчальному тексті, чутливі дані ними не передаються. |
| 20 | Semgrep | `plaintext-http-link` | `app/views/tutorial/a5.html:51` | WARNING | Хибнопозитивна | Посилання в навчальному тексті, чутливі дані ними не передаються. |
| 21 | Semgrep | `detected-private-key` | `artifacts/cert/server.key:1` | ERROR | Істинна | Приватний ключ демонстраційного сертифіката в репозиторії. Видалено з робочої копії, в історії git лишається. |
| 22 | Semgrep | `detected-bcrypt-hash` | `artifacts/db-reset.js:19` | ERROR | Хибнопозитивна | Закоментовані хеші опублікованих демонстраційних паролів, реальних облікових даних немає. |
| 23 | Semgrep | `detected-bcrypt-hash` | `artifacts/db-reset.js:28` | ERROR | Хибнопозитивна | Закоментовані хеші опублікованих демонстраційних паролів, реальних облікових даних немає. |
| 24 | Semgrep | `detected-bcrypt-hash` | `artifacts/db-reset.js:36` | ERROR | Хибнопозитивна | Закоментовані хеші опублікованих демонстраційних паролів, реальних облікових даних немає. |
| 25 | Semgrep | `rgr-hardcoded-app-secret` | `config/env/all.js:5` | ERROR | Істинна | Секрет сесій і ключі записані в коді. Перенесено у змінні середовища. |
| 26 | Semgrep | `rgr-hardcoded-app-secret` | `config/env/development.js:1` | ERROR | Істинна | Секрет сесій і ключі записані в коді. Перенесено у змінні середовища. |
| 27 | Semgrep | `rgr-hardcoded-app-secret` | `config/env/test.js:1` | ERROR | Істинна | Секрет сесій і ключі записані в коді. Перенесено у змінні середовища. |
| 28 | Semgrep | `rgr-session-cookie-without-httponly` | `server.js:78` | WARNING | Хибнопозитивна | express-session за замовчуванням встановлює httpOnly: true. Прапорець задано явно. |
| 29 | Semgrep | `express-cookie-session-default-name` | `server.js:78` | WARNING | Істинна (низький ризик) | Стандартна назва cookie розкриває технологію. Змінено на sessionId. |
| 30 | Semgrep | `express-cookie-session-no-domain` | `server.js:78` | WARNING | Хибнопозитивна | Без domain cookie прив'язаний до точного хоста, це суворіше. |
| 31 | Semgrep | `express-cookie-session-no-expires` | `server.js:78` | WARNING | Істинна (низький ризик) | Строк життя сесії не обмежено. Додано maxAge 30 хв. |
| 32 | Semgrep | `express-cookie-session-no-httponly` | `server.js:78` | WARNING | Хибнопозитивна | Те саме: значення за замовчуванням уже безпечне. |
| 33 | Semgrep | `express-cookie-session-no-path` | `server.js:78` | WARNING | Хибнопозитивна | Типове значення path дорівнює «/», ризику немає. |
| 34 | Semgrep | `express-cookie-session-no-secure` | `server.js:78` | WARNING | Істинна | Застосунок працює по HTTP. Прапорець керується COOKIE_SECURE, на локальному стенді вимкнено. |
| 35 | Semgrep | `rgr-swig-autoescape-disabled` | `server.js:135` | ERROR | Істинна | Автоекранування вимкнено глобально. Усунено. |
| 36 | gitleaks | `private-key` | `artifacts/cert/server.key:1` | SECRET | Істинна | Той самий ключ, що й у Semgrep. Видалено з робочої копії. |
| 37 | gitleaks | `generic-api-key` | `config/env/development.js:6` | SECRET | Істинна (низький ризик) | Ключ API інструмента ZAP для розробки. Перенесено у змінну середовища. |
| 38 | gitleaks | `generic-api-key` | `config/env/test.js:6` | SECRET | Істинна (низький ризик) | Ключ API інструмента ZAP для розробки. Перенесено у змінну середовища. |
