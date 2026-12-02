const peso = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  maximumFractionDigits: 0,
});
const pesoCentavos = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  minimumFractionDigits: 2,
});

/** $11,900 */
export const mxn = (n: number) => peso.format(n);
/** $11,900.00 */
export const mxnExacto = (n: number) => pesoCentavos.format(n);

/** "1 trabajo" / "2 trabajos": concuerda el sustantivo con la cantidad. */
export function plural(n: number, singular: string, plural: string): string {
  return `${n} ${n === 1 ? singular : plural}`;
}

/** Los proyectos de ejemplo del seed usan ids de un solo dígito repetido (1111…, 2222…). */
export function esProyectoDemo(id: string | undefined): boolean {
  return Boolean(id && /^(\d)\1{7}-\1{4}-\1{4}-\1{4}-\1{12}$/.test(id));
}
