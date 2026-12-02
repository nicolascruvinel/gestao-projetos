# 12 — Pendências, decisões e plano de especificação

## 1. Como usar este documento
Este arquivo concentra decisões que ainda precisam ser tomadas. Atualizar quando o usuário aprovar uma regra. Não converter recomendações em decisões sem confirmação.

## 2. Decisões confirmadas relevantes
- Aplicação web.
- Uso inicial pessoal, com possibilidade futura de avaliação institucional.
- Arquitetura conceitualmente modular e extensível.
- Banco de dados persistente, login e senha.
- Perfis iniciais: administrador, auditor, gerente, gerente adjunto, gerente temático, fiscal e colaborador.
- Projeto é entidade principal.
- Contratos de despesa, contratos de receita e acordos de offset são subordinados ao projeto.
- Projeto pode existir sem contrato/acordo.
- Tarefa sempre pertence a projeto; vínculo a contrato/acordo é opcional.
- PAAI é entidade própria associada ao projeto.
- Auditoria transversal para alterações e ações relevantes.
- Não haverá upload/armazenamento de arquivos; documentos serão metadados.
- Importação Excel no MVP, após validação da versão alfa.
- Exportação Excel em evolução próxima.
- Sem integração direta com BI.
- Notificações visuais, sem push, inicialmente.
- Projetos isolados entre si na primeira versão.
- Quatro status de tarefa: Não iniciado, Em andamento, Concluído, Cancelado.
- Conclusão/cancelamento exigem justificativa.
- Retorno de Em andamento para Não iniciado exige solicitação com justificativa e decisão do gerente do projeto.
- Tarefas não são excluídas.
- Recorrências geram ocorrências independentes com histórico preservado.
- Administrador cadastra usuários locais e concede perfis e permissões.
- Usuários podem concluir ou cancelar somente tarefas que suas associações e perfis efetivos autorizarem; administrador e auditor não recebem essa permissão operacional apenas pelo perfil global.
- Referências documentais chamadas de anexos são metadados, nunca arquivos armazenados.
- Somente planilhas XLSX serão enviadas à aplicação nas primeiras versões, exclusivamente para importação.
- Situação processual e resultado do PAAI são informações separadas.
- O futuro registro de tempo permitirá múltiplos lançamentos por tarefa sem sobrescrever registros existentes.
- A auditoria seguirá diretrizes de append-only, bloqueio de alteração/exclusão pela identidade de aplicação, encadeamento criptográfico e backups independentes.
- Arquitetura de monólito modular, com frontend consumindo API HTTP versionada e sem acesso direto ao banco.
- Alfa e apresentação à COPAC no ambiente Cloudflare, com Cloudflare D1 como banco persistente.
- Futuro caminho institucional em servidor local da intranet da FAB, com FastAPI e banco SQL relacional estável e confiável.
- Relação WP-etapa muitos-para-muitos.
- Projeto encerrado permanece visível, bloqueia alterações e novas ocorrências recorrentes, e só pode voltar a ser alterado após reabertura auditada.
- Semana de segunda-feira 00h00 até domingo 23h59, em GMT-3; datas e horas são armazenadas em UTC e apresentadas em GMT-3.
- Kanban e backlog ocultam concluídas e canceladas por padrão na virada da semana; o toggle é temporário e inicia desligado.
- Subtarefas aparecem dentro da tarefa pai e não possuem Kanban ou backlog próprios.
- Gerente e gerente adjunto atuam em todas as tarefas do projeto; fiscal e colaborador atuam somente em tarefas de fiscalização dos contratos ou acordos a que estiverem associados.
- As permissões efetivas acumulam as associações válidas do usuário; administrador e auditor só atuam operacionalmente quando também receberem associação pertinente ao projeto.
- Gerente decide solicitações de retorno de tarefa de Em andamento para Não iniciado.
- Gerente solicita encerramento de projeto e auditor autoriza; encerramento e reabertura são auditados.
- O solicitante de encerramento não pode autorizar a própria solicitação, mesmo quando acumular os perfis envolvidos.
- Projeto tem nome e identificador único; tarefas usam o padrão IDENTIFICADOR-xxx, sem zeros à esquerda.
- Administrador cria o projeto-base e pode associar o gerente inicial; edição operacional posterior é de gerente e gerente adjunto associados.
- A alfa testa a gestão de projetos com visão de gargalos e próximas etapas, e avança ao MVP após os testes realizados pelo usuário.
- A implementação inicial usa React, TypeScript e Vite no frontend, Cloudflare Worker com Static Assets na API e Cloudflare D1 no banco.
- Projeto pode nascer sem gerente, mas tarefas gerais exigem gerente associado.
- Fiscal e colaborador visualizam todo o projeto, mas alteram apenas tarefas de fiscalização de seus contratos ou acordos associados, identificadas por tag.
- Master é perfil temporário com todas as permissões para teste de fluxo básico; será encerrado antes dos testes de múltiplos atores.
- Usuário possui nome completo, SARAM, nome de guerra, login, senha, situação, e-mail e ramal; e-mail não será usado para notificações inicialmente.
- Identificador do projeto é preenchido manualmente e validado como único.
- Contrato exige ao menos um fiscal, pode ter vários fiscais e não permite que o gerente do mesmo projeto seja selecionado como fiscal; gerente adjunto pode acumular essa função.
- Descrição de projeto é opcional.
- Contratos e acordos são cadastrados diretamente no projeto; não haverá registros disponíveis sem projeto na alfa.
- Número de contrato/acordo é preenchido manualmente, único por categoria documental; acordo de offset pode ter o mesmo número de um contrato.
- O cadastro inicial de contrato/acordo contém número, data de assinatura, fiscais, tipo, valor, moeda, objeto e observações. As moedas iniciais são BRL, USD, EUR, SEK e GBP.
- Gerente temático visualiza o projeto e edita tarefas de seu tema, que poderão ser criadas ao associar o gerente temático.
- Perfis globais de usuários são Administrador, Auditor e Padrão; as funções operacionais existem por associação ao projeto, tema ou contrato.
- Tema de gerente temático é único no projeto e admite suplente opcional.

