import { handle } from '../../../lib/labs/sky/api.ts';
import { validate } from '../../../lib/labs/request.ts';
export function POST(request: Request) {
  return validate(request, handle);
}
