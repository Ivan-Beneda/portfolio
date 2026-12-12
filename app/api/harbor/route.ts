import { handle } from '../../../lib/labs/harbor/verify.js';
import { validate } from '../../../lib/labs/request.ts';
export function POST(request: Request) {
  return validate(request, handle);
}
