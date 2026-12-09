// Manter em sincronia com o workflow n8n 'André Reis | Recrutamento | Daily Outreach'
// (nó Config: SETTINGS.subject/intro/body/footer; ordem no nó Parse paragraph:
// saudação, intro, parágrafo, corpo, assinatura, rodapé). Texto simples; sem a imagem da assinatura.
import { composeOutreachEmail } from "./outreachEmail";

export const RECRUITMENT_FORM_URL = "https://website-grupo-pereira-reis.vercel.app/recrutamento";

export const RECRUITMENT_OUTREACH_SUBJECT = "Oportunidade de crescimento no imobiliário — iad Portugal";

export const RECRUITMENT_OUTREACH_INTRO = "Espero que se encontre bem.\n\nSou o André Pereira dos Reis, Property Manager na iad, uma marca imobiliária internacional de origem francesa.";

export const RECRUITMENT_OUTREACH_BODY = `Porquê a iad?
• Marca internacional (francesa) que nos proporciona as melhores comissões do mercado, dos 69% aos 85% com bónus.
• Possibilidade de construir a sua própria equipa, recrutando consultores e obtendo um rendimento adicional até 5 níveis, sem qualquer redução na comissão dos consultores recrutados.
• Uma rede sem limites, de norte a sul do país e em todos os países onde a iad está presente com sede fiscal.
• Autonomia para gerir todo o processo, desde o início, com as ferramentas da iad, formação e acompanhamento próximo da minha equipa.

Se tiver interesse em conhecer esta oportunidade, pode apresentar a sua candidatura aqui:
${RECRUITMENT_FORM_URL}

Com os melhores cumprimentos,`;

export function buildRecruitmentOutreachEmail({ fullName, paragraph }: { fullName?: string | null; paragraph?: string | null }): string {
  return composeOutreachEmail({ name: fullName, intro: RECRUITMENT_OUTREACH_INTRO, paragraph, body: RECRUITMENT_OUTREACH_BODY });
}
