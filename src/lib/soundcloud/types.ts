export interface DownloadTrackResult {
  trackId: string;
  title: string;
  artist: string;
  thumbnail: string | null;
  duration: string | null;
  quality: string;
  downloadUrl: string;
  sourceUrl: string;
  bitrate: string;
  extension: string;
  provider?: string;
}

export interface DownloadApiError {
  error: string;
}
