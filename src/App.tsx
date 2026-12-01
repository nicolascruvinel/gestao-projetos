import { FormEvent, useEffect, useMemo, useState } from 'react'
import { api, type Project, type SessionUser, type User } from './api'

type View = 'dashboard' | 'projects' | 'users'
type Theme = 'light' | 'dark'

const roleOptions = [
  ['ADMIN', 'Administrador'], ['AUDITOR', 'Auditor'], ['MANAGER', 'Gerente'], ['DEPUTY_MANAGER', 'Gerente adjunto'],
  ['THEMATIC_MANAGER', 'Gerente tematico'], ['INSPECTOR', 'Fiscal'], ['COLLABORATOR', 'Colaborador'],
]

function Message({ value }: { value: string }) {
  return value ? <p className="message" role="alert">{value}</p> : null
}

function NavItem({ active, compact, label, marker, onClick }: { active: boolean; compact: boolean; label: string; marker: string; onClick: () => void }) {
  return <button className={`nav-item ${active ? 'active' : ''}`} onClick={onClick} title={compact ? label : undefined}>
    <span className="nav-marker">{marker}</span>{!compact && <span>{label}</span>}
  </button>
}

export default function App() {
  const [user, setUser] = useState<SessionUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [notice, setNotice] = useState('')
  const [users, setUsers] = useState<User[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [view, setView] = useState<View>('dashboard')
  const [compactNav, setCompactNav] = useState(false)
  const [theme, setTheme] = useState<Theme>('light')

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

  const canManage = user.roles.includes('MASTER') || user.roles.includes('ADMIN')
  const activeProjects = projects.filter((project) => project.status === 'ACTIVE')
  const projectsWithoutManager = activeProjects.filter((project) => !project.managerUserId)
  const pendingProjects = [...projectsWithoutManager, ...activeProjects.filter((project) => project.managerUserId)].slice(0, 5)

  const renderView = () => {
    if (view === 'dashboard') return <Dashboard projects={projects} users={users} pendingProjects={pendingProjects} onOpenProjects={() => setView('projects')} />
    if (view === 'projects') return <Projects users={users} projects={projects} canCreate={canManage} onCreated={async () => { const data = await api.projects(); setProjects(data.projects); setNotice('Projeto cadastrado.'); setView('dashboard') }} />
    return <Users users={users} canCreate={canManage} onCreated={async () => { const data = await api.users(); setUsers(data.users); setNotice('Usuario cadastrado.'); setView('dashboard') }} />
  }

  return <div className={`app-shell theme-${theme}`}>
    <aside className={`sidebar ${compactNav ? 'compact' : ''}`}>
      <div className="brand-block">
        <span className="brand-mark">GP</span>
        {!compactNav && <div><strong>Gestao de Projetos</strong><small>Versao alfa</small></div>}
      </div>
      <nav className="side-nav" aria-label="Navegacao principal">
        <NavItem active={view === 'dashboard'} compact={compactNav} label="Visao geral" marker="01" onClick={() => setView('dashboard')} />
        <NavItem active={view === 'projects'} compact={compactNav} label="Projetos" marker="02" onClick={() => setView('projects')} />
        <NavItem active={view === 'users'} compact={compactNav} label="Usuarios" marker="03" onClick={() => setView('users')} />
      </nav>
      <div className="sidebar-footer">
        <button className="utility-button" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} title="Alternar tema">{theme === 'light' ? 'Tema escuro' : 'Tema claro'}</button>
        <button className="utility-button" onClick={() => setCompactNav(!compactNav)} title="Recolher menu">{compactNav ? '>>' : 'Recolher'}</button>
      </div>
    </aside>
    <main className="workspace">
      <header className="workspace-header">
        <div><p className="eyebrow">AMBIENTE OPERACIONAL</p><h1>{view === 'dashboard' ? 'Visao geral' : view === 'projects' ? 'Projetos' : 'Usuarios'}</h1></div>
        <div className="identity"><span className="identity-dot" /><div><strong>{user.warName}</strong><small>{user.roles.join(' · ')}</small></div></div>
      </header>
      <Message value={notice} />
      {renderView()}
    </main>
  </div>
}

