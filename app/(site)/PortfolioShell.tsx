import { getPlacesForRender, placesWithSortedPhotos } from '@/lib/data';
import PortfolioLayoutClient, { type SidebarPlace } from './PortfolioLayoutClient';

export default async function PortfolioShell({ children }: { children: React.ReactNode }) {
  const places = placesWithSortedPhotos(await getPlacesForRender());

  const sidebarPlaces: SidebarPlace[] = places.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    location: p.location,
    photoCount: p.photos.length,
    cover: p.photos[0]?.src || p.coverImage || '',
  }));

  return (
    <PortfolioLayoutClient places={sidebarPlaces} workCount={places.filter((p) => p.photos.length > 0).length}>
      {children}
    </PortfolioLayoutClient>
  );
}
