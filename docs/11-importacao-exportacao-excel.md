# 11 — Importação e exportação Excel

## 1. Importação
**Confirmado:** importação de Excel é requisito obrigatório do MVP, pois já existem projetos em andamento com dados em planilhas. Não faz parte da versão alfa.

Os únicos arquivos enviados à aplicação nas primeiras versões serão planilhas `XLSX` destinadas à importação. Elas serão dados de entrada do processo e não um recurso de armazenamento documental do sistema. O formato e os modelos de planilha serão definidos após os testes da versão alfa e antes da implementação do MVP.

## 2. Fluxo confirmado
1. Selecionar o arquivo e o tipo de dados.
2. Mapear colunas da planilha para campos do sistema.
3. Validar estrutura, tipos, campos obrigatórios e referências.
4. Apresentar pré-visualização.
5. Exibir inconsistências e permitir correção antes da confirmação.
6. Confirmar importação.
7. Registrar auditoria da operação e dos registros criados/alterados.

O comportamento para duplicidades, atualização de registros existentes e rollback ainda precisa ser definido.

## 3. Exportação
**Confirmado como necessidade de evolução próxima:** exportar dados para Excel.

Requisitos a detalhar:
- seleção do projeto;
- seleção do tipo de informação;
- filtros;
- preservação de datas, valores e identificadores;
- exportação de relações e dados históricos;
- regras de permissão e auditoria.

## 4. Integração com BI
**Confirmado:** não haverá integração direta com BI institucional. O usuário poderá exportar planilhas e utilizá-las em outras ferramentas.
