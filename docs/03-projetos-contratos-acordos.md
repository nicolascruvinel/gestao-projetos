# 03 — Projetos, contratos e acordos

## 1. Hierarquia conceitual
**Confirmado:**
- Projeto é a entidade principal.
- Subordinados ao projeto: contratos de despesa, contratos de receita e acordos de offset.
- Um projeto pode ter vários contratos de cada tipo e vários acordos de offset.
- Um projeto pode existir sem contrato ou acordo, inclusive em fases preliminares como RFI e RPF.
- Contratos e acordos podem ser cadastrados posteriormente.
- Cada tarefa pertence sempre a um projeto, mas pode ou não estar associada a um contrato ou acordo.

## 2. Escopo do projeto
- O contexto é gestão de projetos de aquisição.
- O administrador cria o projeto-base e pode definir a associação inicial do gerente quando ela já existir.
- Após a criação, a edição operacional do projeto e de seus registros fica restrita ao gerente e ao gerente adjunto associados, conforme as permissões aplicáveis.
- A edição permite trocar o gerente e adicionar ou remover gerentes adjuntos.
- A edição permite inserir gerentes temáticos por tema, com suplente opcional.
- O projeto pode ser criado sem gerente, mas tarefas gerais só podem ser criadas após a associação de um gerente.
- O sistema não deverá controlar inicialmente o ciclo de vida do produto adquirido.
- O projeto terá data de criação e data de término real.
- Projetos serão inicialmente isolados entre si.
- Não implementar relações entre projetos na primeira versão. A arquitetura pode evitar impedir essa evolução futura.

## 3. Identificação
**Confirmado:**
- O projeto terá nome e identificador único.
- O identificador será o prefixo do código amigável de suas tarefas.
- O identificador do projeto é preenchido manualmente e validado para garantir unicidade.
- A descrição do projeto é opcional.

**Pendente de validação:**
- Campos de classificação, descrição, situação e datas planejadas.
- Regras para alteração de dados de identificação.
- Etapas do ciclo de vida do projeto.

## 3.1 Encerramento e reabertura
**Confirmado:** projeto encerrado continua visível para usuários autorizados, mas não pode ser editado até ser reaberto.

- O encerramento registra usuário, data, justificativa e evento de auditoria.
- O gerente solicita o encerramento; o auditor autoriza a solicitação antes que o projeto seja encerrado.
- O usuário que solicitou o encerramento não pode autorizar a própria solicitação, mesmo que acumule os perfis de gerente e auditor.
- Durante o encerramento, alterações no projeto e em seus registros vinculados ficam bloqueadas.
- Consulta, histórico, auditoria e exportação permanecem disponíveis conforme as permissões.
- Modelos de recorrência vinculados ao projeto não geram novas ocorrências enquanto ele estiver encerrado.
- A reabertura exige justificativa e gera auditoria.

## 4. Contratos e acordos
Tipos:
- Contrato de despesa.
- Contrato de receita.
- Acordo de offset.

**Confirmado:** cada tipo é subordinado ao projeto e pode ter múltiplos registros.

No cadastro de contrato, deve ser selecionado ao menos um usuário cadastrado para exercer a função de fiscal. O gerente não pode ser selecionado como fiscal do mesmo contrato; o gerente adjunto pode acumular essa função. Um contrato pode ter vários fiscais.

**Confirmado:** contratos e acordos são cadastrados diretamente no projeto, sem cadastro prévio desvinculado. O número é informado manualmente e é único por categoria: contratos de despesa e receita compartilham a categoria Contrato, enquanto acordo de offset pode ter o mesmo número de um contrato.

Campos iniciais confirmados:
- número;
- data de assinatura;
- um ou mais fiscais;
- tipo: contrato de despesa, contrato de receita ou acordo de offset;
- valor e moeda;
- objeto;
- observações.

As moedas iniciais são BRL, USD, EUR, SEK e GBP. A lista poderá ser ampliada em evolução futura. O valor é preservado e apresentado na moeda registrada.

Contrato ou acordo vinculado ao projeto pode ser editado, incluindo identificação, data, tipo, valor, moeda, objeto, observações e fiscais. A alteração dos fiscais atualiza as associações de fiscalização correspondentes.

**Pendente de validação:** vigência, partes, aditivos, encerramento e regras específicas de cada tipo.

## 5. Modelos de tarefas recorrentes
Contratos de despesa e acordos de offset terão modelos específicos de tarefas recorrentes, cadastrados pelo administrador no próprio contrato/acordo modelo. A especificação detalhada está em `06-tarefas-recorrentes.md`.

## 6. Código amigável de tarefa
**Confirmado:**
- Código amigável único dentro do projeto.
- Sequencial por ordem de criação.
- Compartilhado entre tarefas sem contrato e tarefas associadas a contratos de despesa, contratos de receita e acordos de offset.
- Não reinicia no ano novo.
- Além do código amigável, cada tarefa terá identificador técnico próprio.

O formato do código amigável será `IDENTIFICADOR-xxx`, em que `IDENTIFICADOR` é o identificador do projeto e `xxx` é o número sequencial da tarefa, sem preenchimento com zeros à esquerda.

**Pendente:** regra de prevenção de concorrência para garantir a sequência única quando tarefas forem criadas simultaneamente.

## 7. Pendências prioritárias
- Campos complementares do projeto.
- Cadastro e regras dos três tipos de contrato/acordo.
- Equipe e comissão no projeto.
- Relação do projeto com WPs e etapas.
- Regras de criação e alteração do projeto.
- Regras para projetos preliminares RFI/RPF.
