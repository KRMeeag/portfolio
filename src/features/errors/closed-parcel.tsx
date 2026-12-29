import styles from './closed-parcel.module.css';

/** A closed parcel with a word on its tape. Drawn right in the page, so it needs no download. */
export function ClosedParcel({ label, tape }: { label: string; tape: string }) {
  return (
    <svg viewBox="0 0 560 500" role="img" aria-label={label} className={styles.parcel}>
      <ellipse cx="300" cy="455" rx="236" ry="20" fill="#231A0B" opacity=".13" />
      <g
        className={styles.box}
        stroke="#231A0B"
        strokeWidth="5"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <path d="M92 136l62-60h360l-62 60z" fill="#E9CDA1" />
        <path d="M452 136l62-60v304l-62 70z" fill="#B58650" />
        <path d="M92 136h360v314H92z" fill="#D6AC74" />
        <path
          d="M242 136l62-60h54l-62 60zM242 136h54v44l-9-8-9 8-9-8-9 8-9-8-9 8z"
          fill="#FFF8EC"
        />
        <path d="M92 222h360v92H92z" fill="#3C4FD4" />
        <path d="M452 222l62-62v88l-62 66z" fill="#2A3796" />
        <text
          x="272"
          y="290"
          textAnchor="middle"
          textLength="288"
          lengthAdjust="spacingAndGlyphs"
          stroke="none"
          fill="#FFF8EC"
          className={styles.tape}
        >
          {tape}
        </text>
        <path
          d="M154 402v-34M142 380l12-13 12 13M194 402v-34M182 380l12-13 12 13M138 416h72"
          fill="none"
          strokeWidth="5.5"
        />
        <g className={styles.clock}>
          <circle cx="384" cy="382" r="42" fill="#FFF8EC" strokeWidth="4.5" />
          <path d="M384 350v4M416 382h-4M384 414v-4M352 382h4" strokeWidth="4" />
          <path d="M384 382v-21" className={styles.minuteHand} />
          <path d="M384 382l13 9" />
        </g>
      </g>
    </svg>
  );
}
