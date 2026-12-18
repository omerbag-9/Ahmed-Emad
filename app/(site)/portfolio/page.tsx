import Link from 'next/link';
import Icon from '@/components/Icon';
import BlurText from '@/components/motion/BlurText';
import Reveal from '@/components/motion/Reveal';
import { cloudinaryPlaceholder, cloudinaryWidth, gallerySrcSet } from '@/lib/cloudinaryImage';
import { getPlacesForRender, placesWithSortedPhotos } from '@/lib/data';
import type { Photo } from '@/lib/types';
import { pickWorkCover } from '@/lib/work';
import styles from './work.module.css';

const ratio = (p: Photo) => Math.max(p.width, 1) / Math.max(p.height, 1);

/*
 * `sizes` for a cover drawn with object-fit: cover. The photo is drawn at the card width, or wider
 * when the photo is wider than the card, so the browser budgets for that factor.
 *
 * Desktop: the first project is a full-width 16:7 banner; the rest are 3:2 cards, two per row once
 * the main column is 792px wide (a 1112px window with the full sidebar). The main column is the
 * window minus the sidebar (64px at its narrowest, as the rail) and 48px of padding.
 */
function desktopSizes(p: Photo, lead: boolean): string {
  if (lead) return `calc((100vw - 112px) * ${Math.max(1, ratio(p) / (16 / 7)).toFixed(3)})`;
  const k = Math.max(1, ratio(p) / 1.5).toFixed(3);
  return `(max-width: 1112px) calc((100vw - 112px) * ${k}), calc((100vw - 144px) / 2 * ${k})`;
}

/* Phones: 4:5 cards in one column, or two from 648px (see .list in work.module.css) */
function phoneSizes(p: Photo): string {
  const k = Math.max(1, 1.25 * ratio(p)).toFixed(3);
  return `(max-width: 647px) calc((100vw - 32px) * ${k}), calc((100vw - 44px) / 2 * ${k})`;
}

const placeholderVar = (p: Photo) => {
  const ph = cloudinaryPlaceholder(p.src);
  return ph ? `url("${ph}")` : undefined;
};

/**
 * Work: every project as one card. Desktop shows the first project as a wide banner and the rest
 * in a grid, each name under its photo; phones show tall 4:5 covers with the name over the photo.
 * Each screen downloads only its own cover, chosen per project in the admin or picked automatically.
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
            const where = place.location?.trim();
            const n = place.photos.length;
            const first = i === 0;
            return (
              <Reveal as="li" key={place.id} step={Math.min(i, 2)} className={`${styles.item} ${first ? styles.lead : ''}`}>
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
                        sizes={desktopSizes(desktop, first)}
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
                    <span className={styles.photos}>
                      {n} photo{n === 1 ? '' : 's'}
                      <Icon name="arrow-right" size={16} className={styles.arrow} />
                    </span>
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
