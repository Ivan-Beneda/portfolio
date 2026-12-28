import Portfolio from './Portfolio';
import { programme, filmMeta } from '../lib/collection-media.js';
import { linkMetadata } from '../lib/previews.js';
import { parsePicks, shareMeta } from '../lib/picks.js';
import { collection, collectionMeta } from '../lib/projects.js';

type Params = Promise<Record<string, string | string[] | undefined>>;
const one = (p: string | string[] | undefined) => (typeof p === 'string' ? p : '');
export async function generateMetadata({ searchParams }: { searchParams: Params }) {
  const params = await searchParams;
  const en = params.lang === 'en';
  const t = (a: string, b: string) => (en ? b : a);
  const projects = collection(t);
  const project = projects.find((x) => x.id === params.p);
  const order = parsePicks(one(params.list), projects);
  if (!project && order.length) {
    const first = projects.find((p) => p.id === order[0]);
    return shareMeta(linkMetadata(first, '', collectionMeta('', t), en), order, projects, en);
  }
  if (!project && !order.length && one(params.watch)) {
    const cut = programme(projects, t).find((f: { id: string }) => f.id === params.watch);
    if (cut) return filmMeta(linkMetadata(cut.p, '', collectionMeta('', t), en), cut, en);
  }
  const selection = collectionMeta(one(params.view), t);
  return linkMetadata(project, one(params.view), selection, en);
}
export default async function Page({ searchParams }: { searchParams: Params }) {
  const params = await searchParams;
  return (
    <Portfolio
      id={one(params.p)}
      en={params.lang === 'en'}
      map={one(params.map)}
      view={one(params.view)}
      picks={one(params.list)}
      seed={one(params.demo)}
      watch={one(params.watch)}
    />
  );
}
