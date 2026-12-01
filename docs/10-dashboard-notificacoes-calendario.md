# 10 — Dashboard, notificações e calendário

## 1. Dashboard do projeto
Cada projeto deverá ter dashboard com contagens:
- tarefas não iniciadas;
- tarefas em andamento;
- tarefas concluídas na semana;
- tarefas canceladas na semana;
- tarefas em atraso;
- tarefas com prazo menor ou igual a sete dias.

Os números apresentados em conversas anteriores eram ilustrativos, não dados reais.

Para a versão alfa, a visão inicial do projeto incluirá também contagens de tarefas sem responsável e de tarefas sem prazo há mais de 30 dias. Indicadores adicionais serão definidos futuramente.

## 2. Pendências dos indicadores
Definir:
- inclusão ou não de subtarefas;
- tratamento de tarefas recorrentes;
- critério de atraso;
- se tarefas concluídas/canceladas na semana contam pela data de mudança de status ou outra data;
- escopo dos filtros e permissões.

Para regras temporais do sistema, dados de data e hora serão armazenados em UTC e apresentados em GMT-3. A semana começa na segunda-feira às 00h00 e termina no domingo às 23h59.

## 3. Notificações
**Confirmado:** notificações inicialmente somente visuais dentro da interface. Não haverá push na primeira versão.

Alertas já previstos:
- tarefa sem prazo em Não iniciado ou Em andamento por 30 dias;
- ausência de responsável funcional, encaminhando ao gerente;
- acompanhamento de resposta externa demorada;
- outros alertas derivados das regras de tarefa e recorrência.

Os períodos de alertas serão configuráveis pelo administrador, conforme especificado no módulo de tarefas.

## 4. Calendário
Calendário ficará para etapa posterior e deverá exibir tarefas e eventos.

## 5. Relatórios e indicadores
- Relatórios automáticos serão desenvolvidos posteriormente.
- Indicadores avançados ficam para etapa posterior.
- Não há integração direta com BI da COPAC.
- Exportação Excel poderá alimentar ferramentas externas/BI.
