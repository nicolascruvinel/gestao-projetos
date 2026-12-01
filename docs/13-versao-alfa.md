# 13 - Versao alfa

## 1. Objetivo

A versao alfa sera usada para testar o programa antes da definicao final do formato de importacao Excel e antes do MVP.

## 2. Decisoes confirmadas

- A alfa nao tera importacao de planilhas XLSX.
- A importacao de Excel pertence ao MVP, apos os testes da alfa.
- Nenhum arquivo documental sera armazenado na alfa.
- A alfa utiliza a arquitetura inicial aprovada: monolito modular em Cloudflare Worker com Static Assets, com D1 como banco persistente.
- O objetivo da alfa é testar o gerenciamento de projetos, centralizando controles de execução para revelar gargalos e próximas etapas com agilidade.
- A alfa inclui login local, gestão de usuários e associações, projetos, tarefas manuais, subtarefas, Kanban, backlog, encerramento/reabertura e auditoria dos módulos incluídos.
- A aprovação para avanço ao MVP será realizada pelo usuário a partir dos testes executados durante a alfa.
- A implementação começa pelos módulos individuais: login, cadastro de usuários e cadastro de projetos.
- O projeto pode ser criado sem gerente; tarefas gerais só podem ser criadas depois que um gerente for associado.
- O perfil temporário Master permitirá validar o fluxo básico antes dos testes com múltiplos usuários e associações.
- A conta local inicial usa login `admin`, senha inicial `admin` e perfil Master, com troca obrigatória de senha no primeiro acesso.

## 3. Escopo pendente

Ainda precisam ser definidos antes da implementacao:

- Quais modulos entram na alfa.
- Quais fluxos devem ser demonstrados e testados.
- Quais campos minimos serao necessarios para cadastrar um projeto.
- Se contratos, WPs, etapas, tarefas, documentos ou PAAI participam da alfa.
- Quais perfis e permissoes serao exercitados.
- Criterios de aceite, dados de teste e duracao da avaliacao.

## 4. Condicao de saida

Os resultados da alfa devem orientar a definicao do MVP e, entao, o formato das planilhas XLSX para importacao.
