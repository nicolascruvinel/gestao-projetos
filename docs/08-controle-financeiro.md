# 08 — Controle financeiro

## 1. Escopo conhecido
O projeto deverá contemplar:
- orçamento;
- controle por etapas;
- CFF (estrutura e significado operacional ainda precisam ser detalhados);
- empenhos;
- saldos de ordens bancárias;
- invoices;
- reforços;
- anulações;
- restos a pagar.

A planilha financeira atualmente utilizada pelo usuário será fornecida e analisada posteriormente. Não fechar o modelo de dados nem as regras financeiras antes dessa análise.

## 2. Empenhos e documentos
- Empenho é registrado por Nota de Empenho (NE).
- Anulação total por RO.
- Toda operação de reforço ou anulação exige empenho associado e documento de referência (RO ou outro).
- Cadastro de RO deve identificar obrigatoriamente a NE cujo saldo está sendo anulado.
- Um empenho pode atender mais de uma etapa ou ser específico/restrito a uma etapa; no cadastro, o usuário deverá indicar se é específico ou não.

## 3. Orçamento e etapas
- Projeto terá orçamento.
- Projeto terá etapas e valor de cada etapa.
- Relação detalhada entre orçamento, CFF, WP e etapa está pendente.

## 4. Invoices e ordens bancárias
O sistema deverá contemplar invoices, ordens bancárias e seus saldos.

**Pendente de validação:**
- relação invoice–NE;
- relação invoice–ordem bancária;
- pagamentos parciais;
- moeda estrangeira;
- taxa e data de câmbio;
- saldos empenhado, liquidado, pago e disponível;
- reforços, anulações e estornos;
- regras de conciliação.

## 5. Restos a pagar
Foi discutida a regra operacional de que um empenho de 2022 poderia ser utilizado em 2025, mas em 2026 deveria ser cancelado ou recolhido, com controle por exercício e prazo de três anos.

**Atenção:** essa regra ainda precisa ser confrontada com a legislação e as normas vigentes antes de qualquer uso institucional. Não codificar a regra como definitiva com base apenas nesta anotação.

## 6. Recomendação técnica em discussão
Foi sugerido um livro de movimentações financeiras, com registros individuais para empenho, reforço, anulação, liquidação, pagamento, restos a pagar, cancelamento e recolhimento, calculando saldos a partir das movimentações em vez de manter apenas um saldo mutável.

Essa é uma recomendação de modelagem, não uma decisão aprovada.

## 7. Condição para implementação
Não implementar o módulo financeiro até:
1. receber e analisar a planilha real;
2. mapear campos, fórmulas e relações;
3. identificar regras e exceções;
4. validar terminologia e normas aplicáveis;
5. aprovar o modelo conceitual e os cálculos.
