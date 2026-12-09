import { Outreach, replyKindLabel } from "@/lib/outreach";

export function OutreachSections({ outreach, subject, text }: { outreach?: Outreach; subject: string; text: string }) {
  const sent = outreach?.status === "sent";
  const replied = Boolean(outreach?.replied_at);
  if (!outreach || (!sent && !replied)) return null;
  return <div className="flex flex-col gap-5 md:col-span-2">
    {sent && <Section title="E-mail enviado">
      <Field label="Data de envio" value={formatWhen(outreach.sent_at)} />
      <Field label="Assunto" value={subject} />
      <Field label="Texto" value={<div className="rounded-tile border border-line bg-surface-sunken p-3">{text}</div>} />
      <p className="mt-2 text-xs text-ink-faint">Reconstruído a partir do modelo em vigor.</p>
      {outreach.thread_id && <p className="mt-3 text-xs">
        <a href={`https://mail.google.com/mail/u/0/#all/${encodeURIComponent(outreach.thread_id)}`} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">Abrir no Gmail ↗</a>
        <span className="ml-2 text-ink-faint">Requer sessão iniciada na conta do André.</span>
      </p>}
    </Section>}
    {replied && <Section title="Resposta">
      <Field label="Data" value={formatWhen(outreach.replied_at)} />
      <Field label="Tipo" value={replyKindLabel(outreach.reply_kind)} />
      <Field label="Resumo" value={outreach.reply_summary} />
      <Field label="Assunto" value={outreach.reply_subject} />
      <Field label="Texto da resposta" value={outreach.reply_text && <div className="rounded-tile border border-line bg-surface-sunken p-3">{outreach.reply_text}</div>} />
    </Section>}
  </div>;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="rounded-card border border-line bg-surface-raised p-4 text-sm text-ink-muted"><h2 className="mb-3 text-sm font-semibold text-ink">{title}</h2>{children}</section>;
}

function Field({ label, value }: { label: string; value?: React.ReactNode }) {
  if (!value) return null;
  return <div className="mt-3"><p className="text-xs uppercase tracking-wide text-ink-faint">{label}</p><div className="mt-1 whitespace-pre-line">{value}</div></div>;
}

function formatWhen(value?: string | null): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("pt-PT", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Lisbon" }).format(date);
}
