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
  id: string; identifier: string; name: string; description: string | null; status: string
  managerUserId: string | null; managerWarName: string | null; createdAt: string; canEdit?: boolean
}

export interface Contract {
  id: string; number: string; category: 'CONTRACT' | 'OFFSET_AGREEMENT'; type: 'EXPENSE' | 'REVENUE' | 'OFFSET'
  signedAt: string; amount: string; currency: 'BRL' | 'USD' | 'EUR' | 'SEK' | 'GBP'
  object: string | null; observations: string | null; inspectorWarNames: string[]; inspectorIds: string[]
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, { ...init, headers: { 'Content-Type': 'application/json', ...init?.headers } })
  const isJson = response.headers.get('content-type')?.includes('application/json')
  const data = isJson ? await response.json() as T & { error?: string } : null
  if (!response.ok) throw new Error(data?.error ?? 'O servidor nao respondeu corretamente. Verifique a configuracao do ambiente.')
  if (!data) throw new Error('O servidor retornou uma resposta inesperada.')
  return data
}

export const api = {
  me: () => request<{ user: SessionUser | null }>('/api/auth/me'),
  login: (username: string, password: string) => request<{ mustChangePassword: boolean }>('/api/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
  changePassword: (currentPassword: string, newPassword: string) => request<{ ok: boolean }>('/api/auth/change-password', { method: 'POST', body: JSON.stringify({ currentPassword, newPassword }) }),
  users: () => request<{ users: User[] }>('/api/users'),
  userDirectory: () => request<{ users: User[] }>('/api/users/directory'),
  createUser: (body: object) => request<{ id: string }>('/api/users', { method: 'POST', body: JSON.stringify(body) }),
  user: (id: string) => request<{ user: User }>(`/api/users/${id}`),
  updateUser: (id: string, body: object) => request<{ ok: boolean }>(`/api/users/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  projects: () => request<{ projects: Project[] }>('/api/projects'),
  createProject: (body: object) => request<{ id: string }>('/api/projects', { method: 'POST', body: JSON.stringify(body) }),
  project: (id: string) => request<{ project: Project; contracts: Contract[]; deputies: { id: string; warName: string }[]; themes: { id: string; name: string; managerUserId: string; managerWarName: string; alternateUserId: string | null; alternateWarName: string | null }[] }>(`/api/projects/${id}`),
  updateProject: (id: string, body: object) => request<{ ok: boolean }>(`/api/projects/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  createContract: (projectId: string, body: object) => request<{ id: string }>(`/api/projects/${projectId}/contracts`, { method: 'POST', body: JSON.stringify(body) }),
  updateContract: (projectId: string, contractId: string, body: object) => request<{ ok: boolean }>(`/api/projects/${projectId}/contracts/${contractId}`, { method: 'PUT', body: JSON.stringify(body) }),
  createTheme: (projectId: string, body: object) => request<{ id: string }>(`/api/projects/${projectId}/themes`, { method: 'POST', body: JSON.stringify(body) }),
}
