import styles from './work.module.css';

/**
 * Work page loading state: the title bar and the first cards in flat tone, pulsing, in the same
 * layout as the page (wide on desktop, 4:5 on phones). The sidebar stays, so only the list waits.
 */
export default function WorkLoading() {
  return (
    <div className={styles.wrap} role="status" aria-label="Loading projects">
      <div className={styles.bar} aria-hidden>
        <span className={styles.skelTitle} />
        <span className={styles.skelCount} />
      </div>
      <div className={styles.list} aria-hidden>
        {[0, 1, 2].map((k) => (
          <div key={k} className={`${styles.card} ${styles.skelCard}`} style={{ '--k': k } as React.CSSProperties}>
            <div className={styles.media} />
            <div className={styles.skelLine} />
          </div>
        ))}
      </div>
    </div>
  );
}
