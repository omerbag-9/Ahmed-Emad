'use client';

import { useState } from 'react';
import Icon from '@/components/Icon';
import { cloudinaryWidth } from '@/lib/cloudinaryImage';
import { fitsScreen, pickWorkCover, type WorkScreen } from '@/lib/work';
import styles from '../../../../_components/admin.module.css';
import screens from '../../../home/home-editor.module.css';
import css from './work-cover.module.css';

export type CoverPhoto = { id: string; src: string; thumbnail: string; width: number; height: number };
/** A photo id per screen; '' means automatic */
export type Covers = Record<WorkScreen, string>;

const SCREENS: Record<WorkScreen, { label: string; icon: 'monitor' | 'mobile'; fitTag: string; fits: string; auto: string }> = {
  desktop: {
    label: 'Desktop',
    icon: 'monitor',
    fitTag: 'Wide',
    fits: 'Desktop cards are wide (3:2, and 16:7 for the first project), so a wide photo fills them best.',
    auto: 'the first wide photo',
  },
  phone: {
    label: 'Phone',
    icon: 'mobile',
    fitTag: 'Tall',
    fits: 'Phone cards are tall (4:5) with the name over the photo, so a tall photo fills them best.',
    auto: 'the first tall photo',
  },
};

/**
 * How the project looks on the Work page (/portfolio): its cover on desktop and on phones, each
 * chosen here or left automatic. Changes are saved with the details, from the save bar.
 */
export default function WorkCoverPanel({
  name,
  location,
  photos,
  lead,
  covers,
  onChange,
}: {
  name: string;
  location: string;
  photos: CoverPhoto[];
  /** First on the Work page: a wide banner on desktop */
  lead: boolean;
  covers: Covers;
  onChange: (next: Covers) => void;
}) {
  const [screen, setScreen] = useState<WorkScreen>('desktop');
  const info = SCREENS[screen];
  /* A chosen photo that was deleted no longer counts: the site falls back to automatic too */
  const chosenOn = (s: WorkScreen) => photos.some((p) => p.id === covers[s]);
  const chosen = chosenOn(screen);
  const shown = pickWorkCover(photos, screen, covers[screen]);
  const set = (id: string) => onChange({ ...covers, [screen]: id });

  return (
    <section className={styles.panel} aria-labelledby="work-cover-title">
      <div className={styles.panelHead}>
        <h2 className={styles.panelTitle} id="work-cover-title">
          Work page cover
        </h2>
        <p className={styles.panelNote}>The card for this project on /portfolio</p>
      </div>

      {photos.length ? (
        <>
          <div className={screens.screens} role="tablist" aria-label="Screen">
            {(Object.keys(SCREENS) as WorkScreen[]).map((s) => (
              <button key={s} type="button" role="tab" aria-selected={s === screen} className={screens.screen} onClick={() => setScreen(s)}>
                <Icon name={SCREENS[s].icon} size={16} />
                {SCREENS[s].label}
                <span className={screens.screenNote}>{chosenOn(s) ? 'Chosen' : 'Automatic'}</span>
              </button>
            ))}
          </div>

          {shown ? <Preview screen={screen} name={name} location={location} count={photos.length} cover={shown} lead={lead} /> : null}

          <p className={styles.hint}>
            {chosen ? (
              <>
                You chose this cover for {info.label.toLowerCase()}.{' '}
                <button type="button" className={css.link} onClick={() => set('')}>
                  Go back to automatic
                </button>
              </>
            ) : (
              <>Automatic: {info.auto} in the project, or the first photo if there is none.</>
            )}{' '}
            {info.fits}
          </p>

          <div className={css.grid} role="group" aria-label={`Choose the ${info.label.toLowerCase()} cover`}>
            {photos.map((p) => {
              const on = p.id === shown?.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  className={`${screens.pick} ${on ? screens.pickOn : ''}`}
                  aria-pressed={on}
                  aria-label={on ? `Current ${info.label.toLowerCase()} cover` : `Use this photo as the ${info.label.toLowerCase()} cover`}
                  onClick={() => set(on && chosen ? '' : p.id)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- Cloudinary thumbnail */}
                  <img src={p.thumbnail || p.src} alt="" loading="lazy" draggable={false} />
                  {fitsScreen(p, screen) ? <span className={screens.wide}>{info.fitTag}</span> : null}
                  {on ? (
                    <span className={screens.check}>
                      <Icon name="check" size={14} />
                      {chosen ? 'Cover' : 'Auto'}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <p className={styles.empty}>Add photographs first. The cover is picked from them.</p>
      )}
    </section>
  );
}

/**
 * A small copy of the card as the Work page draws it on that screen. Keyed by photo so a new pick
 * never shows the old one while it loads.
 */
function Preview({
  screen,
  name,
  location,
  count,
  cover,
  lead,
}: {
  screen: WorkScreen;
  name: string;
  location: string;
  count: number;
  cover: CoverPhoto;
  lead: boolean;
}) {
  const photos = `${count} photo${count === 1 ? '' : 's'}`;
  const where = location.trim();
  if (screen === 'phone') {
    return (
      <figure className={css.phone} aria-label="Preview on a phone">
        {/* eslint-disable-next-line @next/next/no-img-element -- Cloudinary preview */}
        <img key={cover.id} className={css.phoneCover} src={cloudinaryWidth(cover.src, 640)} alt="" draggable={false} />
        <span className={css.phoneScrim} aria-hidden />
        <figcaption className={css.phoneInfo}>
          <span className={css.phoneName}>{name || 'Project name'}</span>
          <span className={css.phoneWhere}>{where}</span>
          <span className={css.phoneCount}>
            {photos}
            <Icon name="arrow-right" size={12} />
          </span>
        </figcaption>
      </figure>
    );
  }
  return (
    <figure className={`${css.desk} ${lead ? css.deskLead : ''}`} aria-label="Preview on desktop">
      <div className={css.deskMedia}>
        {/* eslint-disable-next-line @next/next/no-img-element -- Cloudinary preview */}
        <img key={cover.id} src={cloudinaryWidth(cover.src, 1080)} alt="" draggable={false} />
      </div>
      <figcaption className={css.deskInfo}>
        <span className={css.deskName}>{name || 'Project name'}</span>
        <span className={css.deskCount}>{photos}</span>
        {where ? <span className={css.deskWhere}>{where}</span> : null}
      </figcaption>
      {lead ? <p className={css.deskNote}>First project, so it is the wide banner at the top on desktop.</p> : null}
    </figure>
  );
}
