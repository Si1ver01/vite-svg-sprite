[К README](../README.md) · [API →](api.md)

# Начало работы

Требуются Node.js `24.18.0` и npm `11.16.0`.

```bash
npm install vite-svg-sprite
```

Создайте `src/icons/check.svg`, подключите `viteSvgSprite({ roots: ['src/icons'] })` в `vite.config.ts` и импортируйте `spriteUrl` из `virtual:vite-svg-sprite`.

Проверка локального пакета:

```bash
npm run verify
```

## См. также

- [API](api.md) — публичные exports.
- [Настройка](configuration.md) — все параметры плагина.
