import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, Mail, MapPin, Phone, MessageCircle, ShoppingCart, Sun } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { supabase } from '../lib/supabase';
// Gleiches Produktfenster wie im Shop (Bilder, Beschreibung, „Commander“, Checkout).
// Liegt diese Datei im selben Ordner wie ProductDetail.tsx, funktioniert der Pfad ebenfalls.
import { ProductDetail } from '../components/ProductDetail';

// ─────────────────────────────────────────────────────────────────────────────
// GLB-Solar: alle Informationen über den Partner im Kongo stehen NUR in dieser
// Datei. Die Systemseite bindet nur <GlbSolarFooter /> ein; Änderungen an
// Kontakt, Texten, Produkten oder Foto werden ausschließlich hier gemacht.
// Eigene Pfad-Route /glb-solar (kein Hash), damit Google die Seite indexiert.
// ─────────────────────────────────────────────────────────────────────────────

type Lang = 'de' | 'fr' | 'ln' | 'en';

export const GLB_SOLAR_PATH = '/glb-solar';

// Feste Domain für Canonical, Vorschaubild und strukturierte Daten.
// So zählt Google immer nur die www-Adresse, auch wenn jemand ohne www aufruft.
const SITE_ORIGIN = 'https://www.germanlinkbusiness.de';

// Foto liegt in /public/image/. Der Dateiname enthält die Suchbegriffe
// (GLB-Solar, Brazzaville, Name), damit das Bild in der Google-Bildersuche
// mit dieser Seite verknüpft wird.
export const GLB_SOLAR_PHOTO = '/image/glb-solar-brazzaville-rebeca-bahoumina-gerante.png';
export const GLB_SOLAR_AVATAR = '/image/glb-solar-brazzaville-rebeca-bahoumina-portrait.jpg';
export const GLB_SOLAR_LOGO = '/image/glb-solar-logo-brazzaville.png';             // helle Schrift, für dunkle Flächen
export const GLB_SOLAR_LOGO_DARK = '/image/glb-solar-logo-brazzaville-dunkel.png'; // dunkle Schrift, für helle Flächen/Druck

export const GLB_SOLAR_CONTACT = {
  company: 'GERMANLINK BUSINESS SARLU',
  tradeName: 'GLB-Solar',
  manager: 'Rebeca Bahoumina',
  street: '336, rue Makita',
  district: 'Arrondissement 2 Bacongo',
  city: 'Brazzaville',
  country: 'République du Congo',
  phone: '+242 06 789 55 09',
  phoneHref: 'tel:+242067895509',
  whatsappNumber: '242067895509',
  whatsappHref: 'https://wa.me/242067895509',
  email: 'info-glb-solar@gmail.com',
  // TODO: echte RCCM-Nummer eintragen (genau so, wie sie im Auszug steht)
  rccm: 'CG-BZV-01-2026-B13-00808',
};

// ── Produkte ────────────────────────────────────────────────────────────────
// Die 3 Produkte werden LIVE aus der Supabase-Tabelle „products“ geladen.
// Name, Bild, Preis und Beschreibung sind deshalb immer gleich wie im Shop.
// Ein Klick öffnet das Produktfenster (ProductDetail) zum Kaufen.
//
// Auswahl über den Produktnamen (Groß-/Kleinschreibung egal, * = beliebiger Text;
// mehrere Muster pro Produkt möglich).
// Reihenfolge hier = Reihenfolge auf der Seite. Gibt es mehrere passende Einträge,
// wird der neueste genommen. Sicherer: statt „patterns“ die Produkt-ID eintragen (id: '...').
export const GLB_SHOP_PATH = '/#dashboard';

type ProductPick = { id?: string; patterns?: string[] };
export const GLB_SOLAR_PRODUCT_PICKS: ProductPick[] = [
  { patterns: ['*600*sunshare*', '*sunshare*600*'] }, // 600W Sunshare Balkonkraftwerk
  { patterns: ['*R5200-AC*'] },                         // RUNHOOD SOMMAR R5200-AC
  { patterns: ['*SUN-8K-SG04LP3*'] },                   // DEYE Hybrid-Wechselrichter
];

type ShopProduct = {
  id: string;
  name: string;
  name_de?: string | null;
  name_fr?: string | null;
  name_ln?: string | null;
  description?: string | null;
  description_de?: string | null;
  description_fr?: string | null;
  description_ln?: string | null;
  sale_price: number;
  image_url?: string | null;
  created_at?: string;
};

