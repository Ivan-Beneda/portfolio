import { env } from 'cloudflare:workers';
import { replay, validStage } from '../../../lib/replay.ts';
import { decode, shortest } from '../../../lib/crates.ts';

const reply = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
const fail = (error: string, status = 400) => reply({ error }, status);
const unavailable = () => fail('scores_unavailable', 503);
async function best(game: string, stage: number) {
  const row = await env.DB.prepare('SELECT score FROM records WHERE game=? AND stage=?')
    .bind(game, stage)
    .first<{ score: number }>();
  return row?.score ?? null;
}
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const game = params.get('game') ?? '';
  const stage = Number(params.get('stage') ?? '0');
  if (!validStage(game, stage)) return fail('invalid_stage');
  try {
    return reply({ best: await best(game, stage) });
  } catch {
    return unavailable();
  }
}
async function body(req: Request) {
  if (!req.body) throw Error();
  const stream = req.body.getReader(),
    decoder = new TextDecoder();
  let length = 0,
    json = '';
  while (true) {
    const { value, done } = await stream.read();
    if (done) break;
    length += value.byteLength;
    if (length > 4608) {
      await stream.cancel();
      throw Error();
    }
    json += decoder.decode(value, { stream: true });
  }
  return json + decoder.decode();
}
export async function POST(req: Request) {
  // Read at most 4.5 KiB before responding, even for an unsupported media type.
  const text = await body(req).catch(() => null);
  if (req.headers.get('content-type')?.split(';')[0] !== 'application/json')
    return fail('json_only', 415);
  if (req.headers.get('sec-fetch-site') === 'cross-site') return fail('same_origin', 403);
  let data;
  try {
    if (text === null) return fail('invalid_body');
    data = JSON.parse(text);
  } catch {
    return fail('invalid_body');
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return fail('invalid_body');
  const { game, stage, inputs, level } = data;
  if (data.action === 'solve') {
    const b = decode(level);
    if (!b) return fail('invalid_map');
    const path = shortest(b);
    return reply({ path, length: path?.length ?? null });
  }
  if (data.action !== 'score' || Object.hasOwn(data, 'score')) return fail('inputs_only');
  const score = replay(game, stage, inputs);
  if (score === null) return fail('invalid_replay', 422);
  try {
    await env.DB.prepare(
      'INSERT INTO records(game,stage,score) VALUES (?,?,?) ' +
        'ON CONFLICT(game,stage) DO UPDATE SET score=excluded.score,updated_at=CURRENT_TIMESTAMP ' +
        'WHERE excluded.score>records.score',
    )
      .bind(game, stage, score)
      .run();
    return reply({ score, best: await best(game, stage) });
  } catch {
    return unavailable();
  }
}
