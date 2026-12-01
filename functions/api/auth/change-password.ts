import { error, json, readJson } from '../../lib/http'
import { appendAuditEvent, createSalt, hashPassword, requireUser } from '../../lib/security'
import type { Env, SessionUser } from '../../lib/types'

interface ChangePasswordRequest { currentPassword?: string; newPassword?: string }

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const session = await requireUser(request, env)
  if (session instanceof Response) return session
  const user = session as SessionUser
  const body = await readJson<ChangePasswordRequest>(request)
  if (!body?.currentPassword || !body.newPassword || body.newPassword.length < 8) return error('A nova senha deve ter pelo menos 8 caracteres.')

  const record = await env.DB.prepare('SELECT password_hash, password_salt FROM users WHERE id = ?').bind(user.id).first<{ password_hash: string; password_salt: string }>()
  if (!record || (await hashPassword(body.currentPassword, record.password_salt)) !== record.password_hash) return error('Senha atual invalida.', 401)

  const salt = createSalt()
  await env.DB.prepare('UPDATE users SET password_hash = ?, password_salt = ?, must_change_password = 0, updated_at = ? WHERE id = ?')
    .bind(await hashPassword(body.newPassword, salt), salt, new Date().toISOString(), user.id).run()
  await appendAuditEvent(env, user.id, 'user', user.id, 'PASSWORD_CHANGED', null, { mustChangePassword: false })
  return json({ ok: true })
}
