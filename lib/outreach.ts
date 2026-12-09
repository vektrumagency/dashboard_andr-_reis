export type ReplyKind = "interested" | "declined" | "opt_out" | "redirect" | "other" | "bounce";

export const REPLY_KIND_LABELS: Record<ReplyKind, string> = {
  interested: "Interessado",
  declined: "Recusou",
  opt_out: "Pediu remoção",
  redirect: "Indicou outro contacto",
  other: "Outro",
  bounce: "E-mail devolvido",
};

export function replyKindLabel(kind?: string | null): string {
  return (kind && REPLY_KIND_LABELS[kind as ReplyKind]) || REPLY_KIND_LABELS.other;
}

export interface Outreach {
  status?: string | null;
  sent_at?: string | null;
  thread_id?: string | null;
  message_id?: string | null;
  personalized_paragraph?: string | null;
  replied_at?: string | null;
  reply_kind?: string | null;
  reply_summary?: string | null;
  reply_text?: string | null;
  reply_subject?: string | null;
  reply_message_id?: string | null;
}

export type RawOutreach = Record<string, unknown> & { sent_at?: Date | string | null; replied_at?: Date | string | null };

function toIso(value: unknown): string | null {
  if (!(value instanceof Date) && typeof value !== "string") return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function str(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

export function normalizeOutreach(raw?: RawOutreach): Outreach | undefined {
  if (!raw) return undefined;
  return {
    status: str(raw.status),
    sent_at: toIso(raw.sent_at),
    thread_id: str(raw.thread_id),
    message_id: str(raw.message_id),
    personalized_paragraph: str(raw.personalized_paragraph),
    replied_at: toIso(raw.replied_at),
    reply_kind: str(raw.reply_kind),
    reply_summary: str(raw.reply_summary),
    reply_text: str(raw.reply_text),
    reply_subject: str(raw.reply_subject),
    reply_message_id: str(raw.reply_message_id),
  };
}
