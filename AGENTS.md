# AGENTS.md — Sistema de Gestão de Projetos

## 1. Papel deste arquivo
Estas instruções orientam o trabalho de agentes de desenvolvimento neste repositório. A documentação em `docs/` é a referência funcional do produto. Ela não deve ser interpretada como autorização para implementar requisitos ainda pendentes.

## 2. Objetivo do produto
Desenvolver uma aplicação web modular de gestão de projetos, inicialmente para uso pessoal, com possibilidade futura de avaliação para eventual adoção institucional na COPAC. O sistema contempla projetos, contratos, acordos de offset, WPs, etapas, tarefas, documentos, controle financeiro, PAAI, usuários, permissões, auditoria e informações gerenciais.

## 3. Regras obrigatórias de trabalho
- Leia `README.md`, este arquivo e os documentos pertinentes de `docs/` antes de propor ou executar alterações.
- Não invente regras de negócio nem transforme exemplos em requisitos.
- Não trate recomendações técnicas como decisões aprovadas.
- Não implemente requisitos classificados como `Pendente de validação` ou `Em discussão` sem autorização explícita.
- Quando houver lacunas, apresente as perguntas necessárias e aguarde decisão.
- Preserve o histórico e a rastreabilidade; não exclua registros históricos.
- Antes de alterar arquitetura, modelo de dados, contratos entre módulos ou requisitos confirmados, explique o impacto e solicite aprovação.
- Mantenha módulos desacoplados e evite dependências circulares.
- Não adicione bibliotecas, serviços externos, infraestrutura ou integrações sem justificar e obter aprovação.
- Não crie funcionalidades fora do escopo documentado.

## 4. Estados dos requisitos
Use exatamente estes estados:
- **Confirmado** — regra de negócio aprovada pelo usuário.
- **Em discussão** — alternativa ou recomendação ainda em avaliação.
- **Pendente de validação** — falta informação ou decisão do usuário.
- **Implementado** — existe implementação correspondente.
- **Testado e aprovado** — implementação foi verificada e aceita.

Não use `Implementado` ou `Testado e aprovado` enquanto o produto ainda não tiver implementação e validação correspondentes.

## 5. Situação inicial do repositório
No momento da transferência, o sistema ainda não foi implementado. O repositório deve conter apenas documentação de produto e arquivos de orientação/controle de versão. Não presuma stack, framework, linguagem, arquitetura de implantação, banco de dados específico ou estrutura de código.

## 6. Primeira atividade autorizada
A primeira atividade é exclusivamente documental:
1. Ler toda a documentação.
2. Identificar contradições, ambiguidades e dependências entre decisões.
3. Produzir diagnóstico e lista priorizada de decisões pendentes.
4. Sugerir arquitetura técnica e modelo conceitual de dados, distinguindo claramente propostas de decisões.
5. Não criar código, não instalar dependências e não modificar requisitos sem autorização.

## 7. Princípios de domínio já confirmados
- Projeto é a entidade principal.
- Contratos de despesa, contratos de receita e acordos de offset são entidades subordinadas ao projeto.
- Projeto pode existir sem contrato ou acordo.
- Toda tarefa pertence a um projeto; associação a contrato/acordo é opcional.
- PAAI é entidade própria associada ao projeto.
- Auditoria é transversal e obrigatória.
- Não haverá upload ou armazenamento de arquivos na primeira versão; documentos serão cadastrados por metadados.
- Importação de Excel é requisito da primeira versão.
- Exportação para Excel é necessária em evolução próxima.
- Não haverá integração direta com BI institucional.
- Notificações inicialmente serão visuais dentro da interface, sem push.
- Projetos serão isolados entre si na primeira versão; relações entre projetos podem ser consideradas futuramente, mas não devem ser implementadas agora.

## 8. Cuidado com segurança e integridade
A documentação exige auditoria não editável pela aplicação. Não prometa inviolabilidade absoluta. Qualquer proposta de proteção contra adulteração por agentes com privilégios de infraestrutura deve explicitar limites, controles e ameaças consideradas.

## 9. Critérios de conclusão de uma tarefa de desenvolvimento
Antes de considerar uma entrega concluída:
- requisitos atendidos e rastreáveis;
- testes pertinentes executados;
- migrações de banco revisadas, quando aplicável;
- autorização e permissões verificadas;
- auditoria verificada, quando aplicável;
- documentação atualizada;
- nenhuma pendência escondida ou requisito presumido.
