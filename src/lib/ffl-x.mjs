/**
 * Build-time FFL X explainer video config. A valid YouTube ID is exactly
 * 11 characters from [A-Za-z0-9_-]. Anything else is treated as unset.
 */
export const FFL_X_VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

export function parseFflXVideoId(raw) {
  const value = String(raw ?? "").trim();
  return FFL_X_VIDEO_ID_PATTERN.test(value) ? value : "";
}

function readEnvVideoId() {
  const fromProcess =
    typeof process !== "undefined" && process.env
      ? process.env.FFL_X_VIDEO_ID
      : "";
  let fromMeta = "";
  try {
    fromMeta = import.meta.env.FFL_X_VIDEO_ID;
  } catch {
    fromMeta = "";
  }
  return fromProcess || fromMeta || "";
}

/** Valid 11-char ID, or "" when unset or invalid. */
export const FFL_X_VIDEO_ID = parseFflXVideoId(readEnvVideoId());

export function fflXEmbedSrc(id = FFL_X_VIDEO_ID) {
  const videoId = parseFflXVideoId(id);
  return videoId
    ? `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`
    : "";
}
