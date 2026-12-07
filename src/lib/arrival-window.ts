/** Previsão de chegada para avisar o cliente: "entre HH:MM e HH:MM". */

/** Opções do seletor, em minutos (0 = não mostrar). */
export const ARRIVAL_WINDOWS = [0, 5, 10, 15, 20, 30] as const;
export const DEFAULT_ARRIVAL_WINDOW = 10;

const FIVE_MINUTES = 5 * 60_000;
const nearestFive = (ms: number) => new Date(Math.round(ms / FIVE_MINUTES) * FIVE_MINUTES);

/**
 * Chegada sem os segundos, menos e mais `minutes`, cada ponta no múltiplo de 5
 * minutos mais próximo.
 */
export function arrivalWindow(arriveAt: Date, minutes: number): { from: Date; to: Date } {
  const base = Math.floor(arriveAt.getTime() / 60_000) * 60_000;
  return { from: nearestFive(base - minutes * 60_000), to: nearestFive(base + minutes * 60_000) };
}
