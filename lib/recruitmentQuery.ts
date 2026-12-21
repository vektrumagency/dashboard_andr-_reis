import { RecruitmentListItem, RecruitmentPriority, RecruitmentStage, RecruitmentTab, RECRUITMENT_STAGES, isFinderOutcome, recruitmentTabFor } from "./recruitment";

export const ALL_RECRUITMENT = "all";
export const NO_FINDER_ATTEMPT = "none";
export type RecruitmentSort = "score" | "priority" | "name" | "updated" | "recontact";
export type RecruitmentView = "table" | "kanban";

export interface RecruitmentQuery {
  tab: RecruitmentTab;
  q: string;
  stage: RecruitmentStage | typeof ALL_RECRUITMENT;
  segment: string;
  priority: RecruitmentPriority | typeof ALL_RECRUITMENT;
  notContacted: boolean;
  finder: string;
  sort: RecruitmentSort;
  view: RecruitmentView;
}

export function defaultRecruitmentSort(tab: RecruitmentTab): RecruitmentSort {
  return tab === "enrichment" ? "priority" : "score";
}

export function parseRecruitmentQuery(params: Pick<URLSearchParams, "get">): RecruitmentQuery {
  const tab = params.get("tab");
  const stage = params.get("stage");
  const priority = params.get("priority");
  const sort = params.get("sort");
  const finder = params.get("finder");
  const parsedTab = tab === "enrichment" || tab === "rejected" ? tab : "outreach";
  return {
    tab: parsedTab,
    q: params.get("q") ?? "",
    stage: stage && RECRUITMENT_STAGES.includes(stage as RecruitmentStage) ? stage as RecruitmentStage : ALL_RECRUITMENT,
    segment: params.get("segment") || ALL_RECRUITMENT,
    priority: priority === "A" || priority === "B" || priority === "C" || priority === "Exclude" ? priority : ALL_RECRUITMENT,
    notContacted: params.get("notContacted") === "1",
    finder: isFinderOutcome(finder) || finder === NO_FINDER_ATTEMPT ? finder : ALL_RECRUITMENT,
    sort: sort === "name" || sort === "updated" || sort === "recontact" || sort === "score" || sort === "priority" ? sort : defaultRecruitmentSort(parsedTab),
    view: params.get("view") === "kanban" ? "kanban" : "table",
  };
}

export function recruitmentQueryParams(query: RecruitmentQuery): URLSearchParams {
  const params = new URLSearchParams();
  if (query.tab !== "outreach") params.set("tab", query.tab);
  if (query.q) params.set("q", query.q);
  if (query.stage !== ALL_RECRUITMENT) params.set("stage", query.stage);
  if (query.segment !== ALL_RECRUITMENT) params.set("segment", query.segment);
  if (query.priority !== ALL_RECRUITMENT) params.set("priority", query.priority);
  if (query.notContacted) params.set("notContacted", "1");
  if (query.finder !== ALL_RECRUITMENT) params.set("finder", query.finder);
  if (query.sort !== defaultRecruitmentSort(query.tab)) params.set("sort", query.sort);
  if (query.view !== "table") params.set("view", query.view);
  return params;
}

export function recruitmentIndexHref(query: RecruitmentQuery): string {
  const qs = recruitmentQueryParams(query).toString();
  return qs ? `/recrutamento?${qs}` : "/recrutamento";
}

export function recruitmentHref(id: string, query: RecruitmentQuery): string {
  const qs = recruitmentQueryParams(query).toString();
  return qs ? `/recrutamento/${id}?${qs}` : `/recrutamento/${id}`;
}

export function applyRecruitmentQuery(items: RecruitmentListItem[], query: RecruitmentQuery): RecruitmentListItem[] {
  const needle = query.q.trim().toLocaleLowerCase("pt-PT").normalize("NFD").replace(/\p{Diacritic}/gu, "");
  return items.filter((item) => {
    if (recruitmentTabFor(item) !== query.tab) return false;
    if (query.stage !== ALL_RECRUITMENT && item.funnel_stage !== query.stage) return false;
    if (query.segment !== ALL_RECRUITMENT && item.segment !== query.segment) return false;
    if (query.priority !== ALL_RECRUITMENT && item.priority !== query.priority) return false;
    if (query.notContacted && item.funnel_stage !== "new") return false;
    if (query.finder !== ALL_RECRUITMENT && (item.finder_outcome ?? NO_FINDER_ATTEMPT) !== query.finder) return false;
    if (!needle) return true;
    return [item.full_name, item.email, item.professional_role, item.current_affiliation, item.geographic_area, item.segment]
      .filter(Boolean).join(" ").toLocaleLowerCase("pt-PT").normalize("NFD").replace(/\p{Diacritic}/gu, "").includes(needle);
  }).sort((a, b) => {
    if (query.sort === "name") return a.full_name.localeCompare(b.full_name, "pt-PT");
    if (query.sort === "updated") return b.updated_at.localeCompare(a.updated_at);
    if (query.sort === "recontact") return (a.recontact_at ?? "9999").localeCompare(b.recontact_at ?? "9999");
    if (query.sort === "priority") return priorityRank(a.priority) - priorityRank(b.priority) || b.score_total - a.score_total || a.full_name.localeCompare(b.full_name, "pt-PT");
    return b.score_total - a.score_total || a.full_name.localeCompare(b.full_name, "pt-PT");
  });
}

const PRIORITY_ORDER: RecruitmentPriority[] = ["A", "B", "C", "Exclude"];

function priorityRank(priority: RecruitmentPriority): number {
  return PRIORITY_ORDER.indexOf(priority);
}

export function recruitmentParamsFromRecord(record: Record<string, string | string[] | undefined>): URLSearchParams {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(record)) {
    if (value !== undefined) params.set(key, Array.isArray(value) ? value[0] ?? "" : value);
  }
  return params;
}
