import data from '../../../lib/labs/semester/plans.json';
import { makeEndpoint } from '../../../lib/labs/semester/api.js';

const semester = makeEndpoint(data);
export function GET(request: Request) {
  return semester(request);
}
