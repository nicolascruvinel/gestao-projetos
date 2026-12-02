# Changelog

Todas as alterações relevantes na documentação e, futuramente, no produto devem ser registradas aqui.

## Em desenvolvimento
- Registradas regras aprovadas para usuários locais, permissões operacionais de tarefas, referências documentais e importação XLSX.
- Aprovadas diretrizes técnicas de integridade da auditoria e a separação entre situação e resultado do PAAI.
- Mantida em discussão a adoção de livro de movimentações no módulo financeiro.
- Diferenciadas a versão alfa e o MVP: a importação XLSX pertence ao MVP, não à alfa.
- Aprovadas regras de encerramento e reabertura de projetos, relação WP-etapa, semana, fuso, Kanban e subtarefas.
- Aprovada a arquitetura inicial Cloudflare/D1, com caminho futuro para FastAPI e banco SQL relacional na intranet da FAB.
- Definidos objetivo e módulos da alfa, credencial local inicial, permissões operacionais, códigos de projeto/tarefa, encerramento por solicitação e autorização, e indicadores iniciais de gargalo.
- Confirmados stack inicial, perfil temporário Master, criação de projeto sem gerente, regras de fiscalização vinculada a contrato/acordo e início da implementação por login, usuários e projetos.
- Aprovada segregação de funções: quem solicita o encerramento não pode autorizar a própria solicitação.
- Definidos campos de usuário, perfil Master inicial, identificador manual de projeto, múltiplos fiscais por contrato e tarefas temáticas para gerente temático.
- Adicionado guia de deploy de testes com integração GitHub, Cloudflare Pages e D1, sem armazenamento de segredos no repositório.
- Removida a conta Master da migração versionada; o primeiro Master passa a ser criado uma única vez por secrets de ambiente.
- Interface de API passa a tratar respostas de infraestrutura não JSON sem expor erro de parse ao usuário.
- Migrada a arquitetura de deploy da alfa de Pages Functions para Cloudflare Worker com Static Assets, preservando API, D1 e os contratos HTTP.
- Ajustada a derivação PBKDF2 para o limite de 100.000 iterações suportado pelo runtime Cloudflare Workers.
- Registrada a implementacao da fundacao da V0 no Worker, mantendo os itens pendentes de teste e aprovacao pelo usuario.
- Primeiro acesso passa a exigir confirmacao da nova senha antes de concluir a troca obrigatoria.
- Definidos descricao opcional de projeto e campos iniciais de contratos/acordos: numero, data de assinatura, fiscais, tipo, valor, moeda, objeto e observacoes.
- Redefinidos os perfis globais para Administrador, Auditor e Padrao; funcoes operacionais passam a ser concedidas por associacao ao projeto, tema ou contrato.

## 0.1.0 — 2026-11-30
- Preparada a primeira consolidação documental para transferência ao Codex.
- Organizados os requisitos conhecidos por domínio.
- Separadas decisões confirmadas, recomendações e pendências.
- Registrado que o sistema ainda não possui implementação.
