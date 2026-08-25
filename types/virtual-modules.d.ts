declare module 'virtual:vite-svg-sprite' {
  export const spriteUrl: string;
  export const iconNames: readonly import('virtual:vite-svg-sprite/types').IconName[];
}
declare module 'virtual:vite-svg-sprite/types' {
  export interface IconNameMap {}
  export type IconName = keyof IconNameMap extends never
    ? string
    : keyof IconNameMap;
  export const iconNames: readonly IconName[];
  export const spriteUrl: string;
}
