import { json } from '../../lib/http'
import { getSessionUser } from '../../lib/security'
import type { Env } from '../../lib/types'

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const user = await getSessionUser(request, env)
  return user ? json({ user }) : json({ user: null })
}
