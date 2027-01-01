import styles from './closed-parcel.module.css';

const blue = '#3C4FD4';
const darkBlue = '#2A3796';
const cream = '#FFF8EC';

type PrintProps = { word: string; size: number; room: number; place: string };

/** The word on a strip of tape, as many times as there is room for. `room` counts letters. */
function Print({ word, size, room, place }: PrintProps) {
  const times = Math.max(1, Math.floor((room + 1) / (word.length + 1)));
  const line = Array(times).fill(word).join(' ');
  return (
    // Its length is set, so it still fits when the page's own font did not load.
    <text
      transform={place}
      textAnchor="middle"
      textLength={line.length * size * 0.5}
      lengthAdjust="spacingAndGlyphs"
      stroke="none"
      fill={cream}
      fontSize={size}
      className={styles.print}
    >
      {line}
    </text>
  );
}

/**
 * A closed parcel that somebody could not stop taping, with the roll still attached.
 * Drawn right in the page, so it needs no download.
 */
export function ClosedParcel({ label, tape }: { label: string; tape: string }) {
  return (
    <svg viewBox="46 70 508 408" role="img" aria-label={label} className={styles.parcel}>
      <ellipse cx="300" cy="455" rx="250" ry="20" fill="#231A0B" opacity=".13" />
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
          d="M136 192v-34M124 170l12-13 12 13M176 192v-34M164 170l12-13 12 13M120 206h72"
          fill="none"
          strokeWidth="5.5"
        />
        <path d="M242 136l62-60h54l-62 60zM242 136h54v44l-9-8-9 8-9-8-9 8-9-8-9 8z" fill={blue} />
        <g transform="translate(388 190) rotate(-16)">
          <g className={styles.extra}>
            <path
              d="M-84-23H84l-8 11.5 8 11.5-8 11.5 8 11.5H-84l8-11.5-8-11.5 8-11.5z"
              fill={blue}
            />
            <Print word={tape} size={34} room={5} place="translate(0 12)" />
          </g>
        </g>
        <path d="M92 236h360v84H92z" fill={blue} />
        <path d="M452 236l62-62v80l-62 66z" fill={darkBlue} />
        <Print word={tape} size={60} room={9} place="translate(272 299)" />
        <g className={styles.strip}>
          <path d="M92 338l376 54v52L92 390z" fill={blue} />
          <Print word={tape} size={38} room={14} place="translate(264 402) rotate(8.2)" />
        </g>
        <g className={styles.roll}>
          <path d="M454 392v48a42 15 0 0 0 84 0v-48z" fill={blue} />
          <ellipse cx="496" cy="392" rx="42" ry="15" fill={darkBlue} />
          <ellipse cx="496" cy="392" rx="23" ry="8" fill={cream} />
        </g>
      </g>
    </svg>
  );
}
