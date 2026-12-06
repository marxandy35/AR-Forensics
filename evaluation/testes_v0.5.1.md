# Relatório de avaliação — ForensicAR v0.5.1

## 1. Identificação

- Projeto: ForensicAR
- Versão: 0.5.1 — Revisão 3
- Data: 06/12/2026
- Responsável: Marcos André Silva Feitosa
- Metodologia: Design Science Research (DSR)
- Tipo de avaliação: Teste funcional em dispositivo móvel

## 2. Problemas identificados

Durante os testes em dispositivos móveis, foram identificados problemas relacionados à responsividade da interface de realidade aumentada:

- Ausência parcial do cabeçalho;
- Botão de saída fora da área visível;
- Dimensionamento inadequado dos painéis;
- Ausência da imagem da câmera;
- Problemas de adaptação à orientação do dispositivo.

## 3. Solução implementada

A interface de realidade aumentada foi reorganizada mediante:

- Separação da interface gráfica e da camada de renderização;
- Utilização de CSS Flexbox;
- Ajuste da transparência do documento;
- Utilização da API Visual Viewport;
- Monitoramento das alterações de dimensão e orientação da tela;
- Implementação de regras CSS específicas para dispositivos móveis.

## 4. Resultados

| ID | Teste | Resultado |
|---|---|---|
| CT01 | Câmera no modo retrato | Aprovado |
| CT02 | Câmera no modo paisagem | Aprovado |
| CT03 | Visibilidade do cabeçalho | Aprovado |
| CT04 | Visibilidade do botão Sair | Aprovado |
| CT05 | Painel inferior no modo retrato | Aprovado |
| CT06 | Painel inferior no modo paisagem | Aprovado |
| CT07 | Redimensionamento automático | Aprovado |
| CT08 | Reconhecimento dos marcadores | Pendente |

## 5. Indicadores

- Total de testes previstos: 8
- Testes aprovados: 7
- Testes reprovados: 0
- Testes pendentes: 1
- Percentual de aprovação geral: 87,5%
- Aprovação dos testes de responsividade executados: 100%

## 6. Conclusão

Os resultados demonstraram que as alterações realizadas solucionaram os problemas de responsividade observados no dispositivo móvel utilizado na avaliação.

A interface apresentou comportamento satisfatório nos modos retrato e paisagem, incluindo o redimensionamento automático durante a mudança de orientação.

Permanece pendente a validação do reconhecimento dos marcadores, a ser realizada mediante testes adicionais com marcadores impressos.

Os resultados obtidos contribuem para a avaliação incremental do artefato, conforme a metodologia Design Science Research.