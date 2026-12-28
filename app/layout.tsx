import type { Metadata } from 'next';
import { headers } from 'next/headers';
import './globals.css';
import './machines.css';
import './labs.css';
import './picks.css';
import './study.css';
import './frame.css';
import './creation.css';
import './play.css';
import './tables.css';
import './freight.css';
import './podium.css';
import './atlas.css';
import './level-kit.css';
import './screens.css';
import './cinema.css';

export const metadata: Metadata = {
  title: 'Ivan Beneda · Hry a aplikácie',
  description:
    'Portfólio Ivana Benedu. Hrateľné projekty v prehliadači, herné nástroje a merania v Unreal Engine.',
  icons: { icon: '/favicon.svg' },
  openGraph: {
    title: 'Ivan Beneda · Game & Web Development',
    description: 'Hry, weby a nástroje na vývoj hier. Playable games, web projects and tools.',
    images: ['https://ivan-beneda.vezen.chatgpt.site/viaduct.webp'],
  },
};
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const language = (await headers()).get('x-portfolio-language') === 'en' ? 'en' : 'sk';
  return (
    <html lang={language}>
      <body>{children}</body>
    </html>
  );
}
