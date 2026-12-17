export const CAPTION_MAX = 300;

/** Trims, strips control characters and enforces length. React escapes on output. */
export function parseCaption(
  v: unknown,
  max = CAPTION_MAX,
): { ok: true; value: string } | { ok: false; error: string } {
  if (typeof v !== "string") return { ok: false, error: "Caption is required." };
  const value = v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
  if (!value) return { ok: false, error: "Caption is required." };
  if (value.length > max) {
    return { ok: false, error: `Caption must be ${max} characters or fewer.` };
  }
  return { ok: true, value };
}

