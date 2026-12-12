// A stand-in for ms-debt-manager, with the rules of its contract that the
// screens depend on.
import type { Debt, DebtKind } from '../src/index'

import { bearer, refuse, segments, type FakeReply, type FakeRequest } from './reply'

export const debtsUrl = 'http://debts.test'

const rank = { critical: 0, high: 1, medium: 2, low: 3 }
const now = '2026-12-05T12:00:00Z'
const today = now.slice(0, 10)

type Body = Record<string, unknown>

/** A debt as the fake keeps it: resolution_suggested is worked out on the way out. */
type Kept = Omit<Debt, 'resolution_suggested'>

function suggested(debt: Kept): boolean {
  return debt.status === 'open' && debt.links.length > 0 && debt.links.every((l) => l.done)
}

const out = (debt: Kept): Debt => ({ ...debt, resolution_suggested: suggested(debt) })

/** The rule of the services of each kind, or why it fails. */
function servicesProblem(kind: unknown, services: unknown, location: unknown): string | null {
  if (kind !== 'code' && kind !== 'product' && kind !== 'assessment') return 'unknown kind'
  if (!Array.isArray(services) || new Set(services).size !== services.length) {
    return 'services are unique'
  }
  if (kind === 'code' && services.length !== 1) return 'a code debt has exactly one service'
  if (kind === 'assessment' && services.length === 0) return 'an assessment has a service'
  if (location && kind !== 'code') return 'only code debts have a location'
  return null
}

