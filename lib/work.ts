/**
 * The Work page (/portfolio): one card per project, a wide cover on desktop and a tall one on phones.
 * Pure functions with no server imports, so the admin editor shows the same automatic choice the
 * site makes.
 */

export type WorkScreen = 'desktop' | 'phone';

type Sized = { id: string; width: number; height: number };

const isWide = (p: Sized) => p.width > p.height;
const isTall = (p: Sized) => p.height > p.width;

/** Desktop cards are wide, so a wide photo fills them best; phone cards are 4:5, so a tall one. */
export function fitsScreen(p: Sized, screen: WorkScreen): boolean {
  return screen === 'desktop' ? isWide(p) : isTall(p);
}

/** The photo a project shows on the Work page: the chosen one if it still exists, else the first that fits. */
export function pickWorkCover<T extends Sized>(
  photos: T[],
  screen: WorkScreen,
  chosenId?: string | null
): T | undefined {
  if (chosenId) {
    const chosen = photos.find((p) => p.id === chosenId);
    if (chosen) return chosen;
  }
  return photos.find((p) => fitsScreen(p, screen)) ?? photos[0];
}

/** The small photos beside the desktop cover: the project's first photos, without the cover itself. */
export function pickWorkPreviews<T extends Sized>(photos: T[], coverId: string | undefined, count = 3): T[] {
  return photos.filter((p) => p.id !== coverId).slice(0, count);
}
