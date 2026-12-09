import { describe, expect, it } from "vitest";
import { OUTREACH_FOOTER, OUTREACH_SIGNATURE } from "./outreachEmail";
import { RECRUITMENT_FORM_URL, RECRUITMENT_OUTREACH_BODY, RECRUITMENT_OUTREACH_INTRO, RECRUITMENT_OUTREACH_SUBJECT, buildRecruitmentOutreachEmail } from "./recruitmentOutreachEmail";

describe("recruitment outreach email", () => {
  it("keeps the order greeting, intro, paragraph, body, signature, footer", () => {
    const text = buildRecruitmentOutreachEmail({ fullName: " Ana Exemplo ", paragraph: "Parágrafo inventado." });
    expect(text).toBe(["Bom dia, Ana Exemplo,", RECRUITMENT_OUTREACH_INTRO, "Parágrafo inventado.", RECRUITMENT_OUTREACH_BODY, OUTREACH_SIGNATURE, OUTREACH_FOOTER].join("\n\n"));
  });

  it("uses a bare greeting without a name", () => {
    expect(buildRecruitmentOutreachEmail({ fullName: "  ", paragraph: "x" }).startsWith("Bom dia,\n\n")).toBe(true);
    expect(buildRecruitmentOutreachEmail({ paragraph: "x" }).startsWith("Bom dia,\n\n")).toBe(true);
  });

  it("omits a missing paragraph without empty blocks", () => {
    const text = buildRecruitmentOutreachEmail({ fullName: "Ana", paragraph: null });
    expect(text).not.toContain("\n\n\n\n");
    expect(text).toContain(RECRUITMENT_OUTREACH_INTRO + "\n\nPorquê a iad?");
  });

  it("is plain text with the form link and a fixed subject", () => {
    const text = buildRecruitmentOutreachEmail({ fullName: "Ana", paragraph: "x" });
    expect(text).not.toMatch(/[<>]/);
    expect(text).toContain(RECRUITMENT_FORM_URL);
    expect(RECRUITMENT_OUTREACH_SUBJECT).toBe("Oportunidade de crescimento no imobiliário — iad Portugal");
  });
});
