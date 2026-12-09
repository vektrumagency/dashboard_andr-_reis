import { describe, expect, it } from "vitest";
import { buildOutreachEmail, outreachSubject, OUTREACH_FOOTER, OUTREACH_INTRO } from "./outreachEmail";

describe("outreach email", () => {
  it("builds the email with name and paragraph", () => {
    const text = buildOutreachEmail({ contactName: " Ana Exemplo ", paragraph: "Parágrafo inventado." });
    expect(text.startsWith("Bom dia, Ana Exemplo,\n\n" + OUTREACH_INTRO + "\n\nParágrafo inventado.\n\n")).toBe(true);
    expect(text.endsWith("Assinatura: André Pereira dos Reis, iad Portugal\n\n" + OUTREACH_FOOTER)).toBe(true);
  });

  it("uses a bare greeting without a name", () => {
    expect(buildOutreachEmail({ contactName: "   ", paragraph: "x" }).startsWith("Bom dia,\n\n")).toBe(true);
    expect(buildOutreachEmail({ paragraph: "x" }).startsWith("Bom dia,\n\n")).toBe(true);
  });

  it("omits the paragraph without leaving empty blocks", () => {
    const text = buildOutreachEmail({ contactName: "Ana", paragraph: null });
    expect(text).not.toContain("\n\n\n\n");
    expect(text).toContain(OUTREACH_INTRO + "\n\nTenho a certeza");
  });

  it("builds the subject", () => {
    expect(outreachSubject("Empresa X")).toBe("Possível colaboração — Empresa X");
  });
});
