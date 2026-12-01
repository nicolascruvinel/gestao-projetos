# 07 — Documentos, portarias, comissão e eventos

## 1. Documentos: princípio
**Confirmado:** o sistema não armazenará arquivos, anexos digitais ou uploads. Serão cadastrados apenas metadados documentais.

## 2. Documento principal
Campos obrigatórios:
- data do documento;
- número, identificador ou referência;
- assunto.

Cada registro documental:
- é associado a um projeto;
- aparece somente na lista documental daquele projeto;
- pode ser relacionado a tarefas;
- é ordenado na lista do projeto pela data do documento principal.

Se o mesmo documento precisar constar em mais de um projeto, deve ser cadastrado novamente no outro projeto, como registro separado. Não utilizar, como regra inicial, repositório global compartilhado com tags.

## 3. Anexos
- Anexos são opcionais.
- Cada anexo também possui data, número/referência e assunto.
- Anexos aparecem na mesma linha/estrutura visual do documento principal.
- A data do anexo não altera a ordenação da lista principal.

Anexo, neste contexto, é exclusivamente uma referência documental com metadados. Não representa upload, armazenamento ou visualização de arquivo binário.

**Pendente:** cardinalidade máxima de anexos e se um documento pode se relacionar a múltiplas tarefas dentro do mesmo projeto.

## 4. Portarias
Cadastro específico com:
- número da portaria;
- número do boletim/BCA de publicação;
- data da portaria;
- data do boletim.

**Pendente:** se portaria também deve conter assunto, autoridade expedidora, vigência, projeto associado e relação com integrantes/comissão.

## 5. Classificação e pesquisa
**Pendente:** classificação documental, filtros e pesquisa avançada.

## 6. Comissão
Campos conhecidos:
- nome;
- SARAM;
- contato;
- OM;
- ODGSA.

**Pendente:** obrigatoriedade do contato, regras de identificação e possibilidade de associar integrantes a atividades e eventos.

## 7. Eventos
Funcionalidade prevista para etapa posterior. Campos conceituais:
- título;
- data;
- horário;
- local;
- participantes recomendados/indicados.

**Pendente:** participantes confirmados, responsável pelo evento, recorrência, edição, cancelamento, notificações e integração com calendário.
