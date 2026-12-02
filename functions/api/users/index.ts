import { error, json, readJson } from '../../lib/http'
import { appendAuditEvent, createId, createSalt, hasRole, hashPassword, requireUser } from '../../lib/security'
import type { Env, SessionUser } from '../../lib/types'

interface CreateUserRequest {
  fullName?: string; saram?: string; warName?: string; username?: string; password?: string
  email?: string; extension?: string; roleCode?: string
}

const roleCodes = new Set(['ADMIN', 'AUDITOR', 'STANDARD'])

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const session = await requireUser(request, env)
  if (session instanceof Response) return session
  const user = session as SessionUser
  if (!hasRole(user, 'MASTER', 'ADMIN')) return error('Sem permissao para consultar usuarios.', 403)
  const result = await env.DB.prepare(
    `SELECT u.id, u.full_name, u.saram, u.war_name, u.username, u.email, u.extension, u.status,
      GROUP_CONCAT(ur.role_code) AS roles
     FROM users u LEFT JOIN user_roles ur ON ur.user_id = u.id
     GROUP BY u.id ORDER BY u.war_name COLLATE NOCASE`,
  ).all()
  return json({ users: result.results.map((row) => ({
    id: row.id, fullName: row.full_name, saram: row.saram, warName: row.war_name,
    username: row.username, email: row.email, extension: row.extension, status: row.status,
    roles: row.roles ? String(row.roles).split(',') : [],
  })) })
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const session = await requireUser(request, env)
  if (session instanceof Response) return session
  const actor = session as SessionUser
  if (!hasRole(actor, 'MASTER', 'ADMIN')) return error('Sem permissao para cadastrar usuarios.', 403)
  const body = await readJson<CreateUserRequest>(request)
  if (!body?.fullName || !body.saram || !body.warName || !body.username || !body.password || !body.roleCode) return error('Preencha os campos obrigatorios do usuario.')
  if (body.password.length < 8) return error('A senha inicial deve ter pelo menos 8 caracteres.')
  if (!roleCodes.has(body.roleCode)) return error('Perfil invalido.')

  const now = new Date().toISOString()
  const id = createId('usr')
  const salt = createSalt()
  try {
    await env.DB.batch([
      env.DB.prepare(
        `INSERT INTO users (id, full_name, saram, war_name, username, password_hash, password_salt, email, extension, status, must_change_password, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE', 1, ?, ?)`,
      ).bind(id, body.fullName.trim(), body.saram.trim(), body.warName.trim(), body.username.trim(), await hashPassword(body.password, salt), salt, body.email?.trim() || null, body.extension?.trim() || null, now, now),
      env.DB.prepare('INSERT INTO user_roles (user_id, role_code) VALUES (?, ?)').bind(id, body.roleCode),
    ])
  } catch (cause) {
    return error(cause instanceof Error && cause.message.includes('UNIQUE') ? 'Login ja cadastrado.' : 'Nao foi possivel cadastrar o usuario.')
  }
  await appendAuditEvent(env, actor.id, 'user', id, 'CREATE', null, { fullName: body.fullName, username: body.username, roleCode: body.roleCode })
  return json({ id }, { status: 201 })
}

export async function listUserDirectory(request: Request, env: Env): Promise<Response> {
  const session = await requireUser(request, env)
  if (session instanceof Response) return session
  const result = await env.DB.prepare(`SELECT u.id, u.full_name, u.saram, u.war_name, u.username, u.email, u.extension, u.status, GROUP_CONCAT(ur.role_code) AS roles FROM users u LEFT JOIN user_roles ur ON ur.user_id = u.id WHERE u.status = 'ACTIVE' GROUP BY u.id ORDER BY u.war_name COLLATE NOCASE`).all()
  return json({ users: result.results.map((row) => ({ id: row.id, fullName: row.full_name, saram: row.saram, warName: row.war_name, username: row.username, email: row.email, extension: row.extension, status: row.status, roles: row.roles ? String(row.roles).split(',') : [] })) })
}
