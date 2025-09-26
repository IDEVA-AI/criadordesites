/**
 * Formata número com pontos a cada 3 dígitos (formato brasileiro)
 * Exemplo: 1234567 -> "1.234.567"
 */
export function formatNumber(value: number): string {
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/**
 * Formata porcentagem com uma casa decimal
 * Exemplo: 15.678 -> "15.7%"
 */
export function formatPercentage(value: number): string {
  return `${value.toFixed(1)}%`;
}