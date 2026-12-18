'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import styles from './portfolio/portfolio.module.css';

export type SidebarPlace = {
  id: string;
  name: string;
  slug: string;
  location?: string;
  photoCount: number;
  cover: string;
};

const RAIL_KEY = 'ae-sidebar-rail';

export default function PortfolioLayoutClient({
  places,
  workCount,
  children,
}: {
  places: SidebarPlace[];
  /** Projects on the Work page (those with photos) */
  workCount: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [rail, setRail] = useState(false);
  /* Project galleries fill the screen; Work (/portfolio), About and Contact are pages that scroll */
  const isGallery = pathname.startsWith('/portfolio/');

  useEffect(() => {
    try {
      if (localStorage.getItem(RAIL_KEY) === '1') queueMicrotask(() => setRail(true));
    } catch {
      /* ignore */
    }
  }, []);

  const changeRail = (on: boolean) => {
    setRail(on);
    try {
      localStorage.setItem(RAIL_KEY, on ? '1' : '0');
    } catch {
      /* ignore */
    }
  };

  return (
    <>
      <div className={`${styles.layout} ${rail ? styles.layoutRail : ''}`}>
        <Sidebar
          places={places}
          workCount={workCount}
          mobileOpen={mobileOpen}
          onMobileOpenChange={setMobileOpen}
          rail={rail}
          onRailChange={changeRail}
        />
        <main className={`${styles.main} ${isGallery ? styles.mainGallery : styles.mainPage}`}>{children}</main>
      </div>
    </>
  );
}
