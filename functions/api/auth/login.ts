import { error, json, readJson } from '../../lib/http'
import { appendAuditEvent, createId, ensureBootstrapMaster, hashPassword, secureEquals, sha256 } from '../../lib/security'
import type { Env } from '../../lib/types'

interface LoginRequest { username?: string; password?: string }

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const body = await readJson<LoginRequest>(request)
  if (!body?.username || !body.password) return error('Informe login e senha.')
  await ensureBootstrapMaster(env)

  const user = await env.DB.prepare(
    'SELECT id, password_hash, password_salt, status, must_change_password, full_name, war_name, username FROM users WHERE username = ?',
  ).bind(body.username.trim()).first<Record<string, string | number>>()
  if (!user || user.status !== 'ACTIVE') return error('Login ou senha invalidos.', 401)

  const passwordHash = await hashPassword(body.password, String(user.password_salt))
  if (!secureEquals(passwordHash, String(user.password_hash))) return error('Login ou senha invalidos.', 401)

  const token = crypto.randomUUID() + crypto.randomUUID()
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 12).toISOString()
  await env.DB.prepare('INSERT INTO sessions (id, user_id, token_hash, expires_at, created_at) VALUES (?, ?, ?, ?, ?)')
    .bind(createId('ses'), user.id, await sha256(token), expiresAt, new Date().toISOString()).run()
  await appendAuditEvent(env, String(user.id), 'session', String(user.id), 'LOGIN', null, { username: user.username })

  return json({ mustChangePassword: Number(user.must_change_password) === 1 }, {
    headers: { 'Set-Cookie': `session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=43200` },
  })
}
