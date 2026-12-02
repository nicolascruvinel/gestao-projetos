import { error, json, readJson } from '../../lib/http'
import { appendAuditEvent, createId, hasRole, requireUser } from '../../lib/security'
import type { Env, SessionUser } from '../../lib/types'

interface CreateProjectRequest { identifier?: string; name?: string; description?: string | null; managerUserId?: string | null }

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const session = await requireUser(request, env)
  if (session instanceof Response) return session
  const user = session as SessionUser
  const canViewAll = hasRole(user, 'MASTER', 'ADMIN', 'AUDITOR')
  const statement = canViewAll
    ? env.DB.prepare(`SELECT p.*, u.war_name AS manager_war_name FROM projects p LEFT JOIN users u ON u.id = p.manager_user_id ORDER BY p.created_at DESC`)
    : env.DB.prepare(`SELECT p.*, u.war_name AS manager_war_name FROM projects p LEFT JOIN users u ON u.id = p.manager_user_id JOIN project_memberships pm ON pm.project_id = p.id WHERE pm.user_id = ? ORDER BY p.created_at DESC`).bind(user.id)
  const result = await statement.all()
  return json({ projects: result.results.map((row) => ({
    id: row.id, identifier: row.identifier, name: row.name, description: row.description, status: row.status,
    managerUserId: row.manager_user_id, managerWarName: row.manager_war_name,
    createdAt: row.created_at, closedAt: row.closed_at,
  })) })
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const session = await requireUser(request, env)
  if (session instanceof Response) return session
  const actor = session as SessionUser
  if (!hasRole(actor, 'MASTER', 'ADMIN')) return error('Somente Master ou Administrador pode criar projetos.', 403)
  const body = await readJson<CreateProjectRequest>(request)
  if (!body?.identifier?.trim() || !body.name?.trim()) return error('Informe identificador e nome do projeto.')

  if (body.managerUserId) {
    const manager = await env.DB.prepare(
      `SELECT u.id FROM users u JOIN user_roles ur ON ur.user_id = u.id WHERE u.id = ? AND ur.role_code = 'MANAGER' AND u.status = 'ACTIVE'`,
    ).bind(body.managerUserId).first()
    if (!manager) return error('O gerente selecionado deve possuir perfil Gerente ativo.')
  }

  const id = createId('prj')
  const now = new Date().toISOString()
  try {
    const statements = [
      env.DB.prepare(
        'INSERT INTO projects (id, identifier, name, description, status, manager_user_id, created_at, created_by_user_id) VALUES (?, ?, ?, ?, \'ACTIVE\', ?, ?, ?)',
      ).bind(id, body.identifier.trim(), body.name.trim(), body.description?.trim() || null, body.managerUserId ?? null, now, actor.id),
    ]
    if (body.managerUserId) {
      statements.push(env.DB.prepare(
        'INSERT INTO project_memberships (id, project_id, user_id, role_code, scope_type, scope_id, created_at) VALUES (?, ?, ?, \'MANAGER\', NULL, NULL, ?)',
      ).bind(createId('mem'), id, body.managerUserId, now))
    }
    await env.DB.batch(statements)
  } catch (cause) {
    return error(cause instanceof Error && cause.message.includes('UNIQUE') ? 'Identificador de projeto ja cadastrado.' : 'Nao foi possivel cadastrar o projeto.')
  }
  await appendAuditEvent(env, actor.id, 'project', id, 'CREATE', null, { identifier: body.identifier.trim(), name: body.name.trim(), description: body.description?.trim() || null, managerUserId: body.managerUserId ?? null })
  return json({ id }, { status: 201 })
}
