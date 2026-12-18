import { NextResponse } from 'next/server';
import { getPlaceById, updatePlace, deletePlace, placesWithSortedPhotos, type PlaceUpdates } from '@/lib/data';
import { isAuthenticated } from '@/lib/auth';
import { revalidateAfterPlacesChange } from '@/lib/revalidatePublic';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const place = await getPlaceById(id);
  if (!place) {
    return NextResponse.json({ error: 'Place not found' }, { status: 404 });
  }
  const [sorted] = placesWithSortedPhotos([place]);
  return NextResponse.json(sorted);
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authenticated = await isAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  try {
    const body = (await request.json()) as Record<string, unknown>;
    /* Only these fields can change here; a wrong type is a bad request, not a silent skip */
    const updates: PlaceUpdates = {};
    for (const key of ['name', 'brief', 'description', 'location'] as const) {
      if (body[key] === undefined) continue;
      if (typeof body[key] !== 'string') {
        return NextResponse.json({ error: `${key} must be text` }, { status: 400 });
      }
      updates[key] = body[key];
    }
    for (const key of ['desktopCoverId', 'phoneCoverId'] as const) {
      if (body[key] === undefined) continue;
      if (body[key] !== null && typeof body[key] !== 'string') {
        return NextResponse.json({ error: `${key} must be a photo id or null` }, { status: 400 });
      }
      updates[key] = body[key];
    }
    const place = await updatePlace(id, updates);
    if (!place) {
      return NextResponse.json({ error: 'Place not found' }, { status: 404 });
    }
    revalidateAfterPlacesChange();
    return NextResponse.json(place);
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authenticated = await isAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const success = await deletePlace(id);
  if (!success) {
    return NextResponse.json({ error: 'Place not found' }, { status: 404 });
  }
  revalidateAfterPlacesChange();
  return NextResponse.json({ success: true });
}
