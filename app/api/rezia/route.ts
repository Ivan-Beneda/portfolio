import { env } from 'cloudflare:workers'
import * as rules from '../../../lib/labs/rezia/rundown.mjs'
import lib from '../../../lib/labs/rezia/score.json'
import { describe, endpoint } from '../../../lib/labs/rezia/endpoint.mjs'

export function GET() {
  return describe(rules)
}
export function POST(request: Request) {
  return endpoint(request, env.DB, rules, lib)
}
