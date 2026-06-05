const SOUNDCLOUD_FORM_URL_PATTERN =
  /^https:\/\/(?:m\.)?soundcloud\.com\/[^\s/]+\/[^\s/?#]+(?:\/[^\s/?#]*)?(?:\?[^\s#]*)?(?:#[^\s]*)?$/i;

const SOUNDCLOUD_URL_PATTERN =
  /^https?:\/\/(?:www\.|m\.)?soundcloud\.com\/[^\s/]+\/[^\s/?#]+(?:\/[^\s/?#]*)?(?:\?[^\s#]*)?(?:#[^\s]*)?$/i;

const SOUNDCLOUD_ON_URL_PATTERN =
  /^https?:\/\/(?:www\.)?on\.soundcloud\.com\/[^\s/?#]+(?:\?[^\s#]*)?(?:#[^\s]*)?$/i;

const MAX_URL_LENGTH = 2048;

export function sanitizeSoundCloudUrl(raw: string): string {
  return raw.trim().slice(0, MAX_URL_LENGTH);
}

export function isValidSoundCloudFormUrl(url: string): boolean {
  const sanitized = sanitizeSoundCloudUrl(url);
  if (!sanitized) {
    return false;
  }

  try {
    const parsed = new URL(sanitized);
    if (parsed.protocol !== "https:") {
      return false;
    }
  } catch {
    return false;
  }

  return SOUNDCLOUD_FORM_URL_PATTERN.test(sanitized);
}

export type UrlFormValidationState = "empty" | "invalid" | "valid";

export function getUrlFormValidationState(raw: string): UrlFormValidationState {
  const trimmed = raw.trim();
  if (!trimmed) {
    return "empty";
  }

  return isValidSoundCloudFormUrl(trimmed) ? "valid" : "invalid";
}

export function isValidSoundCloudUrl(url: string): boolean {
  if (!url) {
    return false;
  }

  try {
    const parsed = new URL(url);
    if (!["http:", "https:"].includes(parsed.protocol)) {
      return false;
    }
  } catch {
    return false;
  }

  return (
    SOUNDCLOUD_URL_PATTERN.test(url) || SOUNDCLOUD_ON_URL_PATTERN.test(url)
  );
}

export function validateDownloadRequest(input: {
  url: unknown;
  audio_extension?: unknown;
  audio_bitrate?: unknown;
}):
  | { ok: true; url: string; audio_extension: string; audio_bitrate: string }
  | { ok: false; error: string } {
  if (typeof input.url !== "string") {
    return { ok: false, error: "A SoundCloud URL is required." };
  }

  const url = sanitizeSoundCloudUrl(input.url);

  if (!url) {
    return { ok: false, error: "Please enter a SoundCloud track URL." };
  }

  if (!isValidSoundCloudUrl(url)) {
    return {
      ok: false,
      error:
        "Please enter a valid SoundCloud track URL (soundcloud.com or on.soundcloud.com).",
    };
  }

  const audio_extension =
    typeof input.audio_extension === "string" ? input.audio_extension : "mp3";
  const audio_bitrate =
    typeof input.audio_bitrate === "string" ? input.audio_bitrate : "320";

  if (!["mp3"].includes(audio_extension)) {
    return { ok: false, error: "Only MP3 downloads are supported." };
  }

  if (!["128", "256", "320"].includes(audio_bitrate)) {
    return {
      ok: false,
      error: "Bitrate must be 128, 256, or 320 kbps.",
    };
  }

  return { ok: true, url, audio_extension, audio_bitrate };
}
