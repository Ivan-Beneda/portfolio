import Portfolio from './Portfolio';
import { collection } from '../lib/projects.js';

type Params = Promise<Record<string, string | string[] | undefined>>;
const one = (p: string | string[] | undefined) => (typeof p === 'string' ? p : '');
export async function generateMetadata({ searchParams }: { searchParams: Params }) {
  const params = await searchParams;
  const en = params.lang === 'en';
  const project = collection((a: string, b: string) => (en ? b : a)).find((x) => x.id === params.p);
  const title = project
    ? project.title + ' · Ivan Beneda'
    : en
      ? 'Ivan Beneda · Games and apps'
      : 'Ivan Beneda · Hry a aplikácie';
  const description =
    project?.desc ||
    (en
      ? 'Playable games, developer tools and engineering projects by Ivan Beneda.'
      : 'Hrateľné hry, nástroje a projekty Ivana Benedu.');
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: ['https://ivan-beneda.vezen.chatgpt.site/' + (project?.id || 'hero') + '.webp'],
    },
  };
}
export default async function Page({ searchParams }: { searchParams: Params }) {
  const params = await searchParams;
  return (
    <Portfolio
      id={one(params.p)}
      en={params.lang === 'en'}
      map={one(params.map)}
      view={one(params.view)}
    />
  );
}
