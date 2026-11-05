export const BASES = ['Bacabal', 'Santa Inês', 'Itapecuru Mirim', 'Pedreiras', 'Presidente Dutra', 'Barra do Corda'] as const

const chave = (valor: string) =>
  valor.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim().toLowerCase()

/** Devolve o nome oficial da base (ex.: "PRESIDENTE DUTRA " -> "Presidente Dutra"); valores desconhecidos só são aparados. */
export function normalizarBase(valor: string | null | undefined): string {
  const limpo = (valor ?? '').trim()
  if (!limpo) return ''
  return BASES.find((base) => chave(base) === chave(limpo)) ?? limpo
}

export function mesmaBase(a: string | null | undefined, b: string | null | undefined): boolean {
  return chave(a ?? '') !== '' && chave(a ?? '') === chave(b ?? '')
}
