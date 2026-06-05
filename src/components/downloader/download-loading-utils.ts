export const LOADING_MESSAGES = [
  "Analyzing SoundCloud Track...",
  "Fetching Track Metadata...",
  "Preparing High Quality MP3...",
  "Optimizing Audio Stream...",
  "Generating Download Link...",
] as const;

export const PROGRESS_STEPS = [
  "Validating URL",
  "Fetching Metadata",
  "Processing Audio",
  "Preparing Download",
] as const;

export function getMinSkeletonDelayMs(): number {
  return 1000 + Math.floor(Math.random() * 501);
}

export async function waitForMinimumDisplay(
  startTime: number,
  minimumMs: number,
): Promise<void> {
  const remaining = minimumMs - (Date.now() - startTime);
  if (remaining > 0) {
    await new Promise<void>((resolve) => {
      window.setTimeout(resolve, remaining);
    });
  }
}

/** Maps elapsed processing time to the active progress step index (0–3). */
export function getProgressIndexFromElapsed(elapsedMs: number): number {
  if (elapsedMs < 350) return 1;
  if (elapsedMs < 900) return 2;
  return 3;
}
