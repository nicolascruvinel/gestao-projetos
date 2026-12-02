import { error, json, readJson } from '../../lib/http'
import { appendAuditEvent, createId, hasRole, requireUser } from '../../lib/security'
import type { Env, SessionUser } from '../../lib/types'

interface CreateContractRequest {
  number?: string; type?: 'EXPENSE' | 'REVENUE' | 'OFFSET'; signedAt?: string; amount?: string
  currency?: 'BRL' | 'USD' | 'EUR' | 'SEK' | 'GBP'; object?: string; observations?: string; inspectorIds?: string[]
}

const currencies = new Set(['BRL', 'USD', 'EUR', 'SEK', 'GBP'])

async function canEditProject(env: Env, user: SessionUser, projectId: string): Promise<boolean> {
  if (hasRole(user, 'MASTER')) return true
  const membership = await env.DB.prepare(
    `SELECT 1 FROM project_memberships WHERE project_id = ? AND user_id = ? AND role_code IN ('MANAGER', 'DEPUTY_MANAGER') LIMIT 1`,
  ).bind(projectId, user.id).first()
  return Boolean(membership)
}

export async function createContract(request: Request, env: Env, projectId: string): Promise<Response> {
  const session = await requireUser(request, env)
  if (session instanceof Response) return session
  const actor = session as SessionUser
  if (!await canEditProject(env, actor, projectId)) return error('Somente gerente ou gerente adjunto associado pode cadastrar contratos.', 403)
  const project = await env.DB.prepare('SELECT manager_user_id, status FROM projects WHERE id = ?').bind(projectId).first<{ manager_user_id: string | null; status: string }>()
  if (!project) return error('Projeto nao encontrado.', 404)
  if (project.status === 'CLOSED') return error('Projeto encerrado nao pode ser editado.', 409)
  const body = await readJson<CreateContractRequest>(request)
  const inspectorIds = [...new Set(body?.inspectorIds ?? [])]
  const amount = body?.amount?.trim().replace(',', '.') ?? ''
  if (!body?.number?.trim() || !body.type || !body.signedAt || !amount || !body.currency || inspectorIds.length === 0) return error('Preencha numero, data de assinatura, tipo, valor, moeda e ao menos um fiscal.')
  if (!['EXPENSE', 'REVENUE', 'OFFSET'].includes(body.type) || !currencies.has(body.currency)) return error('Tipo ou moeda invalido.')
  if (!/^\d+(\.\d{1,2})?$/.test(amount)) return error('Informe um valor com ate duas casas decimais.')
  if (project.manager_user_id && inspectorIds.includes(project.manager_user_id)) return error('O gerente do projeto nao pode ser fiscal deste contrato.')
  const validInspectors = await env.DB.prepare(`SELECT COUNT(*) AS total FROM users WHERE id IN (${inspectorIds.map(() => '?').join(',')}) AND status = 'ACTIVE'`).bind(...inspectorIds).first<{ total: number }>()
  if (validInspectors?.total !== inspectorIds.length) return error('Selecione apenas fiscais ativos cadastrados.')

  const id = createId('ctr')
  const now = new Date().toISOString()
  const category = body.type === 'OFFSET' ? 'OFFSET_AGREEMENT' : 'CONTRACT'
  const next = { projectId, number: body.number.trim(), category, type: body.type, signedAt: body.signedAt, amount, currency: body.currency, object: body.object?.trim() || null, observations: body.observations?.trim() || null, inspectorIds }
  try {
    await env.DB.batch([
      env.DB.prepare('INSERT INTO contracts (id, project_id, number, category, type, signed_at, amount, currency, object, observations, created_at, created_by_user_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(id, projectId, next.number, category, body.type, body.signedAt, amount, body.currency, next.object, next.observations, now, actor.id),
      ...inspectorIds.map((inspectorId) => env.DB.prepare('INSERT INTO contract_inspectors (contract_id, user_id, created_at) VALUES (?, ?, ?)').bind(id, inspectorId, now)),
    ])
  } catch (cause) {
    return error(cause instanceof Error && cause.message.includes('UNIQUE') ? 'Ja existe registro desse numero para esta categoria.' : 'Nao foi possivel cadastrar o contrato.')
  }
  await appendAuditEvent(env, actor.id, 'contract', id, 'CREATE', null, next)
  return json({ id }, { status: 201 })
}
