import { describe, expect, it } from "vitest";
import { RecruitmentListItem, RECRUITMENT_STAGES, recruitmentTabFor } from "./recruitment";
import { applyRecruitmentQuery, parseRecruitmentQuery, recruitmentIndexHref } from "./recruitmentQuery";

function candidate(id: string, overrides: Partial<RecruitmentListItem> = {}): RecruitmentListItem {
  return {
    id, full_name: `Pessoa ${id}`, email: null, linkedin_url: null,
    professional_role: null, current_affiliation: null, geographic_area: null,
    segment: "experienced_consultant", status: "qualified", priority: "A",
    score_total: 80, finder_outcome: null, lead_completeness: "complete", missing_fields: [], email_origin: null,
    funnel_stage: "new", stage_updated_at: null, stage_note: null, recontact_at: null,
    updated_at: "2026-10-28T12:00:00.000Z", ...overrides,
  };
}

describe("recruitment views", () => {
  const items = [
    candidate("ready"),
    candidate("waiting", { lead_completeness: "needs_enrichment", missing_fields: ["email"] }),
    candidate("rejected", { status: "rejected", priority: "C" }),
    candidate("opted", { funnel_stage: "opted_out" }),
  ];

  it("keeps research outcomes separate from funnel stages", () => {
    expect(RECRUITMENT_STAGES).toHaveLength(11);
    expect(items.map(recruitmentTabFor)).toEqual(["outreach", "enrichment", "rejected", "outreach"]);
    expect(applyRecruitmentQuery(items, parseRecruitmentQuery(new URLSearchParams())).map((item) => item.id)).toEqual(["opted", "ready"]);
    expect(applyRecruitmentQuery(items, parseRecruitmentQuery(new URLSearchParams("tab=enrichment"))).map((item) => item.id)).toEqual(["waiting"]);
    expect(applyRecruitmentQuery(items, parseRecruitmentQuery(new URLSearchParams("tab=rejected"))).map((item) => item.id)).toEqual(["rejected"]);
  });

  it("preserves stage filters in links and rejects invalid query values", () => {
    const query = parseRecruitmentQuery(new URLSearchParams("stage=opted_out&segment=experienced_consultant&view=kanban"));
    expect(applyRecruitmentQuery(items, query).map((item) => item.id)).toEqual(["opted"]);
    expect(recruitmentIndexHref(query)).toContain("stage=opted_out");
    expect(parseRecruitmentQuery(new URLSearchParams("tab=unknown&stage=wrong")).stage).toBe("all");
  });

  const queue = [
    candidate("b-risky", { lead_completeness: "needs_enrichment", priority: "B", score_total: 90, finder_outcome: "risky" }),
    candidate("a-none", { lead_completeness: "needs_enrichment", priority: "A", score_total: 70, finder_outcome: "no_email" }),
    candidate("a-new", { lead_completeness: "needs_enrichment", priority: "A", score_total: 85 }),
    candidate("a-contacted", { lead_completeness: "needs_enrichment", priority: "A", score_total: 95, funnel_stage: "contacted", finder_outcome: "no_email" }),
  ];
  const ids = (search: string) => applyRecruitmentQuery(queue, parseRecruitmentQuery(new URLSearchParams(search))).map((item) => item.id);

  it("orders the enrichment queue by priority, then score, by default", () => {
    expect(ids("tab=enrichment")).toEqual(["a-contacted", "a-new", "a-none", "b-risky"]);
    expect(ids("tab=enrichment&sort=score")).toEqual(["a-contacted", "b-risky", "a-new", "a-none"]);
    expect(parseRecruitmentQuery(new URLSearchParams("tab=enrichment")).sort).toBe("priority");
    expect(parseRecruitmentQuery(new URLSearchParams()).sort).toBe("score");
  });

  it("drops contacted people from the queue with the not contacted filter", () => {
    expect(ids("tab=enrichment&notContacted=1")).toEqual(["a-new", "a-none", "b-risky"]);
  });

  it("filters by the last finder outcome, including never searched", () => {
    expect(ids("tab=enrichment&finder=no_email")).toEqual(["a-contacted", "a-none"]);
    expect(ids("tab=enrichment&finder=none")).toEqual(["a-new"]);
    expect(ids("tab=enrichment&finder=risky&notContacted=1")).toEqual(["b-risky"]);
    expect(parseRecruitmentQuery(new URLSearchParams("finder=bogus")).finder).toBe("all");
  });

  it("keeps the new filters in links and omits default sorts", () => {
    const query = parseRecruitmentQuery(new URLSearchParams("tab=enrichment&notContacted=1&finder=risky"));
    expect(recruitmentIndexHref(query)).toBe("/recrutamento?tab=enrichment&notContacted=1&finder=risky");
  });
});
