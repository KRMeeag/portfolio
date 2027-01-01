import 'server-only';
import { ImageResponse } from 'next/og';
import type { ReactNode } from 'react';
import { previewSize } from '@/lib/seo/link-preview';
import { embedLogo, readFonts } from './files';

export type LinkPreview = {
  title: string;
  text: string;
  colors: { background: string; ink: string };
  children: ReactNode;
};

/** The picture that a chat or a feed shows for a link: words on the left, something to see on the right. */
export async function drawLinkPreview({ title, text, colors, children }: LinkPreview) {
  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        width: '100%',
        height: '100%',
        background: colors.background,
        color: colors.ink,
        fontFamily: 'text',
      }}
    >
      {children}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: 580,
          padding: '56px 0 64px 64px',
        }}
      >
        <img src={await embedLogo(colors.ink)} width={367} height={56} alt="" />
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              fontFamily: 'heading',
              fontSize: 100,
              lineHeight: 0.98,
              letterSpacing: '0.004em',
            }}
          >
            {title}
          </div>
          <div style={{ marginTop: 24, fontSize: 35, lineHeight: 1.28 }}>{text}</div>
        </div>
      </div>
    </div>,
    { ...previewSize, fonts: await readFonts() },
  );
}
