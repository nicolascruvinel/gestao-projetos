export interface Env {
  DB: D1Database
  BOOTSTRAP_MASTER_FULL_NAME?: string
  BOOTSTRAP_MASTER_SARAM?: string
  BOOTSTRAP_MASTER_WAR_NAME?: string
  BOOTSTRAP_MASTER_USERNAME?: string
  BOOTSTRAP_MASTER_PASSWORD?: string
}

export interface SessionUser {
  id: string
  fullName: string
  warName: string
  username: string
  status: string
  mustChangePassword: boolean
  roles: string[]
}
