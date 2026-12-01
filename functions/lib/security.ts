import type { Env, SessionUser } from './types'

const encoder = new TextEncoder()

function toHex(bytes: ArrayBuffer): string {
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

export function createId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID()}`
}

export async function sha256(value: string): Promise<string> {
  return toHex(await crypto.subtle.digest('SHA-256', encoder.encode(value)))
}

export function createSalt(): string {
  return toHex(crypto.getRandomValues(new Uint8Array(16)).buffer)
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: encoder.encode(salt), iterations: 100000 },
    key,
    256,
  )
  return toHex(bits)
}

export async function ensureBootstrapMaster(env: Env): Promise<void> {
  const count = await env.DB.prepare('SELECT COUNT(*) AS total FROM users').first<{ total: number }>()
  if (count && count.total > 0) return

  const config = {
    fullName: env.BOOTSTRAP_MASTER_FULL_NAME,
    saram: env.BOOTSTRAP_MASTER_SARAM,
    warName: env.BOOTSTRAP_MASTER_WAR_NAME,
    username: env.BOOTSTRAP_MASTER_USERNAME,
    password: env.BOOTSTRAP_MASTER_PASSWORD,
  }
  if (Object.values(config).some((value) => !value)) return

  const id = createId('usr')
  const salt = createSalt()
  const now = new Date().toISOString()
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO users (id, full_name, saram, war_name, username, password_hash, password_salt, email, extension, status, must_change_password, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, NULL, NULL, 'ACTIVE', 1, ?, ?)`,
    ).bind(id, config.fullName, config.saram, config.warName, config.username, await hashPassword(config.password!, salt), salt, now, now),
    env.DB.prepare('INSERT INTO user_roles (user_id, role_code) VALUES (?, \'MASTER\')').bind(id),
  ])
  await appendAuditEvent(env, id, 'user', id, 'BOOTSTRAP_MASTER', null, { username: config.username, roleCode: 'MASTER' })
}

export function secureEquals(left: string, right: string): boolean {
  if (left.length !== right.length) return false
  let result = 0
  for (let index = 0; index < left.length; index += 1) result |= left.charCodeAt(index) ^ right.charCodeAt(index)
  return result === 0
}

function readCookie(request: Request, name: string): string | null {
  const cookie = request.headers.get('Cookie') ?? ''
  return cookie.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${name}=`))?.slice(name.length + 1) ?? null
}

export async function getSessionUser(request: Request, env: Env): Promise<SessionUser | null> {
  const token = readCookie(request, 'session')
  if (!token) return null

  const result = await env.DB.prepare(
    `SELECT u.id, u.full_name, u.war_name, u.username, u.status, u.must_change_password,
      GROUP_CONCAT(ur.role_code) AS roles
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     LEFT JOIN user_roles ur ON ur.user_id = u.id
     WHERE s.token_hash = ? AND s.expires_at > ?
     GROUP BY u.id`,
  ).bind(await sha256(token), new Date().toISOString()).first<Record<string, string | number | null>>()

  if (!result || result.status !== 'ACTIVE') return null
  return {
    id: String(result.id),
    fullName: String(result.full_name),
    warName: String(result.war_name),
    username: String(result.username),
    status: String(result.status),
    mustChangePassword: Number(result.must_change_password) === 1,
    roles: result.roles ? String(result.roles).split(',') : [],
  }
}

export async function requireUser(request: Request, env: Env): Promise<SessionUser | Response> {
  const user = await getSessionUser(request, env)
  return user ?? new Response(JSON.stringify({ error: 'Autenticacao necessaria.' }), { status: 401, headers: { 'Content-Type': 'application/json' } })
}

export function hasRole(user: SessionUser, ...roles: string[]): boolean {
  return user.roles.some((role) => roles.includes(role))
}

export async function appendAuditEvent(
  env: Env,
  actorUserId: string | null,
  entityType: string,
  entityId: string,
  operation: string,
  previousData: unknown,
  nextData: unknown,
): Promise<void> {
  const previous = await env.DB.prepare('SELECT event_hash FROM audit_events ORDER BY occurred_at DESC LIMIT 1').first<{ event_hash: string }>()
  const occurredAt = new Date().toISOString()
  const previousHash = previous?.event_hash ?? null
  const eventHash = await sha256(JSON.stringify({ actorUserId, entityType, entityId, operation, previousData, nextData, occurredAt, previousHash }))
  await env.DB.prepare(
    `INSERT INTO audit_events (id, actor_user_id, entity_type, entity_id, operation, previous_data, next_data, occurred_at, previous_hash, event_hash)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).bind(
    createId('aud'), actorUserId, entityType, entityId, operation,
    previousData === null ? null : JSON.stringify(previousData),
    nextData === null ? null : JSON.stringify(nextData), occurredAt, previousHash, eventHash,
  ).run()
}
