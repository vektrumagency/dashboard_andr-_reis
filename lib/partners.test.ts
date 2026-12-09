import { describe, expect, it } from "vitest";
import { replyKindLabel } from "./partners";

describe("replyKindLabel", () => {
  it("maps every reply kind", () => {
    expect(["interested", "declined", "opt_out", "redirect", "other", "bounce"].map(replyKindLabel)).toEqual([
      "Interessado", "Recusou", "Pediu remoção", "Indicou outro contacto", "Outro", "E-mail devolvido",
    ]);
  });

  it("falls back to Outro for unknown or missing values", () => {
    expect(replyKindLabel("qualquer_coisa")).toBe("Outro");
    expect(replyKindLabel(null)).toBe("Outro");
  });
});
