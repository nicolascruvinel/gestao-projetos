import { FormEvent, useEffect, useMemo, useState } from 'react'
import { api, type Contract, type Project, type SessionUser, type User } from './api'

type View = 'dashboard' | 'projects' | 'users' | 'project-detail'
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
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null)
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
    if (view === 'projects') return <Projects users={users} projects={projects} canCreate={canManage} onOpen={(projectId) => { setSelectedProjectId(projectId); setView('project-detail') }} onCreated={async () => { const data = await api.projects(); setProjects(data.projects); setNotice('Projeto cadastrado.') }} />
    if (view === 'project-detail' && selectedProjectId) return <ProjectDetail projectId={selectedProjectId} users={users} canEdit={user.roles.includes('MASTER') || user.roles.includes('MANAGER') || user.roles.includes('DEPUTY_MANAGER')} onBack={() => setView('projects')} onChanged={async () => { const data = await api.projects(); setProjects(data.projects); setNotice('Projeto atualizado.') }} />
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
        <div><p className="eyebrow">AMBIENTE OPERACIONAL</p><h1>{view === 'dashboard' ? 'Visao geral' : view === 'project-detail' ? 'Edicao de projeto' : view === 'projects' ? 'Projetos' : 'Usuarios'}</h1></div>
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

function Projects({ users, projects, canCreate, onOpen, onCreated }: { users: User[]; projects: Project[]; canCreate: boolean; onOpen: (projectId: string) => void; onCreated: () => Promise<void> }) {
  const [creating, setCreating] = useState(false)
  return <section className="projects-page"><div className="page-actions"><div><p className="eyebrow">ACOMPANHAMENTO</p><h2>Projetos cadastrados</h2></div>{canCreate && <button onClick={() => setCreating(true)}>Novo projeto</button>}</div>
    <div className="panel"><div className="section-title"><span>{projects.length} cadastrados</span></div><div className="project-list">{projects.length === 0 ? <p className="empty">Nenhum projeto cadastrado.</p> : projects.map((project) => <article className="project-row" key={project.id}><div><p className="project-code">{project.identifier}</p><h3>{project.name}</h3><span>Gerente: {project.managerWarName ?? 'Nao atribuido'}</span>{project.description && <p className="project-description">{project.description}</p>}</div><div className="project-row-actions"><span className="status">{project.status}</span><button className="secondary-button" onClick={() => onOpen(project.id)}>Editar</button></div></article>)}</div></div>
    {creating && <ProjectModal users={users} onClose={() => setCreating(false)} onCreated={async () => { await onCreated(); setCreating(false) }} />}
  </section>
}

function ProjectModal({ users, onClose, onCreated }: { users: User[]; onClose: () => void; onCreated: () => Promise<void> }) {
  const [identifier, setIdentifier] = useState('')
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [managerUserId, setManagerUserId] = useState('')
  const [error, setError] = useState('')
  const managers = users.filter((item) => item.roles.includes('MANAGER'))
  const submit = async (event: FormEvent) => { event.preventDefault(); setError(''); try { await api.createProject({ identifier, name, description, managerUserId: managerUserId || null }); await onCreated() } catch (cause) { setError((cause as Error).message) } }
  return <div className="modal-backdrop" role="presentation"><form className="modal-panel" onSubmit={submit} aria-label="Novo projeto"><div className="modal-heading"><div><p className="eyebrow">NOVO REGISTRO</p><h2>Novo projeto</h2></div><button type="button" className="icon-button" onClick={onClose} aria-label="Fechar">X</button></div><label>Identificador<input required value={identifier} onChange={(event) => setIdentifier(event.target.value)} /></label><label>Nome<input required value={name} onChange={(event) => setName(event.target.value)} /></label><label>Descricao <span className="field-optional">Opcional</span><textarea value={description} onChange={(event) => setDescription(event.target.value)} /></label><label>Gerente inicial<select value={managerUserId} onChange={(event) => setManagerUserId(event.target.value)}><option value="">Sem gerente por enquanto</option>{managers.map((manager) => <option key={manager.id} value={manager.id}>{manager.warName}</option>)}</select></label><p className="helper">Tarefas gerais so poderao ser criadas quando houver gerente associado.</p><Message value={error} /><div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancelar</button><button type="submit">Cadastrar projeto</button></div></form></div>
}

