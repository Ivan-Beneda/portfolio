import { readings } from '../../../lib/labs/civic/readings.js';

export function GET() {
  return readings();
}