## 3. Decisões técnicas em aberto
- Stack do frontend.
- Implementação detalhada do backend no ambiente Cloudflare.
- Banco SQL relacional institucional.
- Ambientes e detalhes de implantação.
- Estratégia de autenticação.
- Estratégia de backup, recuperação e monitoramento.
- Estratégia de testes e integração contínua.
- Modelo físico do banco e migrações.
- Estratégia de segurança e gestão de segredos.

## 4. Pendências funcionais por prioridade

### Prioridade A — necessárias para fechar a fundação
1. Identificação do projeto: código, nome e campos obrigatórios.
2. Campos e regras do cadastro de projeto.
3. Regras complementares dos contratos de despesa, receita e acordos de offset.
4. Estrutura dos WPs.
5. Campos e regras dos WPs e etapas.
7. Matriz detalhada de permissões.
8. Fluxo de criação e alteração do projeto.
9. Definição do escopo mínimo da versão alfa e do MVP.

### Prioridade B — necessárias antes dos módulos correspondentes
1. Tarefas: campos, filtros, subtarefas, permissões detalhadas, regras de prazo e coexistência de tags temática/fiscalização.
2. Aprovação de retorno de status: aprovadores, motivos, prazos e substituição.
3. Recorrências: feriados, dias inexistentes, atraso, alteração e encerramento de modelo.
4. Documentos: classificação, anexos, associações com tarefas e busca.
5. Comissão: obrigatoriedade de contato e associação a atividades/eventos.
6. PAAI: campos, estados, transições e arquivamento.
7. Dashboard: definições exatas dos indicadores.
8. Importação Excel: formatos XLSX, duplicidades, atualização e tratamento de erros.
9. Eventos e calendário.

### Prioridade C — módulo financeiro
1. Receber e analisar planilha financeira real.
2. Especificar CFF.
3. Mapear NE, RO, invoices, ordens bancárias e saldos.
4. Definir pagamentos parciais e relações entre documentos.
5. Definir moedas e câmbio.
6. Validar regras de restos a pagar com normas vigentes.
7. Aprovar modelo de movimentações e cálculos.

## 4.1 Decisão mantida em discussão

- Livro de movimentações financeiras: proposta de registrar cada evento financeiro como lançamento histórico e calcular saldos a partir desses lançamentos. A decisão depende da análise da planilha financeira real.

## 5. Sequência de trabalho recomendada
1. Definir o escopo e os critérios de aceite da versão alfa.
2. Validar cadastro de projeto.
3. Validar contratos e acordos.
4. Validar WPs e etapas.
5. Definir matriz de permissões.
6. Definir o MVP e os detalhes técnicos remanescentes.
7. Aprovar modelo conceitual de dados.
8. Só então iniciar implementação da fundação.
9. Especificar e implementar módulos gradualmente.

## 6. Registro de decisões
Ao aprovar uma decisão, registrar:
- identificador (DEC-001, DEC-002...);
- data;
- contexto;
- decisão;
- alternativas consideradas;
- impacto nos módulos;
- estado.

Ainda não foram atribuídos identificadores formais às decisões anteriores. Criá-los somente ao iniciar o registro controlado, evitando atribuir datas ou aprovações que não estejam documentadas.
