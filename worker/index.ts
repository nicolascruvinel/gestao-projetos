import { onRequestPost as changePassword } from '../functions/api/auth/change-password'
import { onRequestPost as login } from '../functions/api/auth/login'
import { onRequestGet as me } from '../functions/api/auth/me'
import { onRequestGet as listProjects, onRequestPost as createProject } from '../functions/api/projects/index'
import { createContract, updateContract } from '../functions/api/projects/contracts'
import { createTheme, getProject, updateProject } from '../functions/api/projects/detail'
import { onRequestGet as listUsers, onRequestPost as createUser, listUserDirectory } from '../functions/api/users/index'
import { getUser, updateUser } from '../functions/api/users/detail'
import type { Env } from '../functions/lib/types'

interface WorkerEnv extends Env {
  ASSETS: { fetch(request: Request): Promise<Response> }
}

type ApiHandler = (context: { request: Request; env: Env }) => Response | Promise<Response>

const routes: Record<string, Partial<Record<string, ApiHandler>>> = {
  '/api/auth/login': { POST: login },
  '/api/auth/me': { GET: me },
  '/api/auth/change-password': { POST: changePassword },
  '/api/users': { GET: listUsers, POST: createUser },
  '/api/users/directory': { GET: ({ request, env }) => listUserDirectory(request, env) },
  '/api/projects': { GET: listProjects, POST: createProject },
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const pathname = new URL(request.url).pathname.replace(/\/$/, '') || '/'
    const handler = routes[pathname]?.[request.method]

    if (handler) return handler({ request, env })
    const userMatch = pathname.match(/^\/api\/users\/([^/]+)$/)
    if (userMatch) { if (request.method === 'GET') return getUser(request, env, userMatch[1]); if (request.method === 'PUT') return updateUser(request, env, userMatch[1]) }
    const projectMatch = pathname.match(/^\/api\/projects\/([^/]+)$/)
    if (projectMatch) {
      if (request.method === 'GET') return getProject(request, env, projectMatch[1])
      if (request.method === 'PUT') return updateProject(request, env, projectMatch[1])
    }
    const contractsMatch = pathname.match(/^\/api\/projects\/([^/]+)\/contracts$/)
    if (contractsMatch && request.method === 'POST') return createContract(request, env, contractsMatch[1])
    const contractMatch = pathname.match(/^\/api\/projects\/([^/]+)\/contracts\/([^/]+)$/)
    if (contractMatch && request.method === 'PUT') return updateContract(request, env, contractMatch[1], contractMatch[2])
    const themesMatch = pathname.match(/^\/api\/projects\/([^/]+)\/themes$/)
    if (themesMatch && request.method === 'POST') return createTheme(request, env, themesMatch[1])
    if (pathname.startsWith('/api/')) {
      return new Response(JSON.stringify({ error: 'Rota da API nao encontrada.' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      })
    }
    return env.ASSETS.fetch(request)
  },
}
