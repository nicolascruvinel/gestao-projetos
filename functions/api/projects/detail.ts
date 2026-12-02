import { error, json, readJson } from '../../lib/http'
import { appendAuditEvent, hasRole, requireUser } from '../../lib/security'
import type { Env, SessionUser } from '../../lib/types'

interface UpdateProjectRequest { name?: string; description?: string | null }

async function canEditProject(env: Env, user: SessionUser, projectId: string): Promise<boolean> {
  if (hasRole(user, 'MASTER')) return true
  const membership = await env.DB.prepare(
    `SELECT 1 FROM project_memberships WHERE project_id = ? AND user_id = ? AND role_code IN ('MANAGER', 'DEPUTY_MANAGER') LIMIT 1`,
  ).bind(projectId, user.id).first()
  return Boolean(membership)
}

export async function getProject(request: Request, env: Env, projectId: string): Promise<Response> {
  const session = await requireUser(request, env)
  if (session instanceof Response) return session
  const user = session as SessionUser
  const canViewAll = hasRole(user, 'MASTER', 'ADMIN', 'AUDITOR')
  const project = await env.DB.prepare(
    `SELECT p.*, u.war_name AS manager_war_name
     FROM projects p LEFT JOIN users u ON u.id = p.manager_user_id
     WHERE p.id = ? ${canViewAll ? '' : "AND EXISTS (SELECT 1 FROM project_memberships pm WHERE pm.project_id = p.id AND pm.user_id = ?)"}`,
  ).bind(projectId, ...(canViewAll ? [] : [user.id])).first<Record<string, unknown>>()
  if (!project) return error('Projeto nao encontrado.', 404)

  const contracts = await env.DB.prepare(
    `SELECT c.*, GROUP_CONCAT(u.war_name, ', ') AS inspector_war_names
     FROM contracts c
     LEFT JOIN contract_inspectors ci ON ci.contract_id = c.id
     LEFT JOIN users u ON u.id = ci.user_id
     WHERE c.project_id = ? GROUP BY c.id ORDER BY c.signed_at DESC, c.number`,
  ).bind(projectId).all()
  return json({ project: {
    id: project.id, identifier: project.identifier, name: project.name, description: project.description,
    status: project.status, managerUserId: project.manager_user_id, managerWarName: project.manager_war_name,
    createdAt: project.created_at, closedAt: project.closed_at,
  }, contracts: contracts.results.map((contract) => ({
    id: contract.id, number: contract.number, category: contract.category, type: contract.type,
    signedAt: contract.signed_at, amount: contract.amount, currency: contract.currency, object: contract.object,
    observations: contract.observations, inspectorWarNames: contract.inspector_war_names ? String(contract.inspector_war_names).split(', ') : [],
  })) })
}

export async function updateProject(request: Request, env: Env, projectId: string): Promise<Response> {
  const session = await requireUser(request, env)
  if (session instanceof Response) return session
  const actor = session as SessionUser
  if (!await canEditProject(env, actor, projectId)) return error('Somente gerente ou gerente adjunto associado pode editar este projeto.', 403)
  const current = await env.DB.prepare('SELECT id, name, description, status FROM projects WHERE id = ?').bind(projectId).first<Record<string, unknown>>()
  if (!current) return error('Projeto nao encontrado.', 404)
  if (current.status === 'CLOSED') return error('Projeto encerrado nao pode ser editado.', 409)
  const body = await readJson<UpdateProjectRequest>(request)
  if (!body?.name?.trim()) return error('Informe o nome do projeto.')
  const next = { name: body.name.trim(), description: body.description?.trim() || null }
  await env.DB.prepare('UPDATE projects SET name = ?, description = ? WHERE id = ?').bind(next.name, next.description, projectId).run()
  await appendAuditEvent(env, actor.id, 'project', projectId, 'UPDATE', { name: current.name, description: current.description }, next)
  return json({ ok: true })
}
