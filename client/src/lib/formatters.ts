/**
 * Formata número com pontos a cada 3 dígitos (formato brasileiro)
 * Para contas admin com créditos infinitos, mostra apenas "999.999"
 * Exemplo: 1234567 -> "1.234.567"
 * Exemplo: 999999999 -> "999.999"
 */
export function formatNumber(value: number): string {
  // Para contas administrativas com créditos infinitos
  if (value === 999999999) {
    return "999.999";
  }
  
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/**
 * Formata porcentagem com uma casa decimal
 * Exemplo: 15.678 -> "15.7%"
 */
export function formatPercentage(value: number): string {
  return `${value.toFixed(1)}%`;
}