/** `isMember` says whether a person belongs to an organization. */
export function createFakeDebts(
  identify: (token: string) => string | null,
  isMember: (email: string, organization: string) => boolean
) {
  const debts = new Map<string, Kept[]>()
  let created = 0
  let pageSize = 50

  const of = (organization: string) => {
    let list = debts.get(organization)
    if (!list) debts.set(organization, (list = []))
    return list
  }

  const matching = (organization: string, query: URLSearchParams, keys: string[]) =>
    of(organization)
      .filter((debt) =>
        keys.every((key) => !query.has(key) || (debt as unknown as Body)[key] === query.get(key))
      )
      .filter((debt) => !query.has('service') || debt.service_ids.includes(query.get('service')!))

  const list = (organization: string, query: URLSearchParams): FakeReply => {
    const matches = matching(organization, query, ['status', 'severity', 'origin', 'kind']).sort(
      (a, b) =>
        rank[a.severity] - rank[b.severity] ||
        (a.first_seen_at ?? a.created_at).localeCompare(b.first_seen_at ?? b.created_at)
    )
    const start = Number(query.get('cursor') ?? 0)
    const limit = Number(query.get('limit') ?? pageSize)
    if (!(limit >= 1 && limit <= 100)) return refuse(400, 'limit goes from 1 to 100')
    const page = matches.slice(start, start + limit).map(out)
    const next = start + limit < matches.length ? String(start + limit) : undefined
    return { status: 200, body: { debts: page, ...(next && { next_cursor: next }) } }
  }

  const summary = (organization: string, query: URLSearchParams): FakeReply => {
    const matches = matching(organization, query, ['severity', 'origin', 'kind'])
    const count = (status: Debt['status']) => matches.filter((d) => d.status === status).length
    const overdue = matches.filter(
      (d) => d.status === 'open' && d.due_date !== undefined && d.due_date < today
    ).length
    return {
      status: 200,
      body: {
        open: count('open'),
        overdue,
        accepted: count('accepted'),
        resolved: count('resolved')
      }
    }
  }

  const create = (organization: string, email: string, body: Body): FakeReply => {
    const title = typeof body['title'] === 'string' ? body['title'].trim() : ''
    const problem = servicesProblem(body['kind'], body['service_ids'], body['location'])
    if (!title || problem) return refuse(400, problem ?? 'a debt needs a title')
    const debt = {
      links: [],
      ...body,
      title,
      id: `manual-${++created}`,
      origin: 'manual',
      status: 'open',
      created_by: email,
      created_at: now,
      updated_at: now
    } as unknown as Kept
    of(organization).push(debt)
    return { status: 201, body: out(debt) }
  }

  const changeOf = (debt: Kept, body: Body): FakeReply | null => {
    if (debt.origin === 'scan') {
      const allowed = Object.keys(body).every((key) =>
        ['status', 'due_date', 'links'].includes(key)
      )
      if (!allowed || body['status'] === 'resolved') return refuse(409, 'not for a scanned debt')
    }
    const kind = (body['kind'] ?? debt.kind) as DebtKind
    const location =
      'location' in body ? body['location'] : kind === 'code' ? debt.location : undefined
    const problem = servicesProblem(kind, body['service_ids'] ?? debt.service_ids, location)
    if (problem) return refuse(400, problem)
    for (const [key, value] of Object.entries(body)) {
      if (value === null) delete (debt as unknown as Body)[key]
      else (debt as unknown as Body)[key] = value
    }
    if (kind !== 'code') delete debt.location
    if (body['status'] === 'resolved') debt.resolved_at = now
    else if (body['status']) delete debt.resolved_at
    debt.updated_at = now
    return null
  }

  const change = (debt: Kept, body: Body): FakeReply =>
    changeOf(debt, body) ?? { status: 200, body: out(debt) }

  const remove = (organization: string, debt: Kept) =>
    debts.set(
      organization,
      of(organization).filter((d) => d !== debt)
    )

  const bulk = (organization: string, body: Body): FakeReply => {
    const ids = body['ids']
    const action = body['action']
    if (!Array.isArray(ids) || ids.length < 1 || ids.length > 100) {
      return refuse(400, 'a bulk request takes from 1 to 100 ids')
    }
    const status = { accept: 'accepted', reopen: 'open', resolve: 'resolved' }[action as string]
    if (!status && action !== 'delete') return refuse(400, 'unknown action')
    const changed: Debt[] = []
    const deleted: string[] = []
    const skipped: Array<{ id: string; reason: string }> = []
    for (const id of ids as string[]) {
      const debt = of(organization).find((d) => d.id === id)
      if (!debt) {
        skipped.push({ id, reason: 'not_found' })
      } else if (debt.origin === 'scan' && (action === 'delete' || action === 'resolve')) {
        skipped.push({ id, reason: 'from_scan' })
      } else if (status) {
        changeOf(debt, { status })
        changed.push(out(debt))
      } else {
        remove(organization, debt)
        deleted.push(id)
      }
    }
    return {
      status: 200,
      body: { changed, skipped, ...(action === 'delete' && { deleted }) }
    }
  }

  const respond = ({ method, url, authorization, text }: FakeRequest): FakeReply => {
    const email = identify(bearer(authorization))
    if (!email) return refuse(401, 'unauthorized')
    const [, organization = '', , id] = segments(url)
    if (!isMember(email, organization)) return refuse(404, 'not found')
    const body = text ? (JSON.parse(text) as Body) : {}
    const query = new URL(url).searchParams

    if (!id) return method === 'GET' ? list(organization, query) : create(organization, email, body)
    if (id === 'summary' && method === 'GET') return summary(organization, query)
    if (id === 'bulk' && method === 'POST') return bulk(organization, body)
    const debt = of(organization).find((d) => d.id === id)
    if (!debt) return refuse(404, 'not found')
    if (method === 'GET') return { status: 200, body: out(debt) }
    if (method === 'PATCH') return change(debt, body)
    if (debt.origin === 'scan') return refuse(409, 'not for a scanned debt')
    remove(organization, debt)
    return { status: 204 }
  }

  return {
    respond,
    /** Adds a debt found by the scan. */
    addScanned(organization: string, debt: Partial<Kept> & Pick<Kept, 'id' | 'title'>) {
      of(organization).push({
        origin: 'scan',
        kind: 'code',
        service_ids: ['checkout'],
        links: [],
        severity: 'medium',
        status: 'open',
        check: 'overdue-debt',
        fingerprint: `fingerprint-${debt.id}`,
        first_seen_at: now,
        last_seen_at: now,
        created_at: now,
        updated_at: now,
        ...debt
      })
    },
    /** The debts of an organization, as the service keeps them (changing one changes the service). */
    debtsOf: (organization: string) => of(organization),
    /** How many debts a page holds when the request does not say. */
    pageSize: (size: number) => void (pageSize = size)
  }
}

export type FakeDebts = ReturnType<typeof createFakeDebts>