const stripHtml = (v?: string | null) => (v ?? '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();

// Sprache → Französisch → Originalfeld
const pickText = (p: ShopProduct, field: 'name' | 'description', lang: Lang): string => {
  const r = p as unknown as Record<string, string | null | undefined>;
  return stripHtml(r[`${field}_${lang}`]) || stripHtml(r[`${field}_fr`]) || stripHtml(r[field]);
};

const shorten = (text: string, max = 150) =>
  text.length <= max ? text : text.slice(0, text.lastIndexOf(' ', max) > 80 ? text.lastIndexOf(' ', max) : max) + ' …';

const likeToRegex = (pattern: string) =>
  new RegExp('^' + pattern.split('*').map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.*') + '$', 'i');

const useGlbSolarProducts = () => {
  const [products, setProducts] = useState<ShopProduct[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const ids = GLB_SOLAR_PRODUCT_PICKS.filter(x => x.id).map(x => `id.eq.${x.id}`);
        const pats = GLB_SOLAR_PRODUCT_PICKS.flatMap(x => x.patterns ?? []).map(pt => `name.ilike.${pt}`);
        const { data, error } = await supabase
          .from('products')
          .select('id, name, name_de, name_fr, name_ln, description, description_de, description_fr, description_ln, sale_price, image_url, created_at')
          .eq('stock_status', 'available')
          .or([...ids, ...pats].join(','))
          .order('created_at', { ascending: false });
        if (error) throw error;
        const rows: ShopProduct[] = data || [];
        const chosen: ShopProduct[] = [];
        for (const pick of GLB_SOLAR_PRODUCT_PICKS) {
          const hit = pick.id
            ? rows.find(r => r.id === pick.id)
            : rows.find(r => (pick.patterns ?? []).some(pt => likeToRegex(pt).test(r.name)) && !chosen.includes(r));
          if (hit) chosen.push(hit);
        }
        if (!cancelled) setProducts(chosen);
      } catch (e) {
        console.error('GLB-Solar: Produkte konnten nicht geladen werden', e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);
  return { products, loading };
};

const TEXT: Record<Lang, {
  back: string;
  eyebrow: string;
  title: string;
  lead: string;
  managerRole: string;
  managerCity: string;
  photoAlt: string;
  btnWhatsapp: string;
  btnCall: string;
  btnMail: string;
  productsTitle: string;
  productsLead: string;
  productAlt: string;
  btnOrder: string;
  btnOrderWa: string;
  priceOnRequest: string;
  waOrderMsg: string;
  shopTitle: string;
  shopText: string;
  btnShop: string;
  tasksTitle: string;
  tasks: { title: string; desc: string }[];
  flowTitle: string;
  flow: { who: string; what: string }[];
  factsTitle: string;
  facts: { label: string; value: string }[];
  contactTitle: string;
  contactNote: string;
  footerEyebrow: string;
  footerTitle: string;
  footerText: string;
  footerMore: string;
  metaTitle: string;
  metaDesc: string;
}> = {
  de: {
    back: 'Zurück',
    eyebrow: 'Solaranlagen · Brazzaville',
    title: 'GLB-Solar Brazzaville – Ihr Solar-Partner im Kongo',
    lead: 'GLB-Solar (GERMANLINK BUSINESS SARLU) ist ein kongolesisches Unternehmen mit Sitz in Bacongo, Brazzaville, und Partner der GLB-Plattform. GLB-Solar liefert Ihnen Solarmodule, Batterien und Wechselrichter in deutscher Qualität und übernimmt alles: Verzollung im Hafen, Lagerung, Lieferung bis zu Ihnen und Service vor Ort.',
    managerRole: 'Geschäftsführerin von GLB-Solar',
    managerCity: 'Brazzaville, Republik Kongo',
    photoAlt: 'Rebeca Bahoumina, Geschäftsführerin von GLB-Solar (GERMANLINK BUSINESS SARLU) in Brazzaville',
    btnWhatsapp: 'WhatsApp schreiben',
    btnCall: 'Anrufen',
    btnMail: 'E-Mail senden',
    productsTitle: 'Unsere Solar-Produkte – geliefert von GLB-Solar',
    productsLead: 'Wählen Sie das passende Produkt. GLB-Solar liefert es bis zu Ihnen nach Brazzaville und berät Sie vor Ort.',
    productAlt: 'bei GLB-Solar in Brazzaville kaufen',
    btnOrder: 'Ansehen & bestellen',
    btnOrderWa: 'Per WhatsApp anfragen',
    priceOnRequest: 'Preis auf Anfrage',
    waOrderMsg: 'Guten Tag GLB-Solar, ich interessiere mich für:',
    shopTitle: 'Alle Produkte im GLB-Shop',
    shopText: 'Neben diesen drei Produkten finden Sie im GLB-Shop viele weitere Solarmodule, Batteriespeicher, Wechselrichter, Powerstations und Generatoren – mit Preisen in F CFA und Lieferung nach Brazzaville und Kinshasa durch GLB-Solar.',
    btnShop: 'Alle Produkte ansehen',
    tasksTitle: 'Was GLB-Solar für Sie übernimmt',
    tasks: [
      { title: 'Verzollung & Abholung', desc: 'Zollabfertigung und Abholung der Ware im Hafen.' },
      { title: 'Zwischenlager', desc: 'Sichere Lagerung bis zur Auslieferung.' },
      { title: 'Lieferung an Sie', desc: 'Zustellung an jeden einzelnen Kunden.' },
      { title: 'Endrechnung', desc: 'Eine klare Rechnung inklusive Transport und Steuern.' },
      { title: 'Beratung & Service', desc: 'Ansprechpartner vor Ort, auch nach dem Kauf.' },
    ],
    flowTitle: 'So läuft Ihre Bestellung',
    flow: [
      { who: 'Sie', what: 'bestellen auf der GLB-Plattform' },
      { who: 'GermanLink Business (Deutschland)', what: 'kauft ein, prüft und verlädt in den Container' },
      { who: 'GLB-Solar (Kongo)', what: 'übernimmt ab Hafen, sendet Ihnen die Endrechnung und liefert' },
    ],
    factsTitle: 'Das Unternehmen GLB-Solar',
    facts: [
      { label: 'Firma', value: 'GERMANLINK BUSINESS SARLU' },
      { label: 'Handelsname', value: 'GLB-Solar' },
      { label: 'Rechtsform', value: 'SARLU nach kongolesischem Recht' },
      { label: 'Sitz', value: '336, rue Makita, Bacongo, Brazzaville' },
      { label: 'Geschäftsführung', value: 'Rebeca Bahoumina' },
      { label: 'RCCM', value: GLB_SOLAR_CONTACT.rccm },
    ],
    contactTitle: 'Kontakt GLB-Solar Brazzaville',
    contactNote: 'Fragen zu Produkten, Bestellung, Rechnung oder Lieferung? Wenden Sie sich direkt an GLB-Solar.',
    footerEyebrow: 'Ihr Partner im Kongo',
    footerTitle: 'Wer ist GLB-Solar?',
    footerText: 'GLB-Solar übernimmt Ihre Ware ab dem Hafen, sendet Ihnen die Endrechnung und liefert bis zu Ihnen.',
    footerMore: 'Mehr über GLB-Solar',
    metaTitle: 'GLB-Solar Brazzaville – Solaranlagen & Partner von GermanLink Business im Kongo',
    metaDesc: 'GLB-Solar in Brazzaville: Solarmodule, Batterien und Wechselrichter aus Deutschland. Verzollung, Lieferung und Service vor Ort. Tel./WhatsApp +242 06 789 55 09.',
  },
  fr: {
    back: 'Retour',
    eyebrow: 'Panneaux solaires · Brazzaville',
    title: 'GLB-Solar Brazzaville : votre partenaire solaire au Congo',
    lead: "GLB-Solar (GERMANLINK BUSINESS SARLU) est une société congolaise basée à Bacongo, Brazzaville, partenaire de la plateforme GLB. GLB-Solar vous fournit panneaux solaires, batteries et onduleurs de qualité allemande et s'occupe de tout : dédouanement au port, stockage, livraison jusque chez vous et service sur place.",
    managerRole: 'Gérante de GLB-Solar',
    managerCity: 'Brazzaville, République du Congo',
    photoAlt: 'Rebeca Bahoumina, gérante de GLB-Solar (GERMANLINK BUSINESS SARLU) à Brazzaville',
    btnWhatsapp: 'Écrire sur WhatsApp',
    btnCall: 'Appeler',
    btnMail: 'Envoyer un e-mail',
    productsTitle: 'Nos produits solaires – livrés par GLB-Solar',
    productsLead: 'Choisissez le produit adapté à vos besoins. GLB-Solar le livre chez vous à Brazzaville et vous conseille sur place.',
    productAlt: 'à acheter chez GLB-Solar à Brazzaville',
    btnOrder: 'Voir & commander',
    btnOrderWa: 'Demander sur WhatsApp',
    priceOnRequest: 'Prix sur demande',
    waOrderMsg: 'Bonjour GLB-Solar, je suis intéressé(e) par :',
    shopTitle: 'Tous les produits dans la boutique GLB',
    shopText: 'En plus de ces trois produits, la boutique GLB propose de nombreux panneaux solaires, batteries de stockage, onduleurs, stations d\'alimentation et groupes électrogènes – prix en F CFA, livraison à Brazzaville et Kinshasa par GLB-Solar.',
    btnShop: 'Voir tous les produits',
    tasksTitle: 'Ce que GLB-Solar fait pour vous',
    tasks: [
      { title: 'Dédouanement & enlèvement', desc: 'Formalités douanières et enlèvement des marchandises au port.' },
      { title: 'Stockage', desc: "Stockage sécurisé jusqu'à la livraison." },
      { title: 'Livraison chez vous', desc: 'Livraison à chaque client.' },
      { title: 'Facture finale', desc: 'Une facture claire, transport et taxes inclus.' },
      { title: 'Conseil & service', desc: "Un interlocuteur sur place, aussi après l'achat." },
    ],
    flowTitle: 'Comment se passe votre commande',
    flow: [
      { who: 'Vous', what: 'commandez sur la plateforme GLB' },
      { who: 'GermanLink Business (Allemagne)', what: 'achète, vérifie et charge le conteneur' },
      { who: 'GLB-Solar (Congo)', what: 'prend le relais au port, vous envoie la facture finale et livre' },
    ],
    factsTitle: "L'entreprise GLB-Solar",
    facts: [
      { label: 'Raison sociale', value: 'GERMANLINK BUSINESS SARLU' },
      { label: 'Nom commercial', value: 'GLB-Solar' },
      { label: 'Forme juridique', value: 'SARLU de droit congolais' },
      { label: 'Siège', value: '336, rue Makita, Bacongo, Brazzaville' },
      { label: 'Gérance', value: 'Rebeca Bahoumina' },
      { label: 'RCCM', value: GLB_SOLAR_CONTACT.rccm },
    ],
    contactTitle: 'Contact GLB-Solar Brazzaville',
    contactNote: 'Une question sur un produit, votre commande, votre facture ou votre livraison ? Contactez directement GLB-Solar.',
    footerEyebrow: 'Votre partenaire au Congo',
    footerTitle: 'Qui est GLB-Solar ?',
    footerText: "GLB-Solar prend en charge vos marchandises dès le port, vous envoie la facture finale et livre jusqu'à chez vous.",
    footerMore: 'En savoir plus sur GLB-Solar',
    metaTitle: 'GLB-Solar Brazzaville – Panneaux solaires & kits solaires au Congo',
    metaDesc: "GLB-Solar à Brazzaville : panneaux solaires, batteries et onduleurs d'Allemagne. Dédouanement, livraison et service sur place. Tél./WhatsApp +242 06 789 55 09.",
  },
  ln: {
    back: 'Zonga',
    eyebrow: 'Panneaux solaires · Brazzaville',
    title: 'GLB-Solar Brazzaville: partenaire na yo ya solaire na Congo',
    lead: 'GLB-Solar (GERMANLINK BUSINESS SARLU) ezali société ya Congo na Bacongo, Brazzaville, mpe partenaire ya plateforme GLB. GLB-Solar epesaka yo ba panneaux solaires, ba batterie mpe ba onduleur ya qualité ya Allemagne, mpe esalaka nyonso: douane na port, dépôt, livraison kino epai na yo mpe service awa.',
    managerRole: 'Gérante ya GLB-Solar',
    managerCity: 'Brazzaville, République du Congo',
    photoAlt: 'Rebeca Bahoumina, gérante ya GLB-Solar (GERMANLINK BUSINESS SARLU) na Brazzaville',
    btnWhatsapp: 'Koma na WhatsApp',
    btnCall: 'Benga',
    btnMail: 'Tinda e-mail',
    productsTitle: 'Biloko na biso ya solaire – GLB-Solar ememaka',
    productsLead: 'Pona eloko oyo ebongi na yo. GLB-Solar ememaka yango kino epai na yo na Brazzaville mpe epesaka yo toli.',
    productAlt: 'kosomba na GLB-Solar na Brazzaville',
    btnOrder: 'Tala & somba',
    btnOrderWa: 'Tuna na WhatsApp',
    priceOnRequest: 'Ntalo na motuna',
    waOrderMsg: 'Mbote GLB-Solar, nalingi kosomba:',
    shopTitle: 'Biloko nyonso na boutique GLB',
    shopText: 'Longola biloko misato oyo, boutique GLB ezali na ba panneaux solaires, ba batterie, ba onduleur, ba station d\'alimentation mpe ba groupe électrogène mingi – ntalo na F CFA, livraison na Brazzaville mpe Kinshasa na GLB-Solar.',
    btnShop: 'Tala biloko nyonso',
    tasksTitle: 'Oyo GLB-Solar esalaka pona yo',
    tasks: [
      { title: 'Douane & kozwa biloko', desc: 'Makambo ya douane mpe kozwa biloko na port.' },
      { title: 'Dépôt', desc: 'Kobomba biloko malamu kino livraison.' },
      { title: 'Livraison epai na yo', desc: 'Kopesa biloko na client moko moko.' },
      { title: 'Facture ya suka', desc: 'Facture ya polele na transport mpe taxes.' },
      { title: 'Toli & service', desc: 'Moto ya kosolola na ye awa, ata nsima ya kosomba.' },
    ],
    flowTitle: 'Ndenge commande na yo esalemaka',
    flow: [
      { who: 'Yo', what: 'osombaka na plateforme GLB' },
      { who: 'GermanLink Business (Allemagne)', what: 'esombaka, etalaka mpe etiaka na conteneur' },
      { who: 'GLB-Solar (Congo)', what: 'ezwaka na port, etindelaka yo facture ya suka mpe ememaka' },
    ],
    factsTitle: 'Société GLB-Solar',
    facts: [
      { label: 'Nkombo ya société', value: 'GERMANLINK BUSINESS SARLU' },
      { label: 'Nkombo ya mombongo', value: 'GLB-Solar' },
      { label: 'Forme', value: 'SARLU ya mibeko ya Congo' },
      { label: 'Siège', value: '336, rue Makita, Bacongo, Brazzaville' },
      { label: 'Gérance', value: 'Rebeca Bahoumina' },
      { label: 'RCCM', value: GLB_SOLAR_CONTACT.rccm },
    ],
    contactTitle: 'Contact GLB-Solar Brazzaville',
    contactNote: 'Motuna na produit, commande, facture to livraison? Benga GLB-Solar direct.',
    footerEyebrow: 'Partenaire na yo na Congo',
    footerTitle: 'GLB-Solar ezali nani?',
    footerText: 'GLB-Solar ezwaka biloko na yo na port, etindelaka yo facture ya suka mpe ememaka kino epai na yo.',
    footerMore: 'Yeba makambo mingi na GLB-Solar',
    metaTitle: 'GLB-Solar Brazzaville – Panneaux solaires na Congo',
    metaDesc: 'GLB-Solar na Brazzaville: ba panneaux solaires, ba batterie mpe ba onduleur ya Allemagne. Douane, livraison mpe service awa. Tél./WhatsApp +242 06 789 55 09.',
  },
  en: {
    back: 'Back',
    eyebrow: 'Solar panels · Brazzaville',
    title: 'GLB-Solar Brazzaville – your solar partner in Congo',
    lead: 'GLB-Solar (GERMANLINK BUSINESS SARLU) is a Congolese company based in Bacongo, Brazzaville, and a partner of the GLB platform. GLB-Solar supplies solar panels, batteries and inverters of German quality and handles everything: customs at the port, storage, delivery to your door and local service.',
    managerRole: 'Managing Director of GLB-Solar',
    managerCity: 'Brazzaville, Republic of Congo',
    photoAlt: 'Rebeca Bahoumina, Managing Director of GLB-Solar (GERMANLINK BUSINESS SARLU) in Brazzaville',
    btnWhatsapp: 'Message on WhatsApp',
    btnCall: 'Call',
    btnMail: 'Send an e-mail',
    productsTitle: 'Our solar products – delivered by GLB-Solar',
    productsLead: 'Choose the product that fits your needs. GLB-Solar delivers it to your door in Brazzaville and advises you locally.',
    productAlt: 'available from GLB-Solar in Brazzaville',
    btnOrder: 'View & order',
    btnOrderWa: 'Ask on WhatsApp',
    priceOnRequest: 'Price on request',
    waOrderMsg: 'Hello GLB-Solar, I am interested in:',
    shopTitle: 'All products in the GLB shop',
    shopText: 'Besides these three products, the GLB shop offers many more solar panels, battery storage systems, inverters, power stations and generators – priced in F CFA, delivered to Brazzaville and Kinshasa by GLB-Solar.',
    btnShop: 'View all products',
    tasksTitle: 'What GLB-Solar does for you',
    tasks: [
      { title: 'Customs & pickup', desc: 'Customs clearance and pickup of the goods at the port.' },
      { title: 'Storage', desc: 'Secure storage until delivery.' },
      { title: 'Delivery to you', desc: 'Delivery to each individual customer.' },
      { title: 'Final invoice', desc: 'One clear invoice including transport and taxes.' },
      { title: 'Advice & service', desc: 'A local contact, also after your purchase.' },
    ],
    flowTitle: 'How your order works',
    flow: [
      { who: 'You', what: 'order on the GLB platform' },
      { who: 'GermanLink Business (Germany)', what: 'buys, checks and loads the container' },
      { who: 'GLB-Solar (Congo)', what: 'takes over at the port, sends you the final invoice and delivers' },
    ],
    factsTitle: 'The company GLB-Solar',
    facts: [
      { label: 'Company', value: 'GERMANLINK BUSINESS SARLU' },
      { label: 'Trade name', value: 'GLB-Solar' },
      { label: 'Legal form', value: 'SARLU under Congolese law' },
      { label: 'Registered office', value: '336, rue Makita, Bacongo, Brazzaville' },
      { label: 'Management', value: 'Rebeca Bahoumina' },
      { label: 'RCCM', value: GLB_SOLAR_CONTACT.rccm },
    ],
    contactTitle: 'Contact GLB-Solar Brazzaville',
    contactNote: 'Questions about a product, your order, invoice or delivery? Contact GLB-Solar directly.',
    footerEyebrow: 'Your partner in Congo',
    footerTitle: 'Who is GLB-Solar?',
    footerText: 'GLB-Solar takes over your goods at the port, sends you the final invoice and delivers to your door.',
    footerMore: 'More about GLB-Solar',
    metaTitle: 'GLB-Solar Brazzaville – Solar panels & solar kits in Congo',
    metaDesc: 'GLB-Solar in Brazzaville: solar panels, batteries and inverters from Germany. Customs, delivery and local service. Phone/WhatsApp +242 06 789 55 09.',
  },
};

const useGlbSolarText = () => {
  const { language } = useLanguage();
  const lang: Lang = (['de', 'fr', 'ln', 'en'] as const).includes(language as Lang) ? (language as Lang) : 'fr';
  return { lang, tx: TEXT[lang] };
};

const C = {
  bg: '#0a1628',
  bgDeep: '#050c18',
  panel: 'rgba(255,255,255,0.03)',
  line: 'rgba(255,255,255,0.08)',
  text: '#f5f2eb',
  soft: '#c9d3dc',
  muted: '#8fa3b8',
  gold: '#F4B400',
  green: '#5dcaa5',
  whatsapp: '#25D366',
};

const btnBase: React.CSSProperties = {
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
  minHeight: 46, padding: '0.7rem 1.2rem', borderRadius: 4, fontWeight: 700,
  fontSize: '0.88rem', textDecoration: 'none',
};

const waLink = (message: string) =>
  `https://wa.me/${GLB_SOLAR_CONTACT.whatsappNumber}?text=${encodeURIComponent(message)}`;

// Foto mit Ersatzanzeige (Initialen), falls die Bilddatei noch fehlt
const ManagerPhoto: React.FC<{ alt: string; size?: number }> = ({ alt, size }) => {
  const [failed, setFailed] = useState(false);
  const style: React.CSSProperties = size
    ? { width: size, height: size, borderRadius: '50%', objectFit: 'cover', objectPosition: 'center top', flexShrink: 0 }
    // height: 'auto' ist nötig, sonst gilt das HTML-Attribut height={1000} und das Bild wird zu hoch und seitlich abgeschnitten
    : { width: '100%', height: 'auto', aspectRatio: '4 / 5', objectFit: 'cover', objectPosition: 'center top', borderRadius: 6, display: 'block' };
  if (failed) {
    return (
      <div aria-label={alt} style={{ ...style, background: '#13233d', display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.gold, fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: size ? size * 0.35 : '3rem' }}>
        RB
      </div>
    );
  }
  return (
    <img
      src={size ? GLB_SOLAR_AVATAR : GLB_SOLAR_PHOTO}
      alt={alt}
      title={alt}
      width={size ?? 800}
      height={size ?? 1000}
      loading={size ? 'lazy' : 'eager'}
      onError={() => setFailed(true)}
      style={style}
    />
  );
};

// Produktbild mit Ersatzanzeige (Sonnen-Symbol), falls die Bilddatei noch fehlt
const ProductImage: React.FC<{ src: string; alt: string }> = ({ src, alt }) => {
  const [failed, setFailed] = useState(!src);
  const style: React.CSSProperties = { width: '100%', height: 'auto', aspectRatio: '4 / 3', objectFit: 'contain', display: 'block', background: '#fff' };
  if (failed) {
    return (
      <div aria-label={alt} style={{ ...style, background: 'linear-gradient(135deg, #13233d, #0d1a2e)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Sun size={64} color={C.gold} />
      </div>
    );
  }
  return <img src={src} alt={alt} title={alt} width={800} height={600} loading="lazy" onError={() => setFailed(true)} style={style} />;
};

const ContactButtons: React.FC<{ tx: typeof TEXT['de'] }> = ({ tx }) => (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
    <a href={GLB_SOLAR_CONTACT.whatsappHref} target="_blank" rel="noopener noreferrer" style={{ ...btnBase, background: C.whatsapp, color: '#06210f' }}>
      <MessageCircle size={18} /> {tx.btnWhatsapp}
    </a>
    <a href={GLB_SOLAR_CONTACT.phoneHref} style={{ ...btnBase, background: 'transparent', color: C.text, border: `1px solid rgba(255,255,255,0.3)` }}>
      <Phone size={18} /> {tx.btnCall}
    </a>
    <a href={`mailto:${GLB_SOLAR_CONTACT.email}`} style={{ ...btnBase, background: 'transparent', color: C.text, border: `1px solid rgba(255,255,255,0.3)` }}>
      <Mail size={18} /> {tx.btnMail}
    </a>
  </div>
);

const ContactLines: React.FC = () => (
  <div style={{ display: 'grid', gap: '0.6rem', fontSize: '0.92rem' }}>
    <div style={{ display: 'flex', gap: '0.55rem', color: C.soft }}>
      <MapPin size={17} color={C.gold} style={{ flexShrink: 0, marginTop: 2 }} />
      <span>GLB-Solar · {GLB_SOLAR_CONTACT.street}, {GLB_SOLAR_CONTACT.district}<br />{GLB_SOLAR_CONTACT.city}, {GLB_SOLAR_CONTACT.country}</span>
    </div>
    <a href={GLB_SOLAR_CONTACT.phoneHref} style={{ display: 'flex', gap: '0.55rem', color: C.gold, textDecoration: 'none', fontWeight: 600 }}>
      <Phone size={17} style={{ flexShrink: 0, marginTop: 2 }} /> {GLB_SOLAR_CONTACT.phone} (Tél. & WhatsApp)
    </a>
    <a href={`mailto:${GLB_SOLAR_CONTACT.email}`} style={{ display: 'flex', gap: '0.55rem', color: C.gold, textDecoration: 'none' }}>
      <Mail size={17} style={{ flexShrink: 0, marginTop: 2 }} /> {GLB_SOLAR_CONTACT.email}
    </a>
  </div>
);

// ── Produktkarten ───────────────────────────────────────────────────────────
const ProductCards: React.FC<{
  lang: Lang; tx: typeof TEXT['de']; products: ShopProduct[]; loading: boolean; onOpen: (id: string) => void;
}> = ({ lang, tx, products, loading, onOpen }) => {
  const { formatPrice } = useLanguage() as unknown as { formatPrice?: (n: number) => string };
  const price = (n: number) => (n > 0 ? (formatPrice ? formatPrice(n) : `${n.toFixed(2)} €`) : tx.priceOnRequest);

  if (loading) {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.4rem' }}>
        {GLB_SOLAR_PRODUCT_PICKS.map((_, i) => (
          <div key={i} style={{ background: C.panel, border: `1px solid ${C.line}`, borderRadius: 8, minHeight: 420, opacity: 0.6 }} />
        ))}
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.4rem' }}>
      {products.map(p => {
        const name = pickText(p, 'name', lang);
        const desc = shorten(pickText(p, 'description', lang));
        const waHref = waLink(`${tx.waOrderMsg} ${name}`);
        return (
          <article key={p.id} style={{ background: C.panel, border: `1px solid ${C.line}`, borderRadius: 8, display: 'flex', flexDirection: 'column' }}>
            <button type="button" onClick={() => onOpen(p.id)} aria-label={name}
              style={{ all: 'unset', cursor: 'pointer', display: 'block', background: '#fff', borderRadius: '8px 8px 0 0', overflow: 'hidden' }}>
              <ProductImage src={p.image_url || ''} alt={`${name} – ${tx.productAlt}`} />
            </button>
            <div style={{ padding: '1.2rem', display: 'flex', flexDirection: 'column', gap: '0.6rem', flex: 1 }}>
              <h3 style={{ fontSize: '1.08rem', fontWeight: 800, margin: 0, lineHeight: 1.3 }}>
                <button type="button" onClick={() => onOpen(p.id)}
                  style={{ all: 'unset', cursor: 'pointer', color: C.text }}>{name}</button>
              </h3>
              <p style={{ color: C.soft, fontSize: '0.9rem', lineHeight: 1.55, margin: 0, flex: 1 }}>{desc}</p>
              <div style={{ color: C.gold, fontWeight: 800, fontSize: '1.15rem' }}>{price(p.sale_price)}</div>
              <div style={{ display: 'grid', gap: '0.5rem', marginTop: '0.3rem' }}>
                <button type="button" onClick={() => onOpen(p.id)} style={{ ...btnBase, background: C.gold, color: C.bg, border: 'none', cursor: 'pointer' }}>
                  <ShoppingCart size={18} /> {tx.btnOrder}
                </button>
                <a href={waHref} target="_blank" rel="noopener noreferrer" style={{ ...btnBase, background: 'transparent', color: C.text, border: `1px solid ${C.whatsapp}` }}>
                  <MessageCircle size={18} color={C.whatsapp} /> {tx.btnOrderWa}
                </a>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
};

// ── Kompakte Fußzeile für andere Seiten (z. B. Systemseite) ────────────────
export const GlbSolarFooter: React.FC = () => {
  const { tx } = useGlbSolarText();
  return (
    <footer style={{ padding: 'clamp(2rem,5vw,3.5rem) 4vw calc(90px + env(safe-area-inset-bottom, 0px))', background: C.bgDeep, borderTop: `2px solid ${C.gold}`, color: C.text }}>
      <div style={{ maxWidth: 1200, margin: '0 auto 1.6rem' }}>
        <img src={GLB_SOLAR_LOGO} alt="GLB-Solar Brazzaville Logo" width={900} height={198} loading="lazy" style={{ width: 160, height: 'auto', display: 'block' }} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem', maxWidth: 1200, margin: '0 auto', alignItems: 'start' }}>
        <div style={{ display: 'flex', gap: '1.1rem', alignItems: 'flex-start' }}>
          <ManagerPhoto alt={tx.photoAlt} size={84} />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: C.gold, marginBottom: '0.4rem' }}>{tx.footerEyebrow}</div>
            <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(1.3rem,2.2vw,1.7rem)', fontWeight: 900, margin: '0 0 0.5rem' }}>{tx.footerTitle}</h2>
            <p style={{ color: C.soft, lineHeight: 1.6, fontSize: '0.93rem', margin: '0 0 0.8rem' }}>{tx.footerText}</p>
            {/* Echter <a>-Link mit dem Markennamen im Text: wichtig, damit Google die Seite über andere Seiten findet */}
            <a href={GLB_SOLAR_PATH} style={{ color: C.gold, fontWeight: 700, fontSize: '0.88rem', textDecoration: 'none' }}>{tx.footerMore} →</a>
          </div>
        </div>
        <div style={{ background: C.panel, border: `1px solid ${C.line}`, borderRadius: 8, padding: '1.3rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 0.9rem' }}>{tx.contactTitle}</h3>
          <ContactLines />
          <a href={GLB_SOLAR_CONTACT.whatsappHref} target="_blank" rel="noopener noreferrer" style={{ ...btnBase, width: '100%', marginTop: '1rem', background: C.whatsapp, color: '#06210f' }}>
            <MessageCircle size={18} /> {tx.btnWhatsapp}
          </a>
        </div>
      </div>
    </footer>
  );
};

// ── SEO: Titel, Beschreibung, Vorschaubild und strukturierte Daten ─────────
const setMeta = (attr: 'name' | 'property', key: string, value: string) => {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el); }
  const prev = el.getAttribute('content');
  el.setAttribute('content', value);
  return () => { if (prev !== null) el!.setAttribute('content', prev); else el!.remove(); };
};

const useGlbSolarSeo = (lang: Lang, tx: typeof TEXT['de'], products: ShopProduct[]) => {
  useEffect(() => {
    const pageUrl = SITE_ORIGIN + GLB_SOLAR_PATH;
    const photoUrl = SITE_ORIGIN + GLB_SOLAR_PHOTO;
    const prevTitle = document.title;
    const prevLang = document.documentElement.lang;
    document.title = tx.metaTitle;
    document.documentElement.lang = lang;

    const restore = [
      setMeta('name', 'description', tx.metaDesc),
      setMeta('property', 'og:title', tx.metaTitle),
      setMeta('property', 'og:description', tx.metaDesc),
      setMeta('property', 'og:image', photoUrl),
      setMeta('property', 'og:url', pageUrl),
      setMeta('property', 'og:type', 'website'),
      setMeta('property', 'og:site_name', 'GLB-Solar Brazzaville'),
      setMeta('property', 'og:locale', lang === 'fr' ? 'fr_CG' : lang === 'de' ? 'de_DE' : lang === 'en' ? 'en_US' : 'ln_CG'),
    ];

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    const prevCanonical = canonical?.href ?? null;
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical); }
    canonical.href = pageUrl;

    const offers = products.map(p => ({
      '@type': 'Offer',
      url: pageUrl,
      availability: 'https://schema.org/InStock',
      areaServed: { '@type': 'Country', name: 'Republic of the Congo' },
      ...(p.sale_price > 0 ? { price: p.sale_price.toFixed(2), priceCurrency: 'EUR' } : {}),
      itemOffered: {
        '@type': 'Product',
        name: pickText(p, 'name', lang),
        description: shorten(pickText(p, 'description', lang), 300),
        ...(p.image_url ? { image: p.image_url } : {}),
      },
    }));

    const ld = document.createElement('script');
    ld.type = 'application/ld+json';
    ld.id = 'glb-solar-ld';
    ld.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      '@id': pageUrl + '#glb-solar',
      name: 'GLB-Solar',
      alternateName: ['GLB Solar', 'GLB-Solar Brazzaville', 'GLB Solar Brazzaville'],
      legalName: GLB_SOLAR_CONTACT.company,
      identifier: { '@type': 'PropertyValue', propertyID: 'RCCM', value: GLB_SOLAR_CONTACT.rccm },
      url: pageUrl,
      image: [photoUrl, SITE_ORIGIN + GLB_SOLAR_LOGO],
      logo: SITE_ORIGIN + GLB_SOLAR_LOGO_DARK,
      description: tx.metaDesc,
      telephone: '+242067895509',
      email: GLB_SOLAR_CONTACT.email,
      address: {
        '@type': 'PostalAddress',
        streetAddress: GLB_SOLAR_CONTACT.street,
        addressLocality: GLB_SOLAR_CONTACT.city,
        addressRegion: 'Bacongo',
        addressCountry: 'CG',
      },
      areaServed: { '@type': 'Country', name: 'Republic of the Congo' },
      knowsAbout: ['panneaux solaires', 'kits solaires', 'batteries lithium', 'onduleurs', 'énergie solaire Brazzaville'],
      // Hier später Links zu Google-Unternehmensprofil, Facebook usw. eintragen:
      sameAs: [] as string[],
      parentOrganization: { '@type': 'Organization', name: 'GermanLink Business GmbH i. G.', url: SITE_ORIGIN },
      makesOffer: offers,
      employee: {
        '@type': 'Person',
        name: GLB_SOLAR_CONTACT.manager,
        jobTitle: tx.managerRole,
        image: photoUrl,
        workLocation: { '@type': 'Place', name: 'Brazzaville' },
      },
    });
    document.getElementById('glb-solar-ld')?.remove();
    document.head.appendChild(ld);

    return () => {
      document.title = prevTitle;
      document.documentElement.lang = prevLang;
      restore.forEach(fn => fn());
      if (prevCanonical) canonical!.href = prevCanonical; else canonical!.remove();
      ld.remove();
    };
  }, [lang, tx, products]);
};

// ── Seite /glb-solar ──────────────────────────────────────────────────────
export const GlbSolarPage: React.FC<{ onBack?: () => void }> = ({ onBack }) => {
  const { lang, tx } = useGlbSolarText();
  const { products, loading } = useGlbSolarProducts();
  const [openProductId, setOpenProductId] = useState<string | null>(null);
  useGlbSolarSeo(lang, tx, products);

  const h2: React.CSSProperties = { fontFamily: 'Georgia, serif', fontSize: 'clamp(1.4rem,2.6vw,2rem)', fontWeight: 900, margin: '0 0 1.4rem' };
  const section: React.CSSProperties = { padding: 'clamp(2rem,5vw,3.5rem) 4vw', borderTop: `1px solid ${C.line}` };
  const inner: React.CSSProperties = { maxWidth: 1200, margin: '0 auto' };

  return (
    <div style={{ minHeight: '100vh', background: C.bg, color: C.text, fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif' }}>
      <style>{`
        .glbs-hero { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); gap: clamp(1.5rem, 4vw, 3.5rem); align-items: center; }
        @media (max-width: 820px) { .glbs-hero { grid-template-columns: 1fr; } }
      `}</style>

      {onBack && (
        <div style={{ padding: '1.2rem 4vw 0' }}>
          <button onClick={onBack} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: 'transparent', border: 'none', color: C.muted, cursor: 'pointer', fontSize: '0.9rem', padding: '0.4rem 0' }}>
            <ArrowLeft size={18} /> {tx.back}
          </button>
        </div>
      )}

      {/* Hero mit Foto der Geschäftsführerin */}
      <header style={{ padding: 'clamp(1.5rem,4vw,3rem) 4vw clamp(2rem,5vw,3.5rem)' }}>
        <div className="glbs-hero" style={inner}>
          <div>
            <img src={GLB_SOLAR_LOGO} alt="GLB-Solar Brazzaville Logo – GERMANLINK BUSINESS SARLU" width={900} height={198}
              style={{ width: 'clamp(170px, 26vw, 260px)', height: 'auto', display: 'block', marginBottom: '1.4rem' }} />
            <div style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: C.gold, marginBottom: '0.8rem' }}>{tx.eyebrow}</div>
            <h1 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(2rem,5vw,3.4rem)', fontWeight: 900, lineHeight: 1.08, margin: '0 0 1.1rem' }}>{tx.title}</h1>
            <p style={{ color: C.soft, fontSize: 'clamp(1rem,1.4vw,1.12rem)', lineHeight: 1.7, margin: '0 0 1.6rem', maxWidth: 620 }}>{tx.lead}</p>
            <ContactButtons tx={tx} />
          </div>
          <figure style={{ margin: 0, maxWidth: 420, width: '100%', justifySelf: 'center' }}>
            <ManagerPhoto alt={tx.photoAlt} />
            <figcaption style={{ marginTop: '0.9rem' }}>
              <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>{GLB_SOLAR_CONTACT.manager}</div>
              <div style={{ color: C.gold, fontSize: '0.9rem', fontWeight: 600 }}>{tx.managerRole}</div>
              <div style={{ color: C.muted, fontSize: '0.85rem' }}>{tx.managerCity}</div>
            </figcaption>
          </figure>
        </div>
      </header>

      {/* Produkte – direkt nach dem Hero, damit Besucher sofort kaufen können */}
      <section id="produits" style={{ ...section, background: '#071020' }}>
        <div style={inner}>
          <h2 style={{ ...h2, marginBottom: '0.6rem' }}>{tx.productsTitle}</h2>
          <p style={{ color: C.soft, lineHeight: 1.6, margin: '0 0 1.6rem', maxWidth: 680 }}>{tx.productsLead}</p>
          <ProductCards lang={lang} tx={tx} products={products} loading={loading} onOpen={setOpenProductId} />
          {/* Hinweis + Link auf die Shop-Übersicht mit allen Produkten */}
          <div style={{ marginTop: '2rem', padding: '1.5rem', border: `1px solid ${C.gold}`, borderRadius: 8, display: 'flex', flexWrap: 'wrap', gap: '1.2rem', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ flex: '1 1 380px' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: '0 0 0.4rem' }}>{tx.shopTitle}</h3>
              <p style={{ color: C.soft, fontSize: '0.92rem', lineHeight: 1.6, margin: 0 }}>{tx.shopText}</p>
            </div>
            <a href={GLB_SHOP_PATH} style={{ ...btnBase, background: C.gold, color: C.bg }}>
              <ShoppingCart size={18} /> {tx.btnShop} →
            </a>
          </div>
        </div>
      </section>

      {/* Aufgaben */}
      <section style={section}>
        <div style={inner}>
          <h2 style={h2}>{tx.tasksTitle}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1.2rem' }}>
            {tx.tasks.map((task, i) => (
              <div key={task.title} style={{ background: C.panel, border: `1px solid ${C.line}`, borderRadius: 8, padding: '1.2rem' }}>
                <div style={{ fontFamily: 'Georgia, serif', fontWeight: 900, color: C.gold, marginBottom: '0.4rem' }}>{`0${i + 1}`}</div>
                <h3 style={{ fontSize: '1.02rem', fontWeight: 700, margin: '0 0 0.35rem' }}>{task.title}</h3>
                <p style={{ color: C.soft, fontSize: '0.9rem', lineHeight: 1.55, margin: 0 }}>{task.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Ablauf */}
      <section style={{ ...section, background: '#071020' }}>
        <div style={inner}>
          <h2 style={h2}>{tx.flowTitle}</h2>
          <ol style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.9rem', maxWidth: 760 }}>
            {tx.flow.map((step, i) => (
              <li key={step.who} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                <span style={{ width: 34, height: 34, borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: i === 2 ? C.gold : 'rgba(255,255,255,0.08)', color: i === 2 ? C.bg : C.text, fontWeight: 800 }}>{i + 1}</span>
                <span style={{ paddingTop: 5, lineHeight: 1.55 }}>
                  <strong>{step.who}</strong> <span style={{ color: C.soft }}>{step.what}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Unternehmen + Kontakt */}
      <section style={{ ...section, paddingBottom: 'calc(90px + env(safe-area-inset-bottom, 0px))' }}>
        <div style={{ ...inner, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', alignItems: 'start' }}>
          <div>
            <h2 style={h2}>{tx.factsTitle}</h2>
            <dl style={{ margin: 0, display: 'grid', gap: '0.7rem' }}>
              {tx.facts.map(f => (
                <div key={f.label} style={{ display: 'grid', gridTemplateColumns: 'minmax(120px, 0.8fr) 1.2fr', gap: '0.8rem', paddingBottom: '0.7rem', borderBottom: `1px solid ${C.line}` }}>
                  <dt style={{ color: C.muted, fontSize: '0.88rem' }}>{f.label}</dt>
                  <dd style={{ margin: 0, fontSize: '0.92rem' }}>{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div style={{ background: C.panel, border: `1px solid ${C.line}`, borderRadius: 8, padding: '1.5rem' }}>
            <h2 style={{ ...h2, fontSize: '1.3rem', marginBottom: '0.5rem' }}>{tx.contactTitle}</h2>
            <p style={{ color: C.muted, fontSize: '0.88rem', lineHeight: 1.55, margin: '0 0 1.1rem' }}>{tx.contactNote}</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', marginBottom: '1.1rem' }}>
              <ManagerPhoto alt={tx.photoAlt} size={56} />
              <div>
                <div style={{ fontWeight: 700 }}>{GLB_SOLAR_CONTACT.manager}</div>
                <div style={{ color: C.gold, fontSize: '0.85rem' }}>{tx.managerRole}</div>
              </div>
            </div>
            <ContactLines />
            <div style={{ marginTop: '1.2rem' }}>
              <ContactButtons tx={tx} />
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: '1.2rem 0 0', display: 'grid', gap: '0.4rem' }}>
              {tx.tasks.slice(0, 3).map(task => (
                <li key={task.title} style={{ display: 'flex', gap: '0.45rem', fontSize: '0.85rem', color: C.soft }}>
                  <Check size={15} color={C.green} style={{ flexShrink: 0, marginTop: 2 }} /> {task.title}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Produktfenster wie im Shop: Details, Bilder, „Commander“ */}
      {openProductId && (
        <ProductDetail productId={openProductId} onClose={() => setOpenProductId(null)} />
      )}
    </div>
  );
};

export default GlbSolarPage;

