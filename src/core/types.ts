export interface SpriteOptions {
  roots: string[];
  include?: string[];
  exclude?: string[];
  symbolId?: (name: string, filePath: string) => string;
  output?: string;
  virtualModule?: string;
  typesOutput?: string | false;
  maxFileBytes?: number;
}
export interface IconMetadata {
  name: string;
  symbolId: string;
  filePath: string;
  viewBox?: string;
}
export interface SpriteBuild {
  markup: string;
  icons: IconMetadata[];
  iconNames: string[];
  declarations: string;
}
export type DiagnosticCode =
  | 'EMPTY_ROOTS'
  | 'INVALID_PATH'
  | 'MALFORMED_SVG'
  | 'UNSAFE_SVG'
  | 'DUPLICATE_NAME'
  | 'FILE_TOO_LARGE';
export class SpriteDiagnostic extends Error {
  constructor(
    public readonly code: DiagnosticCode,
    message: string,
    public readonly filePath?: string,
  ) {
    super(message);
    this.name = 'SpriteDiagnostic';
  }
}
