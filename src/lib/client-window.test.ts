import { describe, expect, it } from "vitest";
import { arrivalWindow } from "./arrival-window";
import { applyDefaultPlaces, isOnlyDefaults, normalizeDefaultPlace } from "./default-places";
import { EMPTY_ROUTE } from "./route-state";
import { normalizeSettings } from "./settings";

const at = (h: number, m: number, s = 0) => new Date(2026, 11, 7, h, m, s);
const hhmm = (d: Date) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
const text = (h: number, m: number, s = 0) => {
  const w = arrivalWindow(at(h, m, s), 10);
  return `${hhmm(w.from)}-${hhmm(w.to)}`;
};

describe("janela de chegada", () => {
  it("arredonda cada ponta para o múltiplo de 5 mais próximo, sem os segundos", () => {
    expect(text(11, 43)).toBe("11:35-11:55");
    expect(text(12, 44)).toBe("12:35-12:55");
    expect(text(14, 0)).toBe("13:50-14:10");
    expect(text(11, 42, 59)).toBe("11:30-11:50");
  });

  it("a preferência vale 10 por padrão e só aceita as opções", () => {
    expect(normalizeSettings({}).arrivalWindowMinutes).toBe(10);
    expect(normalizeSettings({ arrivalWindowMinutes: 0 }).arrivalWindowMinutes).toBe(0);
    expect(normalizeSettings({ arrivalWindowMinutes: 7 }).arrivalWindowMinutes).toBe(10);
  });
});

describe("saída e chegada padrão", () => {
  const home = { lat: 38.7, lng: -9.1, label: "Casa" };
  const shop = { lat: 38.8, lng: -9.2, label: "Loja" };
  const both = { defaultStart: home, defaultEnd: shop };
  let n = 0;
  const id = () => `id${n++}`;

  it("preenche a rota vazia e desliga o fim igual ao início", () => {
    const route = applyDefaultPlaces(EMPTY_ROUTE, both, id);
    expect(route.start?.label).toBe("Casa");
    expect(route.end?.label).toBe("Loja");
    expect(route.endSame).toBe(false);
    expect(isOnlyDefaults(route, both)).toBe(true);
  });

  it("não mexe em rota com paradas nem no que já está preenchido", () => {
    const stop = applyDefaultPlaces(EMPTY_ROUTE, both, id).start!;
    const withStops = { ...EMPTY_ROUTE, stops: [stop] };
    expect(applyDefaultPlaces(withStops, both, id)).toBe(withStops);
    expect(isOnlyDefaults(withStops, both)).toBe(false);
    const own = { ...EMPTY_ROUTE, start: { ...stop, lat: 40 } };
    expect(applyDefaultPlaces(own, { defaultStart: home, defaultEnd: null }, id)).toBe(own);
    expect(isOnlyDefaults(own, both)).toBe(false);
  });

  it("valida o que veio do armazenamento", () => {
    expect(normalizeDefaultPlace(home)).toEqual(home);
    expect(normalizeDefaultPlace({ lat: 100, lng: 0, label: "x" })).toBeNull();
    expect(normalizeDefaultPlace({ lat: 1, lng: 1, label: " " })).toBeNull();
    expect(normalizeSettings({ defaultStart: "x" }).defaultStart).toBeNull();
  });
});
