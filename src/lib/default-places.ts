/** Saída e chegada padrão, guardadas nas preferências. */
import type { RouteState } from "./route-state";
import type { Place } from "./types";

export interface DefaultPlace {
  lat: number;
  lng: number;
  label: string;
}

export interface DefaultPlaces {
  defaultStart: DefaultPlace | null;
  defaultEnd: DefaultPlace | null;
}

/** Valida o que veio do armazenamento. */
export function normalizeDefaultPlace(value: unknown): DefaultPlace | null {
  const p = value as Partial<DefaultPlace> | null;
  if (!p || typeof p !== "object") return null;
  const { lat, lng, label } = p;
  if (typeof lat !== "number" || typeof lng !== "number" || typeof label !== "string") return null;
  if (!(Math.abs(lat) <= 90 && Math.abs(lng) <= 180) || !label.trim()) return null;
  return { lat, lng, label: label.trim().slice(0, 200) };
}

const toPlace = (p: DefaultPlace, id: string): Place => ({
  id,
  label: p.label,
  lat: p.lat,
  lng: p.lng,
  source: "address",
  confidence: 1,
  dwellMinutes: 0,
});

/**
 * Numa rota sem paradas, preenche início e fim com os padrões onde estiverem
 * vazios (a chegada padrão desliga "o fim é o mesmo do início"). Sem nada a
 * mudar, devolve a própria rota.
 */
export function applyDefaultPlaces(route: RouteState, defaults: DefaultPlaces, newId: () => string): RouteState {
  if (route.stops.length > 0) return route;
  const start = !route.start && defaults.defaultStart ? toPlace(defaults.defaultStart, newId()) : route.start;
  const end = !route.end && defaults.defaultEnd ? toPlace(defaults.defaultEnd, newId()) : null;
  if (start === route.start && !end) return route;
  return { ...route, start, ...(end ? { end, endSame: false } : {}) };
}

const samePoint = (a: Place, b: DefaultPlace | null) => !!b && a.lat === b.lat && a.lng === b.lng;

/** true quando a rota não tem nada além dos padrões: não conta como rota guardada. */
export function isOnlyDefaults(route: RouteState, defaults: DefaultPlaces): boolean {
  return (
    route.stops.length === 0 &&
    (!route.start || samePoint(route.start, defaults.defaultStart)) &&
    (!route.end || samePoint(route.end, defaults.defaultEnd))
  );
}
