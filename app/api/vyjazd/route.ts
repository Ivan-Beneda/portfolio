import { env } from 'cloudflare:workers';
import * as rules from '../../../lib/labs/vyjazd/dispatch.mjs';
import catalog from '../../../lib/labs/vyjazd/catalog.json';
import { describe, command } from '../../../lib/labs/vyjazd/endpoint.mjs';

export function GET() {
  return describe(rules);
}
export function POST(request: Request) {
  return command(request, env.DB, rules, catalog);
}
