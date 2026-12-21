import type { SupportedLanguage } from './detectLanguage';

type ResponseMap<T = string> = Record<SupportedLanguage, T>;

// ─────────────────────────────────────────────────────────────
// Zentrale Kontaktdaten – nur HIER ändern, gilt dann überall im Chat
// ─────────────────────────────────────────────────────────────
export const CONTACT = {
  email: 'info@germanlinkbusiness.de',
  whatsappDe: '+49 157 35169452',
  whatsappCg: '+242 06 561 8265',
};

const COUNTRY_LABEL: ResponseMap<{ de: string; cg: string }> = {
  de: { de: 'Deutschland', cg: 'Kongo' },
  fr: { de: 'Allemagne', cg: 'Congo' },
  en: { de: 'Germany', cg: 'Congo' },
  ln: { de: 'Allemagne', cg: 'Congo' },
};

export const contactBlock = (lang: SupportedLanguage): string => {
  const l = COUNTRY_LABEL[lang] ?? COUNTRY_LABEL.fr;
  return `📧 ${CONTACT.email}\n📱 WhatsApp ${l.de}: ${CONTACT.whatsappDe}\n📱 WhatsApp ${l.cg}: ${CONTACT.whatsappCg}`;
};

// Beschreibung für die Chat-Antwort kürzen (HTML entfernen, am Wortende abschneiden)
const shortText = (raw: string, max = 200): string => {
  const t = (raw || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  return t.slice(0, max).replace(/\s+\S*$/, '') + '…';
};

const formatPrice = (price: string | number): string => {
  const n = Number(price);
  return n > 0 ? `${n.toFixed(2)} €` : '–';
};

export const responses = {
  greeting: {
    de: `Hallo! 👋 Willkommen bei GermanLink Business.\nIch helfe Ihnen bei Produktanfragen, Bestellungen und Lieferinformationen.\nWas kann ich für Sie tun?`,
    fr: `Bonjour! 👋 Bienvenue chez GermanLink Business.\nJe vous aide pour les produits, commandes et livraisons.\nComment puis-je vous aider?`,
    en: `Hello! 👋 Welcome to GermanLink Business.\nI can help you with products, orders and delivery info.\nHow can I help you?`,
    ln: `Mbote! 👋 Boyei malamu na GermanLink Business.\nNakosalisa yo na mituna ya biloko, ba commandes mpe livraison.\nNakoloba nini mpo na yo?`,
  } as ResponseMap,

  productFound: {
    de: (name: string, price: string | number, desc: string) =>
      `✅ Ja, wir haben **${name}** in unserem Sortiment!\n\n💰 Preis: ${formatPrice(price)}\n${shortText(desc) ? `📦 ${shortText(desc)}\n` : ''}\n💳 Zahlung per Rechnung nach der Bestellung\n🚚 Lieferung nach Hause (Frachtkosten je nach Lieferort)\n\nTippen Sie unten auf „Ansehen & bestellen“.`,
    fr: (name: string, price: string | number, desc: string) =>
      `✅ Oui, nous avons **${name}** dans notre catalogue!\n\n💰 Prix: ${formatPrice(price)}\n${shortText(desc) ? `📦 ${shortText(desc)}\n` : ''}\n💳 Paiement sur facture après la commande\n🚚 Livraison à domicile (frais de transport selon le lieu de livraison)\n\nAppuyez ci-dessous sur « Voir & commander ».`,
    en: (name: string, price: string | number, desc: string) =>
      `✅ Yes, we have **${name}** in our catalog!\n\n💰 Price: ${formatPrice(price)}\n${shortText(desc) ? `📦 ${shortText(desc)}\n` : ''}\n💳 Payment by invoice after your order\n🚚 Home delivery (freight cost depends on the delivery location)\n\nTap “View & order” below.`,
    ln: (name: string, price: string | number, desc: string) =>
      `✅ Iyo, tozali na **${name}** na catalogue na biso!\n\n💰 Ntalo: ${formatPrice(price)}\n${shortText(desc) ? `📦 ${shortText(desc)}\n` : ''}\n💳 Paiement na facture nsima ya commande\n🚚 Livraison na ndako (frais ya transport selon esika ya livraison)\n\nPusa awa na nse « Tala & somba ».`,
  } as ResponseMap<(name: string, price: string | number, desc: string) => string>,

  productNotFound: {
    de: `Dieses Produkt ist nicht in unserem Katalog.\nUnser Team hilft gerne weiter:\n\n${contactBlock('de')}`,
    fr: `Ce produit n'est pas dans notre catalogue.\nNotre équipe peut vous aider:\n\n${contactBlock('fr')}`,
    en: `This product is not in our catalog.\nOur team can help you:\n\n${contactBlock('en')}`,
    ln: `Eloko oyo ezali te na catalogue na biso.\nBato na biso bakosalisa yo:\n\n${contactBlock('ln')}`,
  } as ResponseMap,

  payment: {
    de: `💳 Zahlung per Rechnung:\nNach Ihrer Bestellung erhalten Sie automatisch eine Rechnung per E-Mail. Die Zahlungsmöglichkeiten stehen auf der Rechnung.`,
    fr: `💳 Paiement sur facture:\nAprès votre commande, vous recevez automatiquement une facture par email. Les moyens de paiement figurent sur la facture.`,
    en: `💳 Payment by invoice:\nAfter your order you automatically receive an invoice by email. The payment options are listed on the invoice.`,
    ln: `💳 Paiement na facture:\nNsima ya commande na yo, okozwa facture automatiquement na email. Ba moyens ya paiement ezali na facture.`,
  } as ResponseMap,

  delivery: {
    de: `🚚 Lieferung nach Hause:\n• Produkte auf Lager im Kongo: bis zu 3 Werktage nach Zahlungseingang\n• Produkte auf Lager in Deutschland: 4 bis 8 Wochen per Container oder ca. 1 Woche per Luftfracht\n\nDie Frachtkosten werden nach dem Lieferort berechnet.`,
    fr: `🚚 Livraison à domicile:\n• Produits en stock au Congo: jusqu'à 3 jours ouvrables après réception du paiement\n• Produits en stock en Allemagne: 4 à 8 semaines par conteneur, ou environ 1 semaine par fret aérien\n\nLes frais de transport sont calculés selon le lieu de livraison.`,
    en: `🚚 Home delivery:\n• Products in stock in Congo: up to 3 working days after we receive your payment\n• Products in stock in Germany: 4 to 8 weeks by container, or about 1 week by air freight\n\nFreight costs are calculated according to the delivery location.`,
    ln: `🚚 Livraison na ndako:\n• Biloko oyo ezali na stock na Congo: kino mikolo 3 ya mosala nsima ya kozwa paiement\n• Biloko oyo ezali na stock na Allemagne: ba semaines 4 kino 8 na container, to semaine moko na fret aérien\n\nBa frais ya transport ebongisami selon esika ya livraison.`,
  } as ResponseMap,

  contact: {
    de: `📞 Kundenservice:\n${contactBlock('de')}\n⏰ Mo–Fr, 9:00–18:00 Uhr (MEZ)`,
    fr: `📞 Service client:\n${contactBlock('fr')}\n⏰ Lun–Ven, 9h–18h (CET)`,
    en: `📞 Customer service:\n${contactBlock('en')}\n⏰ Mon–Fri, 9AM–6PM (CET)`,
    ln: `📞 Service client:\n${contactBlock('ln')}\n⏰ Lundi–Vendredi, 9h–18h (CET)`,
  } as ResponseMap,

  outOfScope: {
    de: `Ich bin für GermanLink Business konfiguriert.\nKann ich Ihnen mit einem Produkt oder einer Bestellung helfen?`,
    fr: `Je suis configuré pour GermanLink Business.\nPuis-je vous aider avec un produit ou une commande?`,
    en: `I'm configured for GermanLink Business only.\nCan I help you with a product or order?`,
    ln: `Nasalemi mpo na GermanLink Business kaka.\nNakosalisa yo na eloko to commande?`,
  } as ResponseMap,

  default: {
    de: `Danke für Ihre Nachricht!\nFür Details kontaktieren Sie uns:\n${contactBlock('de')}`,
    fr: `Merci pour votre message!\nPour plus de détails:\n${contactBlock('fr')}`,
    en: `Thanks for your message!\nFor more details:\n${contactBlock('en')}`,
    ln: `Melesi na message na yo!\nPona ba détails:\n${contactBlock('ln')}`,
  } as ResponseMap,
};

