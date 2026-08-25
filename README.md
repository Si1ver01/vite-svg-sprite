# vite-svg-sprite

> Детерминированная сборка SVG-спрайтов для Vite с типизированными именами и HMR.

Vite-плагин для детерминированной сборки SVG-спрайтов, типизированных имён иконок и HMR в режиме разработки.

## Быстрый старт

```bash
npm install vite-svg-sprite
```

```ts
import { viteSvgSprite } from 'vite-svg-sprite';

export default { plugins: [viteSvgSprite({ roots: ['src/icons'] })] };
```

Импортируйте `virtual:vite-svg-sprite`, чтобы получить `spriteUrl` и `iconNames`. Иконка выводится через `<svg><use href={`${spriteUrl}#icon-name`} /></svg>`.

Плагин отклоняет scripts, event attributes и внешние ссылки. Поиск входных файлов детерминирован и ограничен настроенными корнями. В режиме разработки HMR пересобирает спрайт после изменения SVG.

## Возможности

- deterministic production asset emission;
- virtual modules с `spriteUrl` и `iconNames`;
- HMR для добавления, изменения и удаления SVG;
- защита от scripts, event attributes и внешних ссылок;
- ESM, CJS и TypeScript declarations.

## Документация

| Руководство                              | Содержание                         |
| ---------------------------------------- | ---------------------------------- |
| [Начало работы](docs/getting-started.md) | Установка и первый спрайт          |
| [API](docs/api.md)                       | Plugin options и virtual modules   |
| [Настройка](docs/configuration.md)       | Пути, фильтры и ограничения        |
| [HMR](docs/hmr.md)                       | Обновления в dev server            |
| [Архитектура](docs/architecture.md)      | Слои и поток данных                |
| [Безопасность](docs/security.md)         | SVG sanitization и границы доверия |
| [Приватность](docs/privacy.md)           | Локальная обработка данных         |
| [Диагностика](docs/troubleshooting.md)   | Типовые проблемы                   |

## Лицензия

MIT, см. [LICENSE](LICENSE).
