import { Fault } from './rundown.mjs'

const api = '/api/rezia'
const localKey = /^(sample|[a-f0-9]{24})$/
const demoKey = /^[a-f0-9]{32}$/
const session = 'rezia.room.v1'

function newKey() {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  return Array.from(bytes, (n) => n.toString(16).padStart(2, '0')).join('')
}
function sampleKey(fresh = false) {
  const key = newKey()
  try {
    const existing = sessionStorage.getItem(session)
    if (!fresh && existing && demoKey.test(existing)) return { key: existing, memory: false }
    sessionStorage.setItem(session, key)
    if (sessionStorage.getItem(session) === key) return { key, memory: false }
  } catch {}
  return { key, memory: true }
}

// The read model is server-authoritative. The counter keeps moving between
// samples without writes. The operator must explicitly retry an uncertain act.
export class Link {
  constructor({ change, status }) {
    this.change = change
    this.status = status
    this.latest = null
    this.local = false
    this.memory = false
    this.connected = false
    this.pending = false
    this.epoch = 0
    this.timer = 0
    this.point = 0
    this.reference = 0
    this.display = 'desk'
    this.trigger = () => {
      if (!document.hidden) this.refresh()
    }
  }
  now() {
    return Math.round(this.point + Math.max(0, performance.now() - this.reference))
  }
  async request(body) {
    const start = performance.now()
    const signal = AbortSignal.timeout(8500)
    let res, packet
    try {
      res = await fetch(
        api,
        body
          ? {
              method: 'POST',
              headers: { 'X-Rezia': '1', 'Content-Type': 'application/json' },
              body: JSON.stringify(body),
              cache: 'no-store',
              credentials: 'omit',
              signal
            }
          : { cache: 'no-store', credentials: 'omit', signal }
      )
      packet = await res.json()
    } catch {
      throw new Fault('unavailable')
    }
    if (!Number.isSafeInteger(packet.now)) throw new Fault('unavailable')
    if (!res.ok && !packet.error) throw new Fault('unavailable')
    return { packet, at: performance.now(), start }
  }
  sync({ packet, at, start }, epoch) {
    if (epoch !== this.epoch) return
    if (Number.isInteger(packet.version) && this.latest && packet.version < this.latest.version) {
      if (packet.version === 0 && !this.local) throw new Fault('expired')
      return
    }
    if (at >= this.reference) {
      this.point = packet.now + Math.min(500, (at - start) / 2)
      this.reference = at
    }
    this.connect(true)
    if (packet.state && (!this.latest || packet.version > this.latest.version)) {
      this.latest = packet.state
      this.change(this.latest)
    }
  }
  connect(up, error = '') {
    if (this.connected !== up || error !== this.error) {
      this.connected = up
      this.error = error
      this.status(up, error)
    }
  }
  async start() {
    const { packet } = await this.request()
    if (packet.api !== 1 || typeof packet.local !== 'boolean') throw new Fault('unavailable')
    this.local = packet.local
    this.info = packet
    const book = new URL(location.href).searchParams.get('book')
    if (this.local) {
      if (localKey.test(book)) this.key = book
      else {
        const list = await this.books()
        this.key =
          list.find((row) => row.mode === 'live' || row.mode === 'hold')?.scope || list[0]?.scope || 'sample'
      }
    } else {
      const room = sampleKey()
      this.key = room.key
      this.memory = room.memory
    }
    document.addEventListener('visibilitychange', this.trigger)
    window.addEventListener('online', this.trigger)
    window.addEventListener('pageshow', this.trigger)
    await this.listen()
  }
  async listen() {
    this.stop()
    this.latest = null
    await this.refresh(true)
    if (this.local && typeof EventSource !== 'undefined') {
      const key = this.key
      const events = new EventSource(api + '/stream?scope=' + encodeURIComponent(key))
      this.events = events
      events.onmessage = (e) => {
        if (this.events !== events) return
        try {
          const next = JSON.parse(e.data)
          if (next.version !== (this.latest?.version ?? -1) || !this.connected) this.refresh()
        } catch {
          this.refresh()
        }
      }
      events.onerror = () => {
        if (this.events === events) this.refresh()
      }
    }
  }
  stop() {
    this.epoch++
    this.events?.close()
    this.events = null
    this.reading = false
    clearTimeout(this.timer)
  }
  queue() {
    clearTimeout(this.timer)
    if (this.error === 'expired') return
    if (!this.local && this.latest?.version === 0 && this.connected) return
    const slow = this.local || document.hidden || this.display === 'log'
    this.timer = setTimeout(() => this.refresh(), !this.connected ? 4800 : slow ? 13000 : 4000)
  }
  async refresh(required = false) {
    if (!this.key || this.reading || this.pending || this.error === 'expired') return
    this.reading = true
    const epoch = this.epoch
    try {
      const result = await this.request({
        op: 'read',
        scope: this.key,
        role: this.display === 'crew' ? 'crew' : 'desk',
        known: this.latest?.version ?? -1
      })
      if (result.packet.error) throw new Fault(result.packet.error)
      this.sync(result, epoch)
    } catch (err) {
      if (epoch === this.epoch) this.connect(false, err.code || 'unavailable')
      if (required) throw err
    } finally {
      if (epoch === this.epoch) {
        this.reading = false
        this.queue()
      }
    }
  }
  async act(action, expect) {
    if (!this.connected || !this.latest || this.pending) throw new Fault('unavailable')
    if (this.latest.version !== expect) throw new Fault('stale')
    if (this.display === 'crew' && action.op !== 'ack') throw new Fault('role')
    const epoch = this.epoch
    this.pending = true
    try {
      const result = await this.request({
        op: 'act',
        scope: this.key,
        role: action.op === 'ack' ? 'crew' : 'desk',
        expect,
        action
      })
      this.sync(result, epoch)
      if (result.packet.error) throw new Fault(result.packet.error)
      if (result.packet.version !== expect + 1) throw new Fault('unavailable')
    } catch (e) {
      if (e.code === 'unavailable' || e.code === 'expired') this.connect(false, e.code)
      throw e
    } finally {
      this.pending = false
      this.queue()
    }
  }
  async books() {
    if (!this.local) throw new Fault('role')
    const { packet } = await this.request({ op: 'books' })
    if (packet.error) throw new Fault(packet.error)
    return packet.books
  }
  async create(data) {
    if (!this.local || data.op !== 'create') throw new Fault('role')
    const { packet } = await this.request(data)
    if (packet.error) throw new Fault(packet.error)
    if (!localKey.test(packet.scope)) throw new Fault('unavailable')
    return packet.scope
  }
  reset() {
    if (!this.local) {
      const { key, memory } = sampleKey(true)
      this.key = key
      this.memory = memory
      this.error = ''
      return this.listen()
    }
    throw new Fault('role')
  }
}
