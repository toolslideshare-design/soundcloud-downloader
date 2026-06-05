export interface FavoriteTrack {
  trackId: string;
  title: string;
  artist: string;
  thumbnail: string;
  url: string;
  downloadUrl: string;
  quality: string;
  addedAt: string;
}

export interface FavoritesData {
  items: FavoriteTrack[];
  updatedAt?: string;
}

export type FavoriteTrackInput = {
  trackId: string;
  title: string;
  artist: string;
  thumbnail: string | null;
  url: string;
  downloadUrl: string;
  quality: string;
};