function Login({ onSuccess }: { onSuccess: () => Promise<void> }) {
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setError('')
    try { await api.login(username, password); await onSuccess() } catch (cause) { setError((cause as Error).message) }
  }
  return <main className="auth-page"><form className="auth-card" onSubmit={submit}>
    <div className="auth-mark">GP</div><p className="eyebrow">VERSAO ALFA</p><h1>Gestao de Projetos</h1><p className="muted">Acesso ao ambiente de controle operacional.</p>
    <label>Login<input value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" /></label>
    <label>Senha<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" /></label>
    <Message value={error} /><button type="submit">Entrar</button>
  </form></main>
}

function PasswordChange({ user, onSuccess }: { user: SessionUser; onSuccess: () => Promise<void> }) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState('')
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setError('')
    if (newPassword !== confirmation) { setError('A confirmacao da nova senha nao confere.'); return }
    try { await api.changePassword(currentPassword, newPassword); await onSuccess() } catch (cause) { setError((cause as Error).message) }
  }
  return <main className="auth-page"><form className="auth-card" onSubmit={submit}>
    <div className="auth-mark">GP</div><p className="eyebrow">PRIMEIRO ACESSO</p><h1>Defina sua senha</h1><p className="muted">{user.warName}, a senha inicial precisa ser substituida antes de continuar.</p>
    <label>Senha atual<input type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} /></label>
    <label>Nova senha<input type="password" minLength={8} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} /></label>
    <label>Confirmar nova senha<input type="password" minLength={8} value={confirmation} onChange={(event) => setConfirmation(event.target.value)} /></label>
    <Message value={error} /><button type="submit">Atualizar senha</button>
  </form></main>
}

function Dashboard({ projects, users, pendingProjects, onOpenProjects }: { projects: Project[]; users: User[]; pendingProjects: Project[]; onOpenProjects: () => void }) {
  const metrics = useMemo(() => [
    ['Projetos ativos', projects.filter((project) => project.status === 'ACTIVE').length, 'Em acompanhamento'],
    ['Sem gerente', projects.filter((project) => project.status === 'ACTIVE' && !project.managerUserId).length, 'Requer atribuicao'],
    ['Projetos encerrados', projects.filter((project) => project.status === 'CLOSED').length, 'Historico preservado'],
    ['Usuarios ativos', users.filter((user) => user.status === 'ACTIVE').length, 'Acessos cadastrados'],
  ], [projects, users])
  return <section className="dashboard">
    <div className="dashboard-intro"><div><p className="eyebrow">PAINEL GERAL</p><h2>Controle central de execucao</h2><p>Visao consolidada dos projetos e das atribuicoes que exigem atencao.</p></div><button onClick={onOpenProjects}>Ver projetos</button></div>
    <div className="metric-grid">{metrics.map(([label, value, detail]) => <article className="metric-card" key={label}><p>{label}</p><strong>{value}</strong><span>{detail}</span></article>)}</div>
    <div className="dashboard-grid"><section className="panel attention-panel"><div className="section-title"><div><p className="eyebrow">ATENCAO</p><h2>Projetos em foco</h2></div><span>{pendingProjects.length}</span></div>{pendingProjects.length === 0 ? <p className="empty">Nenhum projeto requer atribuicao no momento.</p> : <div className="focus-list">{pendingProjects.map((project) => <article key={project.id} className="focus-item"><div><strong>{project.identifier}</strong><p>{project.name}</p></div><span className={project.managerUserId ? 'quiet-status' : 'attention-status'}>{project.managerUserId ? `Gerente: ${project.managerWarName}` : 'Sem gerente'}</span></article>)}</div>}</section>
      <section className="panel scope-panel"><p className="eyebrow">ESCOPO ATUAL</p><h2>Fundacao da alfa</h2><ul><li>Identidade e primeiro acesso</li><li>Cadastro de usuarios e perfis</li><li>Cadastro de projetos</li><li>Auditoria e persistencia D1</li></ul><p className="helper">Tarefas, Kanban e indicadores de execucao entram na proxima etapa.</p></section></div>
  </section>
}

