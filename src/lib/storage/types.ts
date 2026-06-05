export type StorageWriteResult = {
  url: string;
  pathname: string;
};

export interface StorageProvider {
  exists(key: string): Promise<boolean>;
  readText(key: string): Promise<string | null>;
  writeText(key: string, content: string): Promise<void>;
  readBuffer(key: string): Promise<Buffer | null>;
  writeBuffer(
    key: string,
    buffer: Buffer,
    contentType?: string,
  ): Promise<StorageWriteResult>;
  delete(key: string): Promise<void>;
  list(prefix: string): Promise<string[]>;
  mkdir(_key: string): Promise<void>;
  /** Public URL for a stored asset (uploads/branding). */
  getPublicUrl(key: string): string;
}
