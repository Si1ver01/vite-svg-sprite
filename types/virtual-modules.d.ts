declare module 'virtual:vite-svg-sprite' {
  export const spriteUrl: string;
  export const iconNames: readonly string[];
}
declare module 'virtual:vite-svg-sprite/types' {
  export type IconName = string;
  export const iconNames: readonly IconName[];
  export const spriteUrl: string;
}
