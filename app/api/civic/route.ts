import { env } from 'cloudflare:workers';
import { endpoint } from '../../../lib/labs/civic/service.js';

export function POST(request: Request) {
  return endpoint(request, env.DB);
}
