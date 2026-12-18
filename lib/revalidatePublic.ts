import { revalidatePath } from 'next/cache';

/** Places / project data — sidebar + project routes */
export function revalidateAfterPlacesChange(): void {
  revalidatePath('/portfolio', 'layout');
  revalidatePath('/about', 'layout');
  revalidatePath('/contact', 'layout');
}

/** Extra photos (/api/portfolio). The Work page no longer shows them; the home page and share pages render per request. */
export function revalidateAfterPortfolioGalleryChange(): void {
  revalidatePath('/portfolio', 'page');
}
