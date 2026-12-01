import { FormEvent, useEffect, useState } from 'react'
import { api, type Project, type SessionUser, type User } from './api'

const roleOptions = [
  ['ADMIN', 'Administrador'], ['AUDITOR', 'Auditor'], ['MANAGER', 'Gerente'], ['DEPUTY_MANAGER', 'Gerente adjunto'],
  ['THEMATIC_MANAGER', 'Gerente tematico'], ['INSPECTOR', 'Fiscal'], ['COLLABORATOR', 'Colaborador'],
]

function Message({ value }: { value: string }) { return value ? <p className="message">{value}</p> : null }

export default function App() {
  const [user, setUser] = useState<SessionUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [notice, setNotice] = useState('')
  const [users, setUsers] = useState<User[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [tab, setTab] = useState<'projects' | 'users'>('projects')

  const refresh = async () => {
    const session = await api.me()
    setUser(session.user)
    if (session.user && !session.user.mustChangePassword) {
      const [userData, projectData] = await Promise.all([api.users(), api.projects()])
      setUsers(userData.users)
      setProjects(projectData.projects)
    }
  }

  useEffect(() => { refresh().catch((cause: Error) => setNotice(cause.message)).finally(() => setLoading(false)) }, [])

  if (loading) return <main className="loading">Carregando ambiente de gestao...</main>
  if (!user) return <Login onSuccess={async () => { await refresh(); setNotice('Acesso realizado.') }} />
  if (user.mustChangePassword) return <PasswordChange user={user} onSuccess={async () => { await refresh(); setNotice('Senha atualizada.') }} />

  const isManager = user.roles.includes('MASTER') || user.roles.includes('ADMIN')
  return <main className="shell">
    <header className="topbar">
      <div><p className="eyebrow">GESTAO DE PROJETOS</p><h1>Painel operacional</h1></div>
      <div className="identity"><strong>{user.warName}</strong><span>{user.roles.join(' · ')}</span></div>
    </header>
    <nav className="tabs">
      <button className={tab === 'projects' ? 'active' : ''} onClick={() => setTab('projects')}>Projetos</button>
      <button className={tab === 'users' ? 'active' : ''} onClick={() => setTab('users')}>Usuarios</button>
    </nav>
    <Message value={notice} />
    {tab === 'projects' ? <Projects users={users} projects={projects} canCreate={isManager} onCreated={async () => { const data = await api.projects(); setProjects(data.projects); setNotice('Projeto cadastrado.') }} /> : <Users users={users} canCreate={isManager} onCreated={async () => { const data = await api.users(); setUsers(data.users); setNotice('Usuario cadastrado.') }} />}
  </main>
}

function Login({ onSuccess }: { onSuccess: () => Promise<void> }) {
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('admin')
  const [error, setError] = useState('')
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setError('')
    try { await api.login(username, password); await onSuccess() } catch (cause) { setError((cause as Error).message) }
  }
  return <main className="auth-page"><form className="auth-card" onSubmit={submit}>
    <p className="eyebrow">VERSAO ALFA</p><h1>Gestao de Projetos</h1><p className="muted">Acesse o ambiente de controle operacional.</p>
    <label>Login<input value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" /></label>
    <label>Senha<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" /></label>
    <Message value={error} /><button type="submit">Entrar</button>
  </form></main>
}

function PasswordChange({ user, onSuccess }: { user: SessionUser; onSuccess: () => Promise<void> }) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [error, setError] = useState('')
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setError('')
    try { await api.changePassword(currentPassword, newPassword); await onSuccess() } catch (cause) { setError((cause as Error).message) }
  }
  return <main className="auth-page"><form className="auth-card" onSubmit={submit}>
    <p className="eyebrow">PRIMEIRO ACESSO</p><h1>Defina sua senha</h1><p className="muted">{user.warName}, a senha inicial precisa ser substituida antes de continuar.</p>
    <label>Senha atual<input type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} /></label>
    <label>Nova senha<input type="password" minLength={8} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} /></label>
    <Message value={error} /><button type="submit">Atualizar senha</button>
  </form></main>
}

