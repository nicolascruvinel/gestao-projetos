import { onRequestPost as changePassword } from '../functions/api/auth/change-password'
import { onRequestPost as login } from '../functions/api/auth/login'
import { onRequestGet as me } from '../functions/api/auth/me'
import { onRequestGet as listProjects, onRequestPost as createProject } from '../functions/api/projects/index'
import { onRequestGet as listUsers, onRequestPost as createUser } from '../functions/api/users/index'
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
  '/api/projects': { GET: listProjects, POST: createProject },
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const pathname = new URL(request.url).pathname.replace(/\/$/, '') || '/'
    const handler = routes[pathname]?.[request.method]

    if (handler) return handler({ request, env })
    if (pathname.startsWith('/api/')) {
      return new Response(JSON.stringify({ error: 'Rota da API nao encontrada.' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      })
    }
    return env.ASSETS.fetch(request)
  },
}
