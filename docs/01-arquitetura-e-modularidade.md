# 01 — Arquitetura e modularidade

## 1. Estado
**Confirmado:** princípios de modularidade, extensibilidade, separação conceitual das entidades e arquitetura de monólito modular.
**Confirmado para a alfa e apresentação à COPAC:** hospedagem e API em Cloudflare Worker com Static Assets, com Cloudflare D1 como banco persistente.
**Confirmado como caminho institucional futuro:** hospedagem em servidor local ligado à intranet da FAB, API em FastAPI e banco SQL relacional estável e confiável.
**Confirmado para a implementação inicial:** frontend em React, TypeScript e Vite; API em Cloudflare Worker com Static Assets; banco Cloudflare D1.
**Pendente de validação:** stack concreta do frontend, banco SQL institucional, modelo físico de dados, ambientes e detalhes de implantação.

## 2. Princípios confirmados
- A aplicação será web.
- Deve possuir banco de dados persistente.
- Deve possuir autenticação por login e senha.
- Os módulos devem ser adicionáveis sem reestruturar o núcleo.
- Serviços transversais, como autenticação, autorização, auditoria e notificações, devem ser compartilhados.
- Entidades de domínio distintas não devem ser fundidas apenas para simplificar a implementação.
- A solução deve permitir evolução futura, sem implementar antecipadamente funcionalidades ainda não aprovadas.
- O frontend acessa apenas uma API HTTP versionada; não acessa o banco diretamente.
- As regras de domínio devem permanecer separadas das integrações específicas da Cloudflare.
- A persistência deve ser isolada por uma camada de acesso a dados, com D1 como adaptador inicial.
- A futura API em FastAPI deverá preservar os contratos de API e o modelo de dados aprovados, ainda que o código do backend precise ser reimplementado.

## 3. Módulos funcionais conceituais
A lista abaixo é uma divisão funcional inicial, não uma decisão sobre microsserviços, serviços independentes ou implantação separada:
1. Identidade, usuários, perfis e permissões.
2. Projetos.
3. Contratos de despesa, contratos de receita e acordos de offset.
4. WPs e etapas.
5. Tarefas, Kanban e recorrências.
6. Documentos e portarias.
7. Controle financeiro.
8. PAAI e registros administrativos.
9. Comissão e eventos.
10. Dashboard, notificações e calendário.
11. Importação e exportação.
12. Auditoria.

## 4. Serviços transversais
- Autenticação.
- Autorização.
- Auditoria.
- Notificações internas.
- Configurações gerais.
- Importação/exportação.
- Registro de histórico.

## 5. Decisões técnicas ainda não tomadas
- Convenções de organização do frontend e da API.
- Banco SQL relacional institucional que será adotado no futuro.
- Autenticação local ou integração futura com provedor institucional.
- Estratégia de backup e recuperação.
- Estratégia de testes e CI/CD.
- Gestão de segredos e configuração por ambiente.
- Estratégia de migração de banco.
- Requisitos de disponibilidade, desempenho e volume.

## 6. Limite de portabilidade
Portabilidade não significa reutilização automática do código de servidor entre Cloudflare e FastAPI. Ela será preservada por contratos HTTP estáveis, regras de negócio documentadas, modelo de dados migrável e ausência de acesso direto do frontend ao D1.
