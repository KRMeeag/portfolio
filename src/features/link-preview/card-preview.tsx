import 'server-only';
import { ImageResponse } from 'next/og';
import { Icon } from '@/components/icon/icon';
import { site } from '@/lib/content';
import { previewSize } from '@/lib/seo/link-preview';
import { cardWays } from './card-words';
import { embedLogoPart, readFonts, readToken } from './files';

/** A business card on a table: who this is, and how to reach them. */
export async function drawCardPreview() {
  const table = await readToken('mint');
  const paper = await readToken('paper');
  const ink = await readToken('ink');
  const name = await embedLogoPart('one-line', ink, 700);
  const mark = await embedLogoPart('mark', ink, 164);

  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        height: '100%',
        background: table,
        color: ink,
        fontFamily: 'text',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          // The shape of a real one: 3.5 by 2 inches.
          width: 928,
          height: 530,
          padding: '60px 64px 58px',
          background: paper,
          borderRadius: 12,
          boxShadow: `0 2px 4px ${ink}24, 0 26px 50px ${ink}38`,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <img {...name} alt="" />
          <div style={{ marginTop: 22, fontSize: 40 }}>{site.jobTitle}</div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {cardWays.map(({ icon, text }) => (
              <div key={icon} style={{ display: 'flex', alignItems: 'center', gap: 15 }}>
                <Icon name={icon} size={29} />
                <div style={{ fontSize: 30 }}>{text}</div>
              </div>
            ))}
          </div>
          <img {...mark} alt="" />
        </div>
      </div>
    </div>,
    { ...previewSize, fonts: await readFonts() },
  );
}
