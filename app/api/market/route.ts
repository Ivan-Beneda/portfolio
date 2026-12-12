import { endpoint } from '../../../lib/labs/market.js';
export function GET(request: Request) {
  return endpoint(request);
}
