import data from '../../../lib/labs/atlas/atlas.json';
import { makeEndpoint } from '../../../lib/labs/atlas/api.js';

const atlas = makeEndpoint(data);
export function GET(request: Request) {
  return atlas(request);
}
