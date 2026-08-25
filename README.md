# vite-svg-sprite

> Vite-плагин, который собирает SVG-файлы в один спрайт и обновляет его во время разработки.

`vite-svg-sprite` помогает не импортировать каждую иконку отдельно. Вы указываете папку с SVG, а плагин создаёт общий файл спрайта, список имён и TypeScript-типы для этих имён.

## Быстрый старт

Установите пакет в Vite-проект:

```bash
npm install vite-svg-sprite
```

Добавьте плагин в `vite.config.ts`:

```ts
import { defineConfig } from 'vite';
import { viteSvgSprite } from 'vite-svg-sprite';

export default defineConfig({
  plugins: [
    viteSvgSprite({
      roots: ['src/icons'],
    }),
  ],
});
```

Положите иконку в `src/icons/check.svg`, затем используйте спрайт в компоненте:

```tsx
import { spriteUrl } from 'virtual:vite-svg-sprite';

export function CheckIcon() {
  return (
    <svg aria-hidden="true" width="24" height="24">
      <use href={`${spriteUrl}#check`} />
    </svg>
  );
}
```

В production Vite добавит `sprite.svg` в сборку. В dev server этот же URL обслуживается плагином, а изменения в `src/icons` подхватываются через HMR.

## Что входит

- один детерминированный SVG-спрайт вместо отдельных импортов;
- `spriteUrl` и `iconNames` через `virtual:vite-svg-sprite`;
- тип `IconName` через `virtual:vite-svg-sprite/types`;
- обновление при добавлении, изменении и удалении SVG;
- фильтры `include` и `exclude`, собственные `symbolId` и ограничение размера файла;
- проверка SVG на scripts, обработчики событий и внешние ресурсы;
- ESM, CommonJS и TypeScript declarations.

## Настройка

```ts
viteSvgSprite({
  roots: ['src/icons'],
  include: ['**/*.svg'],
  exclude: ['**/drafts/**'],
  output: 'assets/icons.svg',
  maxFileBytes: 100_000,
});
```

Подробное описание параметров и ограничений: [Настройка](docs/configuration.md).

## Документация

| Раздел                                   | Описание                   |
| ---------------------------------------- | -------------------------- |
| [Начало работы](docs/getting-started.md) | Установка и первый спрайт  |
| [API](docs/api.md)                       | Плагин и virtual modules   |
| [Настройка](docs/configuration.md)       | Пути, фильтры и лимиты     |
| [HMR](docs/hmr.md)                       | Обновления в dev server    |
| [Архитектура](docs/architecture.md)      | Устройство плагина         |
| [Безопасность](docs/security.md)         | Обработка недоверенных SVG |
| [Приватность](docs/privacy.md)           | Локальная обработка файлов |
| [Диагностика](docs/troubleshooting.md)   | Решение типовых проблем    |

## Проверка проекта

Для запуска всех локальных проверок:

```bash
npm run verify
```

Команда выполняет форматирование, lint, typecheck, тесты, production build, package/security/docs checks.

## Лицензия

MIT, см. [LICENSE](LICENSE).
