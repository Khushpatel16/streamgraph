const PREFIX = "sg.rating.";

export function getRating(profileId: string, titleId: string): number | null {
  try {
    const raw = localStorage.getItem(`${PREFIX}${profileId}.${titleId}`);
    return raw ? Number(raw) : null;
  } catch {
    return null;
  }
}

export function setRating(profileId: string, titleId: string, stars: number) {
  localStorage.setItem(`${PREFIX}${profileId}.${titleId}`, String(stars));
}

export function clearRating(profileId: string, titleId: string) {
  localStorage.removeItem(`${PREFIX}${profileId}.${titleId}`);
}