function ProjectDetail({ projectId, users, canEdit, onBack, onChanged }: { projectId: string; users: User[]; canEdit: boolean; onBack: () => void; onChanged: () => Promise<void> }) {
  const [project, setProject] = useState<Project | null>(null)
  const [contracts, setContracts] = useState<Contract[]>([])
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  const [showContract, setShowContract] = useState(false)
  const load = async () => { const data = await api.project(projectId); setProject(data.project); setContracts(data.contracts); setName(data.project.name); setDescription(data.project.description ?? '') }
  useEffect(() => { load().catch((cause: Error) => setError(cause.message)) }, [projectId])
  const submit = async (event: FormEvent) => { event.preventDefault(); setError(''); try { await api.updateProject(projectId, { name, description }); await load(); await onChanged() } catch (cause) { setError((cause as Error).message) } }
  if (!project) return <section className="projects-page"><button className="secondary-button" onClick={onBack}>Voltar</button><p className="empty">Carregando projeto...</p><Message value={error} /></section>
  return <section className="project-detail"><div className="page-actions"><div><button className="back-button" onClick={onBack}>Voltar a projetos</button><p className="eyebrow">{project.identifier}</p><h2>{project.name}</h2></div><span className="status">{project.status}</span></div><form className="panel detail-form" onSubmit={submit}><div className="section-title"><div><p className="eyebrow">DADOS DO PROJETO</p><h2>Informacoes basicas</h2></div></div><div className="form-grid"><label>Identificador<input value={project.identifier} disabled /></label><label>Gerente<input value={project.managerWarName ?? 'Nao atribuido'} disabled /></label><label className="full-field">Nome<input required disabled={!canEdit || project.status === 'CLOSED'} value={name} onChange={(event) => setName(event.target.value)} /></label><label className="full-field">Descricao <span className="field-optional">Opcional</span><textarea disabled={!canEdit || project.status === 'CLOSED'} value={description} onChange={(event) => setDescription(event.target.value)} /></label></div><Message value={error} />{canEdit && project.status !== 'CLOSED' && <button type="submit">Salvar alteracoes</button>}</form><section className="panel contracts-panel"><div className="section-title"><div><p className="eyebrow">INSTRUMENTOS VINCULADOS</p><h2>Contratos e acordos</h2></div>{canEdit && project.status !== 'CLOSED' && <button onClick={() => setShowContract(true)}>Adicionar</button>}</div>{contracts.length === 0 ? <p className="empty">Nenhum contrato ou acordo cadastrado neste projeto.</p> : <div className="contract-list">{contracts.map((contract) => <article className="contract-row" key={contract.id}><div><p className="project-code">{contract.category === 'OFFSET_AGREEMENT' ? 'ACORDO DE OFFSET' : contract.type === 'EXPENSE' ? 'CONTRATO DE DESPESA' : 'CONTRATO DE RECEITA'}</p><h3>{contract.number}</h3><span>{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: contract.currency }).format(Number(contract.amount))}</span>{contract.object && <p className="project-description">{contract.object}</p>}</div><div className="contract-meta"><span>Assinado em {new Date(`${contract.signedAt}T00:00:00`).toLocaleDateString('pt-BR')}</span><span>Fiscal(is): {contract.inspectorWarNames.join(', ')}</span></div></article>)}</div>}</section>{showContract && <ContractModal projectId={projectId} users={users} managerUserId={project.managerUserId} onClose={() => setShowContract(false)} onCreated={async () => { await load(); await onChanged(); setShowContract(false) }} />}</section>
}

function ContractModal({ projectId, users, managerUserId, onClose, onCreated }: { projectId: string; users: User[]; managerUserId: string | null; onClose: () => void; onCreated: () => Promise<void> }) {
  const [form, setForm] = useState({ number: '', type: 'EXPENSE', signedAt: '', amount: '', currency: 'BRL', object: '', observations: '' })
  const [inspectorIds, setInspectorIds] = useState<string[]>([])
  const [error, setError] = useState('')
  const inspectors = users.filter((item) => item.status === 'ACTIVE' && item.id !== managerUserId)
  const toggleInspector = (id: string) => setInspectorIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
  const submit = async (event: FormEvent) => { event.preventDefault(); setError(''); try { await api.createContract(projectId, { ...form, inspectorIds }); await onCreated() } catch (cause) { setError((cause as Error).message) } }
  return <div className="modal-backdrop" role="presentation"><form className="modal-panel large-modal" onSubmit={submit} aria-label="Novo contrato ou acordo"><div className="modal-heading"><div><p className="eyebrow">INSTRUMENTO VINCULADO</p><h2>Novo contrato ou acordo</h2></div><button type="button" className="icon-button" onClick={onClose} aria-label="Fechar">X</button></div><div className="form-grid"><label>Numero<input required value={form.number} onChange={(event) => setForm({ ...form, number: event.target.value })} /></label><label>Tipo<select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}><option value="EXPENSE">Contrato de despesa</option><option value="REVENUE">Contrato de receita</option><option value="OFFSET">Acordo de offset</option></select></label><label>Data de assinatura<input required type="date" value={form.signedAt} onChange={(event) => setForm({ ...form, signedAt: event.target.value })} /></label><label>Valor<input required inputMode="decimal" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} /></label><label>Moeda<select value={form.currency} onChange={(event) => setForm({ ...form, currency: event.target.value })}>{['BRL', 'USD', 'EUR', 'SEK', 'GBP'].map((currency) => <option key={currency}>{currency}</option>)}</select></label><label className="full-field">Objeto<textarea value={form.object} onChange={(event) => setForm({ ...form, object: event.target.value })} /></label><label className="full-field">Observacoes<textarea value={form.observations} onChange={(event) => setForm({ ...form, observations: event.target.value })} /></label></div><fieldset><legend>Fiscais</legend><div className="checkbox-grid">{inspectors.map((inspector) => <label key={inspector.id} className="check-label"><input type="checkbox" checked={inspectorIds.includes(inspector.id)} onChange={() => toggleInspector(inspector.id)} />{inspector.warName}</label>)}</div></fieldset><Message value={error} /><div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancelar</button><button type="submit">Cadastrar instrumento</button></div></form></div>
}
