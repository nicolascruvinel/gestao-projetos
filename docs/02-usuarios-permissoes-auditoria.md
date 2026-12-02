# 02 — Usuários, permissões e auditoria

## 1. Perfis iniciais
**Confirmado:**
- Master, perfil temporário para testar o fluxo básico com todas as permissões.
- Administrador.
- Auditor.
- Padrão.

Gerente, gerente adjunto, gerente temático, fiscal e colaborador não são perfis globais. São funções concedidas exclusivamente por associação a projeto, tema ou contrato. Master continua sendo perfil temporário de testes.

Os tipos de perfil devem ser configuráveis/extensíveis, permitindo criar novos tipos no futuro.

## 2. Associação a projetos
- Um projeto pode ser criado sem gerente.
- Para criar tarefas gerais do projeto, deve haver gerente associado ao projeto.
- Depois de associado, cada projeto terá exatamente um gerente.
- Pode ter um ou mais gerentes adjuntos.
- Pode ter um ou mais gerentes temáticos, cada um associado a um tema.
- O tema é definido na inclusão do gerente temático, é único dentro do projeto e pode ter suplente opcional.
- Fiscal e colaborador não são obrigatórios no cadastro inicial do projeto; eles podem ser associados à medida que contratos, acordos e necessidades operacionais surgirem.
- Um usuário pode participar de vários projetos e exercer funções diferentes em cada um.
- As permissões efetivas do usuário no projeto acumulam as permissões das funções/associações aplicáveis.
- Quando um usuário acumular funções, aplica-se a união das permissões concedidas pelas associações válidas, inclusive quando uma função de fiscalização coexistir com a de gerente adjunto.
- O administrador pode conceder permissões adicionais individualizadas.
- O administrador cadastra os usuários locais e concede seus perfis e permissões.

## 3. Visibilidade
- O perfil Master possui todas as permissões durante os testes iniciais. Ele será encerrado antes dos testes de interação entre múltiplos atores, quando serão criados usuários fictícios com logins individuais.
- Usuários comuns visualizam apenas projetos aos quais estão associados.
- Administrador e auditor visualizam todos os projetos.
- O auditor não é automaticamente administrador e não recebe permissão de alteração apenas por ser auditor.
- Os perfis de administrador e auditor, por si sós, não concedem permissão operacional para alterar a situação de um projeto ou de suas tarefas.
- Gerente temático não possui permissão de consulta à auditoria apenas por seu perfil.
- No futuro poderá existir auditor com escopo limitado; não implementar essa variação sem especificação.

## 3.1 Credencial inicial da alfa
Na instalação local da alfa, a conta inicial será `admin` com a senha inicial `admin` e perfil Master. O primeiro acesso exige alteração de senha com confirmação da nova senha.

Essa credencial não pode ser usada em ambiente publicado ou acessível pela internet. Para qualquer preview no Cloudflare, a credencial inicial deve ser substituída por valor seguro e não versionado.

## 3.2 Cadastro de usuário
Campos do padrão militar:
- nome completo;
- SARAM;
- nome de guerra, usado como nome de exibição;
- login;
- senha;
- situação.

O cadastro também possui campos para e-mail e ramal. Não haverá notificações por e-mail inicialmente.

O perfil global inicial será Administrador, Auditor ou Padrão. A edição de usuário permite alterar os dados cadastrais, situação e perfil global. Redefinição de senha permanece pendente de especificação.

## 4. Atribuições funcionais
- Quando uma tarefa recorrente for atribuída a uma função e houver mais de um ocupante dessa função, todos os ocupantes aplicáveis poderão ser responsáveis. Exemplo confirmado: dois fiscais podem receber a mesma tarefa.
- Se o usuário que ocupa a função deixar o projeto, a tarefa que seria atribuída deve ser encaminhada ao gerente, com alerta para designação de responsável.
- Se outro usuário assumir a função, as próximas atribuições devem considerar o novo ocupante.
- Ocorrências antigas preservam os responsáveis históricos.

## 4.1 Escopo operacional de tarefas
- Gerente e gerente adjunto podem trabalhar em todas as tarefas subordinadas ao projeto ao qual estão associados.
- Fiscal e colaborador podem visualizar todas as tarefas do projeto associado, mas somente podem alterar tarefas de fiscalização vinculadas ao contrato ou acordo aos quais estiverem associados.
- Tarefas de fiscalização recebem tag própria que identifica o contrato ou acordo relacionado. Tarefas gerais de projeto não recebem essa tag.
- Gerente temático pode visualizar as tarefas do projeto associado e editar apenas tarefas vinculadas ao seu tema. Ao associar gerente temático, o sistema deve permitir criar tarefas temáticas para o tema correspondente.
- Administrador e auditor só podem editar, concluir ou cancelar tarefas quando também tiverem associação de projeto que conceda essa permissão.
- Master pode executar todas as ações durante os testes iniciais.
- Todos os usuários alteram apenas as tarefas abrangidas por suas associações e perfis efetivos.

## 5. Auditoria transversal
**Confirmado:** toda alteração em qualquer entidade relevante deve gerar registro de auditoria. Exemplos: projeto, tarefa, documento, empenho, PAAI, contrato, acordo e configurações.

O registro deve conter, no mínimo:
- usuário responsável;
- data e hora;
- entidade e identificador;
- operação realizada;
- dados/campos alterados;
- valores anteriores e posteriores.

Também devem ser auditadas ações de conclusão, cancelamento, justificativas, solicitações de aprovação, decisões e alterações de permissões.

A consulta à auditoria depende de permissão.

## 6. Imutabilidade e diretrizes técnicas aprovadas
**Regra de negócio confirmada:** registros de auditoria não podem ser alterados ou excluídos por usuários dentro da aplicação, inclusive administradores.

**Diretrizes técnicas aprovadas:** tabela append-only, proteção no banco contra `UPDATE` e `DELETE` pela identidade usada pela aplicação, encadeamento criptográfico dos registros e backups independentes.

Esses controles melhoram a detecção e a resistência à adulteração, mas não tornam o sistema absolutamente inviolável contra comprometimento de infraestrutura privilegiada. A escolha da plataforma deverá preservar essas diretrizes ou registrar explicitamente suas limitações.

## 7. Pendências
- Matriz detalhada de permissões por ação e entidade.
- Quem pode alterar associações de usuários aos projetos.
- Permissões adicionais individualizadas: granularidade e precedência.
- Escopo de consulta do auditor no futuro.
- Política de retenção e acesso aos registros de auditoria.
- Recuperação de senha, verificação de identidade e demais fluxos de recuperação de acesso, necessários antes da saída do beta.
- Regra de visualização de tarefas por fiscal e colaborador fora de seus contratos ou acordos.
- Identificação e campos do tema, bem como a possibilidade de uma tarefa acumular tema e tag de fiscalização.
- Obrigatoriedade, unicidade e formato de SARAM, login, e-mail e ramal.
