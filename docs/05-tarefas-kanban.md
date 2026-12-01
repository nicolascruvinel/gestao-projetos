# 05 — Tarefas, subtarefas e Kanban

## 1. Tipos e organização
**Confirmado:**
- Tarefas manuais e recorrentes.
- Backlog e quadro Kanban.
- Tarefas sempre pertencem a um projeto.
- Associação a contrato ou acordo é opcional.
- Subtarefas são permitidas.
- Subtarefas não possuem quadro Kanban ou backlog próprios; são apresentadas dentro da tarefa pai.
- Tarefas temáticas são vinculadas ao tema de um gerente temático associado ao projeto.
- Tarefas de fiscalização são vinculadas a um contrato ou acordo e recebem tag controlada de fiscalização; tarefas gerais de projeto não recebem essa tag.
- Campos adicionais poderão ser utilizados para controle de documentos relacionados.

## 2. Status
Os quatro status definidos são:
1. Não iniciado.
2. Em andamento.
3. Concluído.
4. Cancelado.

Tarefas concluídas ou canceladas não são excluídas.

## 3. Visibilidade operacional do Kanban
Na virada de segunda-feira às 00h00, fuso GMT-3, tarefas concluídas e canceladas deixam de aparecer, por padrão, das visualizações operacionais de Kanban e backlog. Permanecem armazenadas e consultáveis no histórico.

Uma semana começa na segunda-feira às 00h00 e termina no domingo às 23h59. O botão para exibir tarefas concluídas e canceladas inicia desligado e retorna ao estado desligado ao sair da página.

Subtarefas seguem a visibilidade da tarefa pai e não aparecem como itens independentes nessas visualizações.

## 4. Campos
**Confirmado:**
- Título obrigatório.
- Descrição opcional.
- Data de criação automática.
- Data de término real.
- Prioridade: Baixa, Normal, Alta ou Crítica.
- Prazo obrigatório nas tarefas recorrentes.
- Prazo opcional nas tarefas manuais.
- Contador de dias desde a criação aplica-se às tarefas manuais, não às recorrentes.

**Em discussão:** prioridade padrão `Normal` (ainda não aprovada).

## 5. Atribuição
- Tarefa manual é inicialmente atribuída ao usuário criador.
- Tarefa recorrente recebe atribuição conforme função/responsável funcional definida no modelo.
- A atribuição pode ser alterada manualmente.
- Se a função tiver vários ocupantes, todos podem ser responsáveis.
- Se não houver ocupante aplicável, encaminhar ao gerente com alerta para designar responsável.
- Ocorrências antigas preservam o responsável histórico.

## 6. Conclusão e cancelamento
- Usuários podem concluir ou cancelar apenas as tarefas que suas associações e perfis efetivos autorizarem.
- Gerente e gerente adjunto podem concluir ou cancelar tarefas de todo o projeto associado; fiscal e colaborador ficam limitados às tarefas de fiscalização de seus contratos ou acordos associados.
- Administradores e auditores não recebem essa permissão operacional apenas por seus perfis globais.
- Master pode concluir ou cancelar tarefas durante os testes iniciais.
- Justificativa obrigatória em ambos os casos.
- A ação e sua justificativa devem ser auditadas.

## 7. Transição de Em andamento para Não iniciado
**Confirmado:** uma tarefa que já passou para `Em andamento` não pode voltar diretamente para `Não iniciado`. É necessária solicitação com justificativa e decisão do gerente do projeto. A decisão deve ser auditada.

**Pendente:** motivos aceitos, prazo de análise, substituição em ausência e possibilidade de revogação da decisão.

## 8. Tarefas sem prazo e alertas
- Tarefas sem prazo que permaneçam em `Não iniciado` ou `Em andamento` por 30 dias geram alerta visual.
- O período será configurável nas configurações gerais.
- Inicialmente, somente administrador poderá alterar o período.
- Intervalo dos alertas de acompanhamento externo também será configurável pelo administrador.

## 9. Acompanhamento de resposta externa
Quando a execução da tarefa depender de resposta externa:
- o usuário pode concluir sua tarefa de execução;
- pode criar tarefa separada para acompanhar/aguardar a resposta;
- se houver demora, o sistema apresenta alertas visuais recorrentes para cobrar a resposta.

## 10. Dependências e tempo trabalhado
- Não implementar dependências rígidas entre tarefas que bloqueiem automaticamente execução ou conclusão.
- Relações futuras de referência/dependência podem ser consideradas, mas não devem impor bloqueios nesta fase.
- Registro de tempo trabalhado é opcional e não prioritário na primeira versão.
- Preparar a especificação para permitir, futuramente, registrar usuário, data e duração.
- Quando o recurso futuro de tempo trabalhado for implementado, vários usuários poderão registrar tempo na mesma tarefa sem sobrescrever registros já existentes.

## 11. Exclusão e histórico
Tarefas não devem ser excluídas; concluídas e canceladas permanecem no histórico. Alterações e justificativas devem ser auditadas.

## 12. Pendências
- Campos completos e regras de edição.
- Regras de subtarefas e sua relação com tarefas pai.
- Identificação e comportamento das tarefas temáticas, inclusive coexistência com tag de fiscalização.
- Permissões por ação.
- Regras de prazo, atraso e calendário útil.
- Regras de aprovação para retorno de status.
- Busca, filtros, ordenação e visualizações do Kanban.