function Users({ users, canCreate, onCreated }: { users: User[]; canCreate: boolean; onCreated: () => Promise<void> }) {
  const [form, setForm] = useState({ fullName: '', saram: '', warName: '', username: '', password: '', email: '', extension: '', roleCode: 'MANAGER' })
  const [error, setError] = useState('')
  const submit = async (event: FormEvent) => { event.preventDefault(); setError(''); try { await api.createUser(form); setForm({ fullName: '', saram: '', warName: '', username: '', password: '', email: '', extension: '', roleCode: 'MANAGER' }); await onCreated() } catch (cause) { setError((cause as Error).message) } }
  return <section className="content-grid"><div className="panel wide"><div className="section-title"><h2>Usuarios</h2><span>{users.length} cadastrados</span></div><div className="table-wrap"><table><thead><tr><th>Nome de guerra</th><th>SARAM</th><th>Login</th><th>Perfil</th><th>Situacao</th></tr></thead><tbody>{users.map((item) => <tr key={item.id}><td>{item.warName}<small>{item.fullName}</small></td><td>{item.saram}</td><td>{item.username}</td><td>{item.roles.join(', ')}</td><td><span className="status">{item.status}</span></td></tr>)}</tbody></table></div></div>
    {canCreate && <form className="panel form-panel" onSubmit={submit}><div className="section-title"><h2>Novo usuario</h2></div><label>Nome completo<input required value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} /></label><label>SARAM<input required value={form.saram} onChange={(event) => setForm({ ...form, saram: event.target.value })} /></label><label>Nome de guerra<input required value={form.warName} onChange={(event) => setForm({ ...form, warName: event.target.value })} /></label><label>Login<input required value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value })} /></label><label>Senha inicial<input required minLength={8} type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /></label><label>Perfil<select value={form.roleCode} onChange={(event) => setForm({ ...form, roleCode: event.target.value })}>{roleOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><label>E-mail<input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label><label>Ramal<input value={form.extension} onChange={(event) => setForm({ ...form, extension: event.target.value })} /></label><Message value={error} /><button type="submit">Cadastrar usuario</button></form>}
  </section>
}

function Projects({ users, projects, canCreate, onCreated }: { users: User[]; projects: Project[]; canCreate: boolean; onCreated: () => Promise<void> }) {
  const [identifier, setIdentifier] = useState('')
  const [name, setName] = useState('')
  const [managerUserId, setManagerUserId] = useState('')
  const [error, setError] = useState('')
  const managers = users.filter((item) => item.roles.includes('MANAGER'))
  const submit = async (event: FormEvent) => { event.preventDefault(); setError(''); try { await api.createProject({ identifier, name, managerUserId: managerUserId || null }); setIdentifier(''); setName(''); setManagerUserId(''); await onCreated() } catch (cause) { setError((cause as Error).message) } }
  return <section className="content-grid"><div className="panel wide"><div className="section-title"><h2>Projetos</h2><span>{projects.length} cadastrados</span></div><div className="project-list">{projects.length === 0 ? <p className="empty">Nenhum projeto cadastrado.</p> : projects.map((project) => <article className="project-row" key={project.id}><div><p className="project-code">{project.identifier}</p><h3>{project.name}</h3><span>Gerente: {project.managerWarName ?? 'Nao atribuido'}</span></div><span className="status">{project.status}</span></article>)}</div></div>
    {canCreate && <form className="panel form-panel" onSubmit={submit}><div className="section-title"><h2>Novo projeto</h2></div><label>Identificador<input required value={identifier} onChange={(event) => setIdentifier(event.target.value)} /></label><label>Nome<input required value={name} onChange={(event) => setName(event.target.value)} /></label><label>Gerente inicial<select value={managerUserId} onChange={(event) => setManagerUserId(event.target.value)}><option value="">Sem gerente por enquanto</option>{managers.map((manager) => <option key={manager.id} value={manager.id}>{manager.warName}</option>)}</select></label><p className="helper">Tarefas gerais so poderao ser criadas quando houver gerente associado.</p><Message value={error} /><button type="submit">Cadastrar projeto</button></form>}
  </section>
}
