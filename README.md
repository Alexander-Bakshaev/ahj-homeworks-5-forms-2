# Product Manager

[![CI Status](https://github.com/alexander-bakshaev/ahj-homeworks-5-forms-2/actions/workflows/web.yml/badge.svg)](https://github.com/alexander-bakshaev/ahj-homeworks-5-forms-2/actions)
[![Live Demo](https://img.shields.io/badge/View%20Demo-Online-brightgreen)](https://alexander-bakshaev.github.io/ahj-homeworks-5-forms-2/)

## Описание

Веб-приложение для управления списком товаров с возможностью добавления, редактирования и удаления записей. Реализована валидация форм и отображение подсказок при ошибках ввода.

## Функциональность

- Просмотр списка товаров
- Добавление новых товаров
- Редактирование существующих записей
- Удаление товаров
- Валидация вводимых данных
- Адаптивный дизайн

## Установка и запуск

### Требования
- Node.js 14+
- npm 6+

### Инструкция
1. Клонируйте репозиторий:
   ```bash
   git clone https://github.com/alexander-bakshaev/ahj-homeworks-5-forms-2.git
   cd ahj-homeworks-5-forms-2
   ```

2. Установите зависимости:
   ```bash
   npm install
   ```

3. Запустите приложение:
   ```bash
   npm start
   ```

4. Откройте в браузере:
   ```
   http://localhost:9000
   ```

## Структура проекта

```
src/
├── css/           # Стили
├── js/            # Исходный код
│   ├── ProductManager.js  # Логика работы с товарами
│   ├── ProductView.js     # Пользовательский интерфейс
│   └── Tooltip.js         # Всплывающие подсказки
└── index.html     # Основной HTML-файл
```

## Доступные команды

- `npm start` - Запуск сервера разработки
- `npm run build` - Сборка для продакшена
- `npm test` - Запуск тестов
- `npm run lint` - Проверка стиля кода

## Технологии

- JavaScript (ES6+)
- HTML5 / CSS3
- Webpack 5
- Babel
- ESLint + Prettier

## Лицензия

MIT
