# 04 — WPs e etapas

## 1. Regras conhecidas
- Etapas estão vinculadas a WPs.
- Inicialmente não haverá subetapas.
- A arquitetura não deve impedir que subetapas sejam consideradas futuramente.

## 2. Relação WP–etapa
**Confirmado:** a relação inicial é muitos-para-muitos: uma etapa pode estar associada a vários WPs e um WP pode conter várias etapas.

Futuras regras de negócio poderão restringir essa relação em determinados contextos, sem alterar o histórico existente.

## 3. Informações ainda necessárias
- Como cadastrar e identificar WPs.
- Se os WPs têm código, nome, descrição, responsável e datas.
- Se WPs pertencem diretamente ao projeto.
- Campos obrigatórios de uma etapa.
- Se etapas têm orçamento próprio, datas planejadas e realizadas, status e responsável.
- Se etapas podem ser reordenadas.
- Regras de encerramento e alteração.
- Como WPs e etapas se relacionam ao orçamento e ao CFF.

## 4. Orientação
Não implementar cadastro definitivo de WPs/etapas nem relações no banco antes de resolver a cardinalidade e os campos fundamentais.
