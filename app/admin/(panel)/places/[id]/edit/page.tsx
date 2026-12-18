import { checkAdminAuth } from '@/lib/check-auth';
import { notFound } from 'next/navigation';
import { getPlaces, sortPhotosByOrder } from '@/lib/data';
import ProjectEditor from './project-editor';

export default async function EditPlacePage({ params }: { params: Promise<{ id: string }> }) {
  /* Layout and page render in parallel: guard here too so no data is fetched without a session */
  await checkAdminAuth();
  const { id } = await params;
  const places = await getPlaces();
  const place = places.find((p) => p.id === id);
  if (!place) notFound();
  /* The Work page shows the first project with photos as a wide banner on desktop */
  const lead = places.find((p) => p.photos.length > 0)?.id === place.id;
  return (
    <ProjectEditor
      place={{
        id: place.id,
        slug: place.slug,
        name: place.name,
        location: place.location || '',
        brief: place.brief || '',
        description: place.description || '',
        workLead: lead,
        desktopCoverId: place.desktopCoverId || '',
        phoneCoverId: place.phoneCoverId || '',
        photos: sortPhotosByOrder(place.photos).map(({ id: pid, src, thumbnail, alt, width, height }) => ({
          id: pid,
          src,
          thumbnail,
          alt,
          width,
          height,
        })),
      }}
    />
  );
}
