[← HMR](hmr.md) · [К README](../README.md) · [Безопасность →](security.md)

# Архитектура

`src/core` содержит независимый от Vite движок. `src/vite` адаптирует его к lifecycle hooks, virtual modules, asset emission и HMR. Публичный API экспортируется из `src/index.ts`.

## См. также

- [HMR](hmr.md) — обновление dev state.
- [Безопасность](security.md) — входные границы.
