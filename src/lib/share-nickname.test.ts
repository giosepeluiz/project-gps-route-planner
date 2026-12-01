import { describe, expect, it } from "vitest";
import { cleanNickname, parseSharedRoute, sharedPath, sharedQuery, type SharedRoute } from "./share-link";

// Formato combinado com os apps de PC e Android: n<k>=<texto>, k = posição do item (desde 1, contando pausas).
const route: SharedRoute = {
  start: { lat: 38.7, lng: -9.1, dwellMinutes: 0 },
  end: "start",
  items: [
    { kind: "stop", lat: 38.71, lng: -9.12, dwellMinutes: 0 },
    { kind: "break", minutes: 20 },
    { kind: "stop", lat: 38.72, lng: -9.13, dwellMinutes: 10, nickname: "Padaria do Zé & Cia" },
  ],
  time: null,
};

describe("apelido da parada no link", () => {
  it("vai no fim do endereço e volta igual, nos dois formatos", () => {
    const path = sharedPath(route);
    expect(path.startsWith("/r/38.7,-9.1/s/38.71,-9.12/b20/38.72,-9.13@10")).toBe(true);
    expect(path).toContain("?n3=Padaria+do+Z%C3%A9+%26+Cia");
    const [p, q] = path.split("?");
    expect(parseSharedRoute(p, `?${q}`)).toMatchObject({ items: [{}, {}, { nickname: "Padaria do Zé & Cia" }] });
    const query = sharedQuery(route);
    expect(query).toContain("&n3=");
    expect(parseSharedRoute("/", query.slice(1))?.items[2]).toMatchObject({ nickname: "Padaria do Zé & Cia" });
  });

  it("sem apelido, o link é o de sempre", () => {
    const plain = { ...route, items: [route.items[0]] };
    expect(sharedPath(plain)).not.toContain("?");
  });

  it("limpa o texto e ignora pausas e posições que não existem", () => {
    expect(cleanNickname("  Casa   da <b>Ana</b>\n")).toBe("Casa da bAna/b");
    expect(cleanNickname("<>\t ")).toBeNull();
    expect(Array.from(cleanNickname("x".repeat(500))!)).toHaveLength(120);
    const r = parseSharedRoute("/r/38.7,-9.1/-/38.71,-9.12/b20", "?n2=Pausa&n9=Nada&n1=Primeira")!;
    expect(r.items[1]).toEqual({ kind: "break", minutes: 20 });
    expect(r.items[0]).toMatchObject({ nickname: "Primeira" });
  });
});