function Users({ users, canCreate, onCreated }: { users: User[]; canCreate: boolean; onCreated: () => Promise<void> }) {
  const [form, setForm] = useState({ fullName: '', saram: '', warName: '', username: '', password: '', email: '', extension: '', roleCode: 'MANAGER' })
  const [error, setError] = useState('')
  const submit = async (event: FormEvent) => { event.preventDefault(); setError(''); try { await api.createUser(form); setForm({ fullName: '', saram: '', warName: '', username: '', password: '', email: '', extension: '', roleCode: 'MANAGER' }); await onCreated() } catch (cause) { setError((cause as Error).message) } }
  return <section className="content-grid"><div className="panel wide"><div className="section-title"><div><p className="eyebrow">CADASTRO</p><h2>Usuarios</h2></div><span>{users.length} cadastrados</span></div><div className="table-wrap"><table><thead><tr><th>Nome de guerra</th><th>SARAM</th><th>Login</th><th>Perfil</th><th>Situacao</th></tr></thead><tbody>{users.map((item) => <tr key={item.id}><td>{item.warName}<small>{item.fullName}</small></td><td>{item.saram}</td><td>{item.username}</td><td>{item.roles.join(', ')}</td><td><span className="status">{item.status}</span></td></tr>)}</tbody></table></div></div>
    {canCreate && <form className="panel form-panel" onSubmit={submit}><div className="section-title"><div><p className="eyebrow">NOVO REGISTRO</p><h2>Usuario</h2></div></div><label>Nome completo<input required value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} /></label><label>SARAM<input required value={form.saram} onChange={(event) => setForm({ ...form, saram: event.target.value })} /></label><label>Nome de guerra<input required value={form.warName} onChange={(event) => setForm({ ...form, warName: event.target.value })} /></label><label>Login<input required value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value })} /></label><label>Senha inicial<input required minLength={8} type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /></label><label>Perfil<select value={form.roleCode} onChange={(event) => setForm({ ...form, roleCode: event.target.value })}>{roleOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><label>E-mail<input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label><label>Ramal<input value={form.extension} onChange={(event) => setForm({ ...form, extension: event.target.value })} /></label><Message value={error} /><button type="submit">Cadastrar usuario</button></form>}
  </section>
}

function Projects({ users, projects, canCreate, onCreated }: { users: User[]; projects: Project[]; canCreate: boolean; onCreated: () => Promise<void> }) {
  const [identifier, setIdentifier] = useState('')
  const [name, setName] = useState('')
  const [managerUserId, setManagerUserId] = useState('')
  const [error, setError] = useState('')
  const managers = users.filter((item) => item.roles.includes('MANAGER'))
  const submit = async (event: FormEvent) => { event.preventDefault(); setError(''); try { await api.createProject({ identifier, name, managerUserId: managerUserId || null }); setIdentifier(''); setName(''); setManagerUserId(''); await onCreated() } catch (cause) { setError((cause as Error).message) } }
  return <section className="content-grid"><div className="panel wide"><div className="section-title"><div><p className="eyebrow">ACOMPANHAMENTO</p><h2>Projetos</h2></div><span>{projects.length} cadastrados</span></div><div className="project-list">{projects.length === 0 ? <p className="empty">Nenhum projeto cadastrado.</p> : projects.map((project) => <article className="project-row" key={project.id}><div><p className="project-code">{project.identifier}</p><h3>{project.name}</h3><span>Gerente: {project.managerWarName ?? 'Nao atribuido'}</span></div><span className="status">{project.status}</span></article>)}</div></div>
    {canCreate && <form className="panel form-panel" onSubmit={submit}><div className="section-title"><div><p className="eyebrow">NOVO REGISTRO</p><h2>Projeto</h2></div></div><label>Identificador<input required value={identifier} onChange={(event) => setIdentifier(event.target.value)} /></label><label>Nome<input required value={name} onChange={(event) => setName(event.target.value)} /></label><label>Gerente inicial<select value={managerUserId} onChange={(event) => setManagerUserId(event.target.value)}><option value="">Sem gerente por enquanto</option>{managers.map((manager) => <option key={manager.id} value={manager.id}>{manager.warName}</option>)}</select></label><p className="helper">Tarefas gerais so poderao ser criadas quando houver gerente associado.</p><Message value={error} /><button type="submit">Cadastrar projeto</button></form>}
  </section>
}
