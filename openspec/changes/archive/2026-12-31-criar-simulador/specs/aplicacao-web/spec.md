# Spec Delta

## REMOVED Requirements

### Requirement: Áreas em construção

**Reason**: o único cenário usava o Simulador, que passa a existir.
**Migration**: substituído por "Aviso de área em construção", com a mesma regra e o exemplo de Análises.

## ADDED Requirements

### Requirement: Aviso de área em construção
Uma área do menu que ainda não foi implementada DEVE (MUST) informar que está em construção e oferecer um link para o início, sem mostrar dados fictícios.

#### Scenario: Análises ainda não implementada
- **WHEN** o visitante abre `/analises` antes de a área existir
- **THEN** a página mostra o título Análises, informa que ela está em construção e oferece o link para o início
