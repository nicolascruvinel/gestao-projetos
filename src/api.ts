export interface SessionUser {
  id: string
  fullName: string
  warName: string
  username: string
  mustChangePassword: boolean
  roles: string[]
}

export interface User {
  id: string; fullName: string; saram: string; warName: string; username: string
  email: string | null; extension: string | null; status: string; roles: string[]
}

export interface Project {
  id: string; identifier: string; name: string; status: string
  managerUserId: string | null; managerWarName: string | null; createdAt: string
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, { ...init, headers: { 'Content-Type': 'application/json', ...init?.headers } })
  const data = await response.json() as T & { error?: string }
  if (!response.ok) throw new Error(data.error ?? 'Nao foi possivel concluir a operacao.')
  return data
}

export const api = {
  me: () => request<{ user: SessionUser | null }>('/api/auth/me'),
  login: (username: string, password: string) => request<{ mustChangePassword: boolean }>('/api/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
  changePassword: (currentPassword: string, newPassword: string) => request<{ ok: boolean }>('/api/auth/change-password', { method: 'POST', body: JSON.stringify({ currentPassword, newPassword }) }),
  users: () => request<{ users: User[] }>('/api/users'),
  createUser: (body: object) => request<{ id: string }>('/api/users', { method: 'POST', body: JSON.stringify(body) }),
  projects: () => request<{ projects: Project[] }>('/api/projects'),
  createProject: (body: object) => request<{ id: string }>('/api/projects', { method: 'POST', body: JSON.stringify(body) }),
}
