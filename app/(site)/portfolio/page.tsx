import Link from 'next/link';
import Icon from '@/components/Icon';
import BlurText from '@/components/motion/BlurText';
import Reveal from '@/components/motion/Reveal';
import { cloudinaryPlaceholder, cloudinaryWidth, gallerySrcSet } from '@/lib/cloudinaryImage';
import { getPlacesForRender, placesWithSortedPhotos } from '@/lib/data';
import type { Photo } from '@/lib/types';
import { pickWorkCover, pickWorkPreviews } from '@/lib/work';
import styles from './work.module.css';

/*
 * Phone cards are 4:5 in one column, or two columns from 648px (see .list in work.module.css).
 * A cover-fitted photo is drawn at the card width, or wider when the photo is wider than 4:5,
 * so the browser budgets for that.
 */
function phoneSizes(p: Photo): string {
  const f = Math.max(1, 1.25 * (Math.max(p.width, 1) / Math.max(p.height, 1)));
  const k = f.toFixed(3);
  return `(max-width: 647px) calc((100vw - 32px) * ${k}), calc((100vw - 48px) / 2 * ${k})`;
}

/* Desktop cards span the main column; the narrowest sidebar (the rail) is 64px, plus 48px of padding */
const DESKTOP_SIZES = 'calc(100vw - 112px)';

const placeholderVar = (p: Photo) => {
  const ph = cloudinaryPlaceholder(p.src);
  return ph ? `url("${ph}")` : undefined;
};

/**
 * Work: every project as one card. Desktop shows a wide cover with the name over it (layout A);
 * phones show a tall 4:5 cover with the name under it (layout B). Each screen downloads only its
 * own cover, chosen per project in the admin or picked automatically.
 */
export default async function WorkPage() {
  const projects = placesWithSortedPhotos(await getPlacesForRender()).filter((p) => p.photos.length > 0);

  return (
    <section className={styles.wrap} aria-labelledby="work-title">
      <header className={styles.bar}>
        <div className={styles.heading}>
          <h1 className={styles.title} id="work-title">
            <BlurText text="Work" />
          </h1>
          <p className={styles.note}>Open a project to see all of its photos</p>
        </div>
        <span className={styles.count}>
          {projects.length} project{projects.length === 1 ? '' : 's'}
        </span>
      </header>

      {projects.length ? (
        <ol className={styles.list}>
          {projects.map((place, i) => {
            const desktop = pickWorkCover(place.photos, 'desktop', place.desktopCoverId)!;
            const phone = pickWorkCover(place.photos, 'phone', place.phoneCoverId)!;
            const previews = pickWorkPreviews(place.photos, desktop.id);
            const where = place.location?.trim();
            const n = place.photos.length;
            const first = i === 0;
            return (
              <Reveal as="li" key={place.id} step={Math.min(i, 2)} className={styles.item}>
                <Link href={`/portfolio/${place.slug}`} className={styles.card}>
                  <div
                    className={`${styles.media} noImageSave`}
                    style={{ '--ph-d': placeholderVar(desktop), '--ph-m': placeholderVar(phone) } as React.CSSProperties}
                  >
                    <picture>
                      <source
                        media="(max-width: 900px)"
                        srcSet={gallerySrcSet(phone.src, phone.width) ?? phone.src}
                        sizes={phoneSizes(phone)}
                      />
                      <img
                        className={styles.cover}
                        src={cloudinaryWidth(desktop.src, 1920)}
                        srcSet={gallerySrcSet(desktop.src, desktop.width)}
                        sizes={DESKTOP_SIZES}
                        alt=""
                        loading={first ? 'eager' : 'lazy'}
                        fetchPriority={first ? 'high' : undefined}
                        decoding="async"
                        draggable={false}
                      />
                    </picture>
                    <span className={styles.scrim} aria-hidden />
                  </div>
                  <div className={styles.info}>
                    <h2 className={styles.name}>
                      <span className={styles.num} aria-hidden>
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      {place.name}
                    </h2>
                    {where ? <span className={styles.where}>{where}</span> : null}
                    <div className={styles.meta}>
                      {previews.length ? (
                        <span className={`${styles.thumbs} noImageSave`} aria-hidden>
                          {previews.map((p) => (
                            // eslint-disable-next-line @next/next/no-img-element -- Cloudinary thumbnail
                            <img key={p.id} src={cloudinaryWidth(p.src, 160)} alt="" loading="lazy" draggable={false} />
                          ))}
                        </span>
                      ) : null}
                      <span className={styles.photos}>
                        {n} photo{n === 1 ? '' : 's'}
                        <Icon name="arrow-right" size={16} className={styles.arrow} />
                      </span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </ol>
      ) : (
        <p className={styles.empty}>Projects will appear here soon.</p>
      )}
    </section>
  );
}
