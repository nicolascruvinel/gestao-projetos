# 06 — Tarefas recorrentes

## 1. Modelo conceitual
**Confirmado:** separar o modelo de recorrência das ocorrências geradas. Cada ocorrência é uma tarefa/registro independente, com identificador e histórico próprios.

Cada ocorrência preserva:
- responsável ou responsáveis;
- data de criação e prazo;
- status;
- histórico de alterações;
- datas de execução;
- tempo gasto, quando esse recurso estiver disponível;
- descrição do trabalho realizado.

## 2. Frequências previstas
- Mensal.
- Trimestral.
- Quadrimestral.
- Semestral.
- Personalizada.

Exemplos discutidos:
- dia 10 de cada mês;
- dia 5 dos meses 1, 5 e 9.

Os exemplos ilustram a capacidade desejada, mas regras completas de calendário ainda precisam ser especificadas.

## 3. Antecedência de geração
A ocorrência será criada X dias antes do prazo de entrega. O valor X será configurado no modelo de recorrência.

## 4. Local dos modelos
- Contratos de despesa terão modelos próprios de tarefas recorrentes.
- Acordos de offset terão modelos próprios.
- O administrador cadastra esses modelos no contrato/acordo correspondente.
- A atribuição é definida funcionalmente no modelo e resolvida conforme os ocupantes da função no projeto.

## 5. Mudança de responsáveis
- Responsável pode mudar entre ocorrências.
- A ocorrência antiga preserva o responsável que efetivamente recebeu/executou aquela ocorrência.
- Novas ocorrências consideram os ocupantes atuais da função.
- Se não houver ocupante, a atribuição deve ir ao gerente com alerta para designação.

## 6. Alterações no modelo
**Confirmado:** mudança no modelo não deve modificar o histórico de ocorrências antigas.

Enquanto o projeto estiver encerrado, modelos vinculados a ele não devem gerar novas ocorrências. A reabertura volta a permitir a geração, respeitadas as regras pendentes de recalculo e atraso.

## 7. Pendências antes da implementação
- Definir comportamento em feriados e fins de semana.
- Definir calendário de meses com dias inexistentes (ex.: dia 31).
- Definir o que ocorre quando o prazo é alterado.
- Definir como lidar com ocorrência atrasada ou não concluída.
- Definir se ocorrências futuras já criadas são recalculadas quando o modelo muda.
- Definir pausa, suspensão, encerramento e reativação de uma recorrência.
- Definir o que ocorre quando contrato/acordo é encerrado.
- Definir se a geração é automática por rotina agendada e como evitar duplicidade.
- Definir permissões para criar/editar modelos.
