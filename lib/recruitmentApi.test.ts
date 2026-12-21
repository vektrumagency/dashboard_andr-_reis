import { beforeEach, describe, expect, it, vi } from "vitest";
import { ObjectId } from "mongodb";

const updateOne = vi.fn();
const findOne = vi.fn();
const toArray = vi.fn();
const find = vi.fn((...args: [unknown, { projection: Record<string, number> }]) => ({ sort: () => ({ toArray, args }) }));
vi.mock("./mongodb", () => ({
  getRecruitmentDb: async () => ({ collection: () => ({ updateOne, findOne, find }) }),
}));

import { getRecruitmentCandidate, getRecruitmentList, updateRecruitmentStage } from "./recruitmentApi";

describe("recruitment stage persistence", () => {
  beforeEach(() => { updateOne.mockReset(); findOne.mockReset(); toArray.mockReset(); find.mockClear(); });

  it("saves a recontact date and audit event without overwriting research fields", async () => {
    updateOne.mockResolvedValue({ matchedCount: 1 });
    const id = new ObjectId().toString();
    expect(await updateRecruitmentStage(id, { stage: "not_now", recontact_at: "2026-11-03", note: "Voltar em novembro" })).toBe("updated");
    const [filter, update] = updateOne.mock.calls[0];
    expect(filter.funnel_stage).toEqual({ $nin: ["not_now", "opted_out"] });
    expect(update.$set.recontact_at).toEqual(new Date("2026-11-03T12:00:00.000Z"));
    expect(update.$push.stage_history).toMatchObject({ stage: "not_now", note: "Voltar em novembro" });
    expect(update.$set).not.toHaveProperty("updated_at");
  });

  it("keeps opted out records terminal", async () => {
    updateOne.mockResolvedValue({ matchedCount: 0 });
    findOne.mockResolvedValue({ funnel_stage: "opted_out" });
    expect(await updateRecruitmentStage(new ObjectId().toString(), { stage: "contacted" })).toBe("opted_out");
  });

  const base = { _id: new ObjectId(), full_name: "Ana Exemplo", segment: "x", status: "qualified", priority: "B", score_total: 60, funnel_stage: "new", created_at: new Date("2026-10-01T00:00:00Z"), updated_at: new Date("2026-10-07T00:00:00Z") };

  it("maps outreach fields, converting dates and dropping internal ones", async () => {
    findOne.mockResolvedValue({ ...base, outreach: { status: "sent", sent_at: new Date("2026-11-02T09:00:00Z"), thread_id: "t1", replied_at: "2026-11-03T10:00:00Z", reply_kind: "interested", run_id: "interno" } });
    const result = await getRecruitmentCandidate(new ObjectId().toString());
    expect(result?.outreach).toMatchObject({ status: "sent", sent_at: "2026-11-02T09:00:00.000Z", thread_id: "t1", replied_at: "2026-11-03T10:00:00.000Z", reply_kind: "interested" });
    expect(result?.outreach).not.toHaveProperty("run_id");
  });

  it("returns no outreach for a candidate without it", async () => {
    findOne.mockResolvedValue(base);
    expect((await getRecruitmentCandidate(new ObjectId().toString()))?.outreach).toBeUndefined();
  });

  const attempts = [
    { at: new Date("2026-12-10T10:00:00Z"), source: "apify:finder", outcome: "no_email", cost_usd: 0.01 },
    { at: new Date("2026-12-20T10:00:00Z"), source: "apify:finder", outcome: "risky", cost_usd: 0.01, detail: "Endereço arriscado" },
  ];

  it("exposes the finder attempts in order and the latest outcome", async () => {
    findOne.mockResolvedValue({ ...base, enrichment_attempts: [attempts[1], attempts[0]] });
    const result = await getRecruitmentCandidate(new ObjectId().toString());
    expect(result?.finder_outcome).toBe("risky");
    expect(result?.enrichment_attempts).toEqual([
      { at: "2026-12-10T10:00:00.000Z", source: "apify:finder", outcome: "no_email", cost_usd: 0.01, detail: null },
      { at: "2026-12-20T10:00:00.000Z", source: "apify:finder", outcome: "risky", cost_usd: 0.01, detail: "Endereço arriscado" },
    ]);
  });

  it("has no finder outcome for candidates never searched, and skips malformed attempts", async () => {
    findOne.mockResolvedValue({ ...base, enrichment_attempts: [{ outcome: "found" }, { at: "x" }] });
    const result = await getRecruitmentCandidate(new ObjectId().toString());
    expect(result?.finder_outcome).toBeNull();
    expect(result?.enrichment_attempts).toEqual([]);
  });

  it("projects enrichment_attempts in the list and returns the latest outcome", async () => {
    toArray.mockResolvedValue([{ ...base, enrichment_attempts: attempts }]);
    const list = await getRecruitmentList();
    expect(find.mock.calls[0][1].projection.enrichment_attempts).toBe(1);
    expect(list[0].finder_outcome).toBe("risky");
  });
});
