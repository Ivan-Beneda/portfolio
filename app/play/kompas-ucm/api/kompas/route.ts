import data from '../../../../../lib/labs/kompas/places.json';
import { makeEndpoint } from '../../../../../lib/labs/kompas/api.js';

const guide = makeEndpoint(data);
export function GET(request: Request) {
  return guide(request);
}
export function HEAD(request: Request) {
  return guide(request);
}
