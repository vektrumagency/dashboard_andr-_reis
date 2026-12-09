// Manter em sincronia com o workflow n8n 'André Reis | Parcerias | Daily Outreach'
// (nó Config: SETTINGS.subject/intro/body/footer). Texto simples; sem a imagem da assinatura.

export const OUTREACH_INTRO = "Espero que se encontre bem.\n\nSou o André Pereira dos Reis, consultor da iad, uma marca imobiliária internacional de origem francesa. Entro em contacto porque acredito que posso acrescentar valor ao seu trabalho e que o seu trabalho pode acrescentar valor ao meu.";

export const OUTREACH_BODY = "Tenho a certeza de que encontramos aqui o ponto de partida para uma parceria que dará frutos aos dois lados: a sua atividade, combinada com o meu acompanhamento personalizado, a forma como me posiciono no mercado e promovo os meus imóveis, e o alcance da marca internacional que represento (iad Real Estate).\n\nEsta parceria assenta numa comissão que é bem mais do que atrativa: por cada negócio referenciado por si, resultará uma condição diferenciadora para si.\n\nFaz sentido conversarmos durante 15 minutos na próxima semana?\n\nQuanto mais cedo começarmos, mais cedo esta parceria começa a gerar resultados para ambos.\n\nCom os melhores cumprimentos,";

export const OUTREACH_SIGNATURE = "Assinatura: André Pereira dos Reis, iad Portugal";

export const OUTREACH_FOOTER = 'Se não pretende receber mais contactos, responda a este email com "REMOVER".';

export function outreachSubject(company: string): string {
  return `Possível colaboração — ${company}`;
}

export function composeOutreachEmail({ name, intro, paragraph, body }: { name?: string | null; intro: string; paragraph?: string | null; body: string }): string {
  const trimmed = name?.trim();
  return [
    trimmed ? `Bom dia, ${trimmed},` : "Bom dia,",
    intro,
    paragraph?.trim() || null,
    body,
    OUTREACH_SIGNATURE,
    OUTREACH_FOOTER,
  ].filter((part): part is string => part !== null).join("\n\n");
}

export function buildOutreachEmail({ contactName, paragraph }: { contactName?: string | null; paragraph?: string | null }): string {
  return composeOutreachEmail({ name: contactName, intro: OUTREACH_INTRO, paragraph, body: OUTREACH_BODY });
}
