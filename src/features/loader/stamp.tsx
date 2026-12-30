import styles from './loader.module.css';

/** A postage stamp with the mini-me's silhouette, and the postmark over its corner. */
export function Stamp() {
  return (
    <>
      <div className={styles.stamp}>
        <svg viewBox="40 30 320 340" fill="currentColor">
          <ellipse cx="200" cy="200" rx="140" ry="128" />
          <circle cx="64" cy="218" r="24" />
          <circle cx="336" cy="218" r="24" />
          <path d="M196 54C188 26 214 12 236 24C220 22 208 32 212 50ZM176 312h48v40h-48z" />
          <path d="M60 372C70 346 120 336 176 336H224C280 336 330 346 340 372Z" />
        </svg>
      </div>
      <svg viewBox="0 0 120 62" className={styles.postmark}>
        <circle cx="30" cy="31" r="24" />
        <circle cx="30" cy="31" r="17" />
        {[18, 31, 44].map((y) => (
          <path key={y} d={`M58 ${y}c7-5 13 5 20 0s13 5 20 0 13 5 20 0`} />
        ))}
      </svg>
    </>
  );
}
