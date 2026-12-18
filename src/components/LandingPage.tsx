import React, { useState, useEffect, useRef } from 'react';
import {
  X, ChevronDown, Search, ShoppingCart, Globe, ArrowRight,
  ShieldCheck, Handshake, Truck, Headphones, Sun, Tractor, Snowflake, Wrench,
} from 'lucide-react';
import { setPendingCategory, setPendingProduct } from '../lib/pendingCategory';
import { supabase } from '../lib/supabase';

// ─── Produkte für „Nouveautés" ────────────────────────────────────────────────
// Kommen direkt aus der Tabelle `products`: die neuesten verfügbaren Produkte,
// mit denselben Regeln wie im Katalog (ProductCatalog.tsx).
interface NewProduct {
  id: string;
  name: string;
  name_de?: string | null;
  name_fr?: string | null;
  name_ln?: string | null;
  sale_price: number | null;
  image_url: string | null;
}
const NEW_PRODUCTS_LIMIT = 8;

interface LandingPageProps {
  onGetStarted: () => void;
  onNavigate?: (view: string) => void;
}

type Language = 'de' | 'fr' | 'ln' | 'en';

// Bild im Hero (rechts, hinter der gelben Schräge).
const SOLAR_PILOT_PHOTO = '/glb-solar/startseite.jpg';

// Bilder der vier Kategorie-Kacheln. Fehlt ein Bild, bleibt eine farbige Fläche.
const CATEGORY_IMAGES = [
  '/categories/solaire-energie.png',
  '/categories/agriculture.png',
  '/categories/refrigeration.png',
  '/categories/outils-machines.png',
];
const CATEGORY_TINTS = ['#DCE6F2', '#DDEBDD', '#E2EEF4', '#EFE8DA'];
const CATEGORY_ICONS = [Sun, Tractor, Snowflake, Wrench];

// Name der Kategorie, wie er in der Datenbank steht (name_fr).
// Darüber findet die Kategorieseite die richtige Kategorie-ID.
const CATEGORY_KEYS = [
  'Solaire & Énergie',
  'Agriculture & Agrotechnique',
  'Réfrigération & Équipement de marché',
  'Outils & Machines',
];

// Seiten der App (wie '#system' für GLB Solar)
const VIEW_CATEGORIES = 'dashboard';   // Kategorieseite mit Produkten
const VIEW_OCCASION = 'marketplace';   // Occasion d'Europe → /#marketplace

const LANG_LABELS: Record<Language, string> = { fr: 'Français', de: 'Deutsch', ln: 'Lingala', en: 'English' };

const translations = {
  de: {
    nav: { home: 'Start', products: 'Produkte', occasion: 'Gebraucht aus Europa', solar: 'GLB Solar', partner: 'Partner werden', help: 'Hilfe', search: 'Produkt suchen…', cart: 'Warenkorb', language: 'Sprache' },
    hero: {
      title: 'Produkte aus Deutschland.',
      titleAccent: 'Direkt in den Kongo.',
      subtitle: 'Mehr als ein Lieferant. Ihr Handelspartner zwischen Deutschland und dem Kongo.',
      text: 'Von der Beschaffung bis zur Lieferung verbindet GLB deutsche Lieferanten mit dem kongolesischen Markt.',
      btnProducts: 'Produkte entdecken',
      btnSolar: 'Solarsysteme ansehen',
      photoAlt: 'GLB-Solarsystem',
      btn1: 'Produkte kaufen',
      btn2: 'Produkte verkaufen',
      btn3: 'Container versenden',
    },
    categories: {
      title: 'Unsere Kategorien',
      see: 'Produkte ansehen',
      items: ['Solar & Energie', 'Landwirtschaft & Agrartechnik', 'Kühlung & Marktausstattung', 'Werkzeuge & Maschinen'],
    },
    news: { title: 'Neuheiten', seeAll: 'Alle Neuheiten ansehen', badge: 'Neu', from: 'Ab', onRequest: 'Preis auf Anfrage', view: 'Produkt ansehen' },
    trust: ['Auswahl aus Deutschland & Europa', 'Neu & geprüfte Gebrauchtware', 'Lieferung nach Afrika', 'GLB-Kundenservice'],
    energyDay: {
      badge: 'Sonderevent',
      title: 'GLB Energy Day',
      subtitle: 'Erleben Sie live unser neues Solarsystem — jetzt Produktbroschüre ansehen',
      cta: 'Broschüre ansehen',
      close: 'Schließen',
    },
    platform: {
      tag: 'Die Mission von GLB',
      title: 'Eine Brücke produziert nichts. Sie macht alles möglich.',
      text: 'GermanLink Business (GLB) verbindet deutsches Know-how mit denen, die Afrika aufbauen. Jedes gelieferte System ist ein weiterer Stein: eine Werkstatt, die läuft, eine beleuchtete Schule, ein Geschäft, das geöffnet bleibt.',
      text2: 'Wir liefern nicht nur Produkte. Wir verbinden Märkte und begleiten Projekte.',
      commitmentsTag: 'Unsere Verpflichtungen',
      partnersTag: 'Unsere lokalen Partner',
      commitments: [
        { label: '01 · Unsere Lösungen', title: 'Lösungen für den kongolesischen Markt.', desc: 'Produkte, Geräte und Technologien aus Deutschland, von der Beschaffung bis zur Logistik.' },
        { label: '02 · Deutsche Unternehmen', title: 'Zugang zum kongolesischen Markt.', desc: 'Neue Absatzmärkte und dauerhafte Handelsbeziehungen.' },
        { label: '03 · Kunden im Kongo', title: 'Deutschland in Ihrer Reichweite.', desc: 'Eine strukturierte Bestellung und Begleitung vor Ort bis zur Übergabe der Produkte.' },
        { label: '04 · Partnerschaften', title: 'Gemeinsam neue Chancen schaffen.', desc: 'Ein Netzwerk aus Handels-, Logistik-, Technik- und Finanzpartnern für ein nachhaltiges, transparentes Modell.' },
      ],
      active: 'Aktiv',
      soon: 'Demnächst',
      partners: [
        { title: 'GLB Solar', desc: 'Energielösungen. Partner: GLB-Solar.' },
        { title: 'GLB Pneus', desc: 'Öffnet, sobald ein Partner feststeht.' },
        { title: 'GLB Agricoles', desc: 'Öffnet, sobald ein Partner feststeht.' },
      ],
      partnerLine: 'Partner im Kongo: GLB-Solar',
    },
    cta: { btn3: 'Kontakt aufnehmen' },
    footer: {
      tagline: 'Produkte aus Deutschland für den Kongo',
      contact: 'Kontakt',
      agb: 'AGB & Lieferbedingungen',
      how: 'So funktioniert GLB',
      about: 'Über GLB',
      copyright: '2026 GermanBusiness Link GmbH i. G.',
    },
  },
  fr: {
    nav: { home: 'Accueil', products: 'Produits', occasion: "Occasion d'Europe", solar: 'GLB Solar', partner: 'Devenir partenaire', help: 'Aide', search: 'Rechercher un produit…', cart: 'Panier', language: 'Langue' },
    hero: {
      title: 'Produits d’Allemagne.',
      titleAccent: 'Directement au Congo.',
      subtitle: "Bien plus qu'un fournisseur. Votre partenaire commercial entre l'Allemagne et le Congo.",
      text: "De l'approvisionnement à la livraison, GLB relie les fournisseurs allemands au marché congolais.",
      btnProducts: 'Découvrir les produits',
      btnSolar: 'Voir les systèmes solaires',
      photoAlt: 'Système solaire GLB',
      btn1: 'Acheter des produits',
      btn2: 'Vendre des produits',
      btn3: 'Expédier un colis',
    },
    categories: {
      title: 'Explorez nos catégories',
      see: 'Voir les produits',
      items: ['Solaire & Énergie', 'Agriculture & Agrotechnique', 'Réfrigération & Équipement de marché', 'Outils & Machines'],
    },
    news: { title: 'Nouveautés', seeAll: 'Voir toutes les nouveautés', badge: 'Nouveau', from: 'À partir de', onRequest: 'Prix sur demande', view: 'Voir le produit' },
    trust: ['Sélection Allemagne & Europe', 'Neuf & Occasion contrôlée', "Livraison vers l'Afrique", 'Assistance GLB'],
    energyDay: {
      badge: 'Événement spécial',
      title: 'GLB Energy Day',
      subtitle: 'Découvrez en direct notre nouveau système solaire — voir la brochure produit',
      cta: 'Voir la brochure',
      close: 'Fermer',
    },
    platform: {
      tag: 'La mission de GLB',
      title: 'Un pont ne produit rien. Il rend tout possible.',
      text: "GermanLink Business (GLB) relie le savoir-faire allemand à ceux qui construisent l'Afrique. Chaque système livré est une pierre de plus : un atelier qui tourne, une école éclairée, un commerce qui reste ouvert.",
      text2: 'Nous ne livrons pas seulement des produits. Nous connectons des marchés et accompagnons des projets.',
      commitmentsTag: 'Nos engagements',
      partnersTag: 'Nos partenaires locaux',
      commitments: [
        { label: '01 · Nos solutions', title: 'Des solutions adaptées au marché congolais.', desc: "Produits, équipements et technologies d'Allemagne, de l'approvisionnement à la logistique." },
        { label: '02 · Entreprises allemandes', title: 'Un accès au marché congolais.', desc: 'De nouveaux débouchés et des relations commerciales durables.' },
        { label: '03 · Clients au Congo', title: "L'Allemagne à votre portée.", desc: "Une commande structurée et un accompagnement local jusqu'à la remise des produits." },
        { label: '04 · Partenariats', title: 'Construisons ensemble de nouvelles opportunités.', desc: 'Un réseau de partenaires commerciaux, logistiques, techniques et financiers, pour un modèle durable et transparent.' },
      ],
      active: 'Actif',
      soon: 'À venir',
      partners: [
        { title: 'GLB Solar', desc: "Solutions d'énergie. Partenaire : GLB-Solar." },
        { title: 'GLB Pneus', desc: "Ouvert dès qu'un partenaire est confirmé." },
        { title: 'GLB Agricoles', desc: "Ouvert dès qu'un partenaire est confirmé." },
      ],
      partnerLine: 'Partenaire au Congo : GLB-Solar',
    },
    cta: { btn3: 'Nous contacter' },
    footer: {
      tagline: 'Des produits d’Allemagne pour le Congo',
      contact: 'Contact',
      agb: 'CGV & Conditions de livraison',
      how: 'Comment fonctionne GLB',
      about: 'À propos de GLB',
      copyright: '2026 GermanBusiness Link GmbH i. G.',
    },
  },
  ln: {
    nav: { home: 'Ebandeli', products: 'Biloko', occasion: 'Occasion ya Europe', solar: 'GLB Solar', partner: 'Koma partenaire', help: 'Lisalisi', search: 'Luka eloko…', cart: 'Panier', language: 'Monoko' },
    hero: {
      title: 'Biloko ya Allemagne.',
      titleAccent: 'Directement na Congo.',
      subtitle: 'Koleka fournisseur. Partenaire na yo ya mombongo kati na Allemagne mpe Congo.',
      text: 'Banda achat tii livraison, GLB ekangisaka ba fournisseurs ya Allemagne na zando ya Congo.',
      btnProducts: 'Tala biloko',
      btnSolar: 'Tala ba système solaire',
      photoAlt: 'Système solaire ya GLB',
      btn1: 'Somba biloko',
      btn2: 'Teka biloko',
      btn3: 'Tinda colis',
    },
    categories: {
      title: 'Tala ba catégories na biso',
      see: 'Tala biloko',
      items: ['Solaire & Énergie', 'Bilanga & Agrotechnique', 'Frigo & Biloko ya zando', 'Bisaleli & Machines'],
    },
    news: { title: 'Biloko ya sika', seeAll: 'Tala biloko nyonso ya sika', badge: 'Ya sika', from: 'Kobanda', onRequest: 'Ntalo na demande', view: 'Tala eloko' },
    trust: ['Eponami na Allemagne & Europe', 'Ya sika & Occasion etalami', 'Livraison na Afrique', 'Lisalisi ya GLB'],
    energyDay: {
      badge: 'Événement ya spéciale',
      title: 'GLB Energy Day',
      subtitle: 'Mona na vivo système solaire ya sika na biso — tala brochure ya produit',
      cta: 'Tala brochure',
      close: 'Kanga',
    },
    platform: {
      tag: 'Mission ya GLB',
      title: 'Pont esalaka eloko te. Esalaka ete nyonso ekoka kosalema.',
      text: 'GermanLink Business (GLB) ekangisaka mayele ya Allemagne na baoyo bazali kotonga Afrique. Système moko na moko oyo tokabi ezali libanga moko lisusu: atelier oyo ezali kosala, eteyelo oyo ezali na lumière, commerce oyo etikali polele.',
      text2: 'Tozali kaka kotinda biloko te. Tokangisaka ba zando mpe tosungaka ba projets.',
      commitmentsTag: 'Bilaka na biso',
      partnersTag: 'Ba partenaires na biso na mboka',
      commitments: [
        { label: '01 · Ba solutions na biso', title: 'Ba solutions oyo ekoki na zando ya Congo.', desc: 'Biloko, bisaleli mpe ba technologies ya Allemagne, banda achat tii logistique.' },
        { label: '02 · Ba entreprises ya Allemagne', title: 'Nzela ya kokota na zando ya Congo.', desc: 'Ba zando ya sika mpe boyokani ya mombongo oyo ewumelaka.' },
        { label: '03 · Ba clients na Congo', title: 'Allemagne pene na yo.', desc: 'Commande oyo ebongisami malamu mpe lisalisi na mboka tii ozwa biloko na yo.' },
        { label: '04 · Ba partenariats', title: 'Totonga elongo ba opportunités ya sika.', desc: 'Réseau ya ba partenaires ya mombongo, logistique, technique mpe finance pona modèle ya sembo mpe oyo ewumelaka.' },
      ],
      active: 'Ezali kosala',
      soon: 'Ekoya',
      partners: [
        { title: 'GLB Solar', desc: 'Ba solutions ya énergie. Partenaire: GLB-Solar.' },
        { title: 'GLB Pneus', desc: 'Ekofungwama soki partenaire andimami.' },
        { title: 'GLB Agricoles', desc: 'Ekofungwama soki partenaire andimami.' },
      ],
      partnerLine: 'Partenaire na Congo: GLB-Solar',
    },
    cta: { btn3: 'Samba biso' },
    footer: {
      tagline: 'Biloko ya Allemagne pona Congo',
      contact: 'Contact',
      agb: 'Mibeko ya vente & livraison',
      how: 'Ndenge GLB esalaka',
      about: 'Biso GLB',
      copyright: '2026 GermanBusiness Link GmbH i. G.',
    },
  },
  en: {
    nav: { home: 'Home', products: 'Products', occasion: 'Used from Europe', solar: 'GLB Solar', partner: 'Become a partner', help: 'Help', search: 'Search for a product…', cart: 'Cart', language: 'Language' },
    hero: {
      title: 'Products from Germany.',
      titleAccent: 'Direct to the Congo.',
      subtitle: 'More than a supplier. Your trading partner between Germany and the Congo.',
      text: 'From sourcing to delivery, GLB connects German suppliers with the Congolese market.',
      btnProducts: 'Discover products',
      btnSolar: 'See the solar systems',
      photoAlt: 'GLB solar system',
      btn1: 'Buy products',
      btn2: 'Sell products',
      btn3: 'Ship a container',
    },
    categories: {
      title: 'Explore our categories',
      see: 'See products',
      items: ['Solar & Energy', 'Agriculture & Agritech', 'Refrigeration & Market Equipment', 'Tools & Machines'],
    },
    news: { title: 'New arrivals', seeAll: 'See all new arrivals', badge: 'New', from: 'From', onRequest: 'Price on request', view: 'View product' },
    trust: ['Selected in Germany & Europe', 'New & inspected used', 'Delivery to Africa', 'GLB support'],
    energyDay: {
      badge: 'Special event',
      title: 'GLB Energy Day',
      subtitle: 'See our new solar system live — view the product brochure now',
      cta: 'View brochure',
      close: 'Close',
    },
    platform: {
      tag: 'The GLB mission',
      title: 'A bridge produces nothing. It makes everything possible.',
      text: 'GermanLink Business (GLB) connects German know-how with the people building Africa. Every system delivered is one more stone: a workshop that keeps running, a school that stays lit, a shop that stays open.',
      text2: "We don't just deliver products. We connect markets and support projects.",
      commitmentsTag: 'Our commitments',
      partnersTag: 'Our local partners',
      commitments: [
        { label: '01 · Our solutions', title: 'Solutions built for the Congolese market.', desc: 'Products, equipment and technology from Germany, from sourcing to logistics.' },
        { label: '02 · German companies', title: 'Access to the Congolese market.', desc: 'New sales opportunities and lasting trade relationships.' },
        { label: '03 · Customers in the Congo', title: 'Germany within your reach.', desc: 'A structured ordering process and local support until your products are handed over.' },
        { label: '04 · Partnerships', title: "Let's build new opportunities together.", desc: 'A network of commercial, logistics, technical and financial partners for a sustainable, transparent model.' },
      ],
      active: 'Active',
      soon: 'Coming soon',
      partners: [
        { title: 'GLB Solar', desc: 'Energy solutions. Partner: GLB-Solar.' },
        { title: 'GLB Pneus', desc: 'Opens as soon as a partner is confirmed.' },
        { title: 'GLB Agricoles', desc: 'Opens as soon as a partner is confirmed.' },
      ],
      partnerLine: 'Partner in the Congo: GLB-Solar',
    },
    cta: { btn3: 'Get in touch' },
    footer: {
      tagline: 'Products from Germany for the Congo',
      contact: 'Contact',
      agb: 'Terms & delivery conditions',
      how: 'How GLB works',
      about: 'About GLB',
      copyright: '2026 GermanBusiness Link GmbH i. G.',
    },
  },
};

// ─── Farben ───────────────────────────────────────────────────────────────────
const NAVY = '#0B1F3A';
const YELLOW = '#F4B400';
const LIGHT = '#F6F8FB';

// Responsive Regeln: Desktop 4 Spalten, Handy 2 Spalten.
const css = `
.glb-root a, .glb-root button { font-family: inherit; }
.glb-hrow { max-width: 1440px; margin: 0 auto; padding: 12px 4vw; display: flex; flex-wrap: wrap; align-items: center; gap: 12px 28px; }
.glb-nav { flex: 1 1 520px; min-width: 0; display: flex; gap: 26px; overflow-x: auto; scrollbar-width: none; }
.glb-nav::-webkit-scrollbar { display: none; }
.glb-nav button { background: none; border: 0; border-bottom: 3px solid transparent; color: #fff; font-size: 15px; font-weight: 500; white-space: nowrap; padding: 10px 0; cursor: pointer; }
.glb-nav button:hover { color: ${YELLOW}; }
.glb-g4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
.glb-g3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
.glb-hero-img { position: absolute; top: 0; right: 0; bottom: 0; width: 54%; height: 100%; object-fit: cover; clip-path: polygon(14% 0, 100% 0, 100% 100%, 0 100%); background: #1A3358; }
.glb-hero-stripe { position: absolute; top: 0; bottom: 0; right: 54%; width: 12px; margin-right: -7.5%; background: ${YELLOW}; transform: skewX(-22deg); }
.glb-pc { display: flex; gap: 16px; text-align: left; background: #fff; border: 1px solid #E3E8F0; border-radius: 12px; padding: 16px; cursor: pointer; color: ${NAVY}; font: inherit; }
.glb-pc:hover { border-color: ${YELLOW}; }
.glb-pim { position: relative; flex: 0 0 36%; }
.glb-cat { display: block; width: 100%; padding: 0; border: 0; border-radius: 10px; overflow: hidden; background: ${NAVY}; cursor: pointer; text-align: left; font: inherit; }
.glb-cat:hover .glb-cl { color: #FFD257; }
.glb-cb { display: flex; align-items: center; gap: 10px; padding: 14px 16px; color: #fff; }
.glb-lang-menu { position: absolute; right: 0; top: 46px; z-index: 120; min-width: 160px; background: #fff; border-radius: 10px; box-shadow: 0 8px 24px rgba(0,0,0,0.25); padding: 6px; display: flex; flex-direction: column; }
.glb-lang-menu button { text-align: left; padding: 10px 12px; border: 0; background: none; color: ${NAVY}; font-size: 15px; border-radius: 6px; cursor: pointer; }
.glb-lang-menu button:hover { background: #F1F4F8; }
@media (max-width: 760px) {
  .glb-hrow { column-gap: 12px; padding: 10px 16px; }
  .glb-logo { padding-right: 0 !important; border-right: 0 !important; }
  .glb-logo-sub { display: none !important; }
  .glb-lang { margin-left: auto; }
  .glb-nav { flex-basis: 100%; order: 3; }
  .glb-search { flex-basis: 100% !important; order: 4; }
  .glb-g4, .glb-g3 { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .glb-hero-img { position: relative; width: 100%; height: auto; aspect-ratio: 16 / 9; clip-path: none; display: block; }
  .glb-hero-stripe { display: none; }
  .glb-hero-pad { padding: 24px 16px 28px !important; }
  .glb-pc { flex-direction: column; gap: 10px; padding: 10px; }
  .glb-pim { flex: none; width: 100%; }
  .glb-price { font-size: 16px !important; }
  .glb-cb { flex-wrap: wrap; padding: 10px; gap: 4px 8px; }
  .glb-cn { font-size: 14px !important; flex: 1 1 calc(100% - 40px) !important; }
  .glb-cl { font-size: 12px !important; }
  .glb-tb { font-size: 14px !important; justify-content: flex-start !important; gap: 8px !important; }
  .glb-h2 { font-size: 24px !important; }
  .glb-eg { font-size: 17px !important; }
  .glb-partner { padding: 1rem !important; }
}
`;

export const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted, onNavigate }) => {
  const go = (view: string) => {
    if (onNavigate) {
      onGetStarted();
      setTimeout(() => onNavigate(view), 0);
    } else {
      onGetStarted();
    }
  };

  const [language, setLanguage] = useState<Language>('fr');
  const [showBrochure, setShowBrochure] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [query, setQuery] = useState('');
  const langRef = useRef<HTMLDivElement>(null);
  const [newProducts, setNewProducts] = useState<NewProduct[]>([]);
  const [newLoading, setNewLoading] = useState(true);
  const BROCHURE_PAGE_COUNT = 10;

  useEffect(() => {
    const saved = localStorage.getItem('germanlink_language') as Language;
    if (saved && ['de', 'fr', 'ln', 'en'].includes(saved)) setLanguage(saved);
  }, []);

  // Neueste verfügbare Produkte laden (wie im Katalog: ohne „Occasion d'Europe")
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data, error } = await supabase
          .from('products')
          .select('id, name, name_de, name_fr, name_ln, sale_price, image_url')
          .eq('stock_status', 'available')
          .or('product_segment.is.null,product_segment.neq.occasion_europe')
          .order('created_at', { ascending: false })
          .limit(NEW_PRODUCTS_LIMIT);
        if (error) throw error;
        if (!cancelled) setNewProducts((data as NewProduct[]) || []);
      } catch (error) {
        console.error('Error fetching new products:', error);
      } finally {
        if (!cancelled) setNewLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  // Sprachmenü schließen, wenn außerhalb geklickt wird
  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) setLangOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const changeLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('germanlink_language', lang);
    setLangOpen(false);
  };

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Suchbegriff für die Produktseite merken; dort mit localStorage.getItem('glb_search') auslesen.
    localStorage.setItem('glb_search', query.trim());
    go('dashboard');
  };

  // Kategorie merken und Kategorieseite öffnen: dort wird sie direkt ausgewählt
  const openCategory = (index: number) => {
    setPendingCategory(CATEGORY_KEYS[index]);
    go(VIEW_CATEGORIES);
  };

  // Produkt merken und Katalog öffnen: dort öffnet sich direkt die Produktdetailseite
  const openProduct = (id: string) => {
    setPendingProduct(id);
    go(VIEW_CATEGORIES);
  };

  const t = translations[language];
  const productName = (p: NewProduct): string =>
    (language === 'de' ? p.name_de : language === 'fr' ? p.name_fr : language === 'ln' ? p.name_ln : null) || p.name;
  const priceFmt = new Intl.NumberFormat(language === 'en' ? 'en-GB' : language === 'de' ? 'de-DE' : 'fr-FR', { maximumFractionDigits: 0 });

  const yellowBtn: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: 8, minHeight: 50, padding: '0 24px', background: YELLOW, color: NAVY, fontWeight: 700, fontSize: 16, border: 'none', borderRadius: 8, cursor: 'pointer' };
  const sectionTitleBar = <div style={{ width: 84, height: 5, background: YELLOW, borderRadius: 3, margin: '10px 0 18px' }} />;

  return (
    <div className="glb-root" style={{ fontFamily: "'DM Sans', 'Segoe UI', sans-serif", background: '#0a1628', color: '#f5f2eb', overflowX: 'clip' }}>
      <style>{css}</style>

      {/* ── HEADER (bleibt beim Scrollen oben) ───────────────────────────────── */}
      <header style={{ position: 'sticky', top: 0, zIndex: 100, background: NAVY, borderBottom: '1px solid rgba(255,255,255,0.08)', boxShadow: '0 2px 12px rgba(0,0,0,0.25)' }}>
        <div className="glb-hrow">
          <button
            className="glb-logo"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'none', border: 0, borderRight: '1px solid rgba(255,255,255,0.15)', paddingRight: 24, cursor: 'pointer' }}
          >
            <img src="/glb-icon-white.png" alt="GLB" style={{ width: 40, height: 40, flexShrink: 0 }} />
            <span style={{ display: 'flex', flexDirection: 'column', textAlign: 'left', lineHeight: 1.15 }}>
              <span style={{ fontSize: 22, fontWeight: 900, color: '#fff' }}>GLB</span>
              <span className="glb-logo-sub" style={{ fontSize: 13, fontWeight: 700, color: YELLOW }}>GermanLink Business</span>
            </span>
          </button>

          <nav className="glb-nav" aria-label="Menu">
            <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} style={{ color: YELLOW, borderBottomColor: YELLOW }}>{t.nav.home}</button>
            <button onClick={() => go(VIEW_CATEGORIES)}>{t.nav.products}</button>
            <button onClick={() => go(VIEW_OCCASION)}>{t.nav.occasion}</button>
            <button onClick={() => go('system')}>{t.nav.solar}</button>
            <button onClick={() => go('seller')}>{t.nav.partner}</button>
          </nav>

          {/* Sprache: nur die gewählte anzeigen */}
          <div ref={langRef} className="glb-lang" style={{ position: 'relative' }}>
            <button
              onClick={() => setLangOpen(o => !o)}
              aria-label={`${t.nav.language} : ${LANG_LABELS[language]}`}
              aria-expanded={langOpen}
              style={{ display: 'flex', alignItems: 'center', gap: 6, minHeight: 40, padding: '0 14px', background: '#16213A', border: '1px solid #2A3A58', borderRadius: 999, color: '#fff', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}
            >
              <Globe size={16} color={YELLOW} />
              {language.toUpperCase()}
              <ChevronDown size={14} />
            </button>
            {langOpen && (
              <div className="glb-lang-menu" role="menu">
                {(['fr', 'de', 'ln', 'en'] as Language[]).filter(l => l !== language).map(l => (
                  <button key={l} role="menuitem" onClick={() => changeLanguage(l)}>
                    {l.toUpperCase()} · {LANG_LABELS[l]}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form className="glb-search" role="search" onSubmit={onSearch} style={{ flex: '0 1 260px', minWidth: 200, display: 'flex', alignItems: 'center', gap: 8, background: '#fff', borderRadius: 999, padding: '0 16px', height: 42 }}>
            <Search size={18} color="#5B6B82" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder={t.nav.search}
              aria-label={t.nav.search}
              style={{ flex: 1, minWidth: 0, border: 0, outline: 'none', fontSize: 15, color: NAVY, background: 'transparent', fontFamily: 'inherit' }}
            />
          </form>

          <button
            onClick={() => go('how-it-works')}
            aria-label={t.nav.help}
            title={t.nav.help}
            style={{ width: 40, height: 40, borderRadius: '50%', border: '2px solid #fff', background: 'none', color: '#fff', fontWeight: 700, fontSize: 20, lineHeight: 1, cursor: 'pointer', flexShrink: 0 }}
          >
            ?
          </button>

          <button onClick={() => go('dashboard')} aria-label={t.nav.cart} style={{ position: 'relative', display: 'flex', background: 'none', border: 0, padding: 6, cursor: 'pointer' }}>
            <ShoppingCart size={28} color="#fff" />
          </button>
        </div>
      </header>

      {/* ── HERO ─────────────────────────────────────────────────────────────── */}
      <section style={{ position: 'relative', background: NAVY, overflow: 'hidden' }}>
        <img className="glb-hero-img" src={SOLAR_PILOT_PHOTO} alt={t.hero.photoAlt} />
        <div className="glb-hero-stripe" aria-hidden="true" />
        <div className="glb-hero-pad" style={{ position: 'relative', maxWidth: 1440, margin: '0 auto', padding: '48px 4vw 52px' }}>
          <div style={{ maxWidth: 620, display: 'flex', flexDirection: 'column', gap: 18 }}>
            <h1 style={{ margin: 0, fontWeight: 900, fontSize: 'clamp(30px, 4.4vw, 56px)', lineHeight: 1.06, letterSpacing: '-0.01em', color: '#fff' }}>
              {t.hero.title} <span style={{ color: YELLOW }}>{t.hero.titleAccent}</span>
            </h1>
            <p style={{ margin: 0, fontSize: 20, fontWeight: 600, lineHeight: 1.4, color: '#fff' }}>{t.hero.subtitle}</p>
            <p style={{ margin: 0, fontSize: 17, lineHeight: 1.55, color: '#C9D2E0', maxWidth: '34em' }}>{t.hero.text}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, paddingTop: 6 }}>
              <button onClick={() => go(VIEW_CATEGORIES)} style={yellowBtn}>
                {t.hero.btnProducts} <ArrowRight size={18} />
              </button>
              <button onClick={() => go('system')} style={{ ...yellowBtn, background: 'rgba(11,31,58,0.6)', color: YELLOW, border: `2px solid ${YELLOW}` }}>
                {t.hero.btnSolar} <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </section>

      <div style={{ background: LIGHT, color: NAVY }}>
        {/* ── KATEGORIEN ─────────────────────────────────────────────────────── */}
        <section style={{ maxWidth: 1440, margin: '0 auto', padding: '40px 4vw 12px' }}>
          <h2 className="glb-h2" style={{ margin: 0, fontWeight: 900, fontSize: 32, lineHeight: 1.2 }}>{t.categories.title}</h2>
          {sectionTitleBar}
          <div className="glb-g4">
            {t.categories.items.map((name, i) => {
              const Icon = CATEGORY_ICONS[i];
              return (
                <button key={i} className="glb-cat" onClick={() => openCategory(i)}>
                  <div style={{ width: '100%', aspectRatio: '16 / 7.5', background: CATEGORY_TINTS[i] }}>
                    <img
                      src={CATEGORY_IMAGES[i]}
                      alt=""
                      loading="lazy"
                      onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                  </div>
                  <div className="glb-cb">
                    <Icon size={24} color={YELLOW} />
                    <span className="glb-cn" style={{ flex: 1, fontWeight: 700, fontSize: 16, lineHeight: 1.25 }}>{name}</span>
                    <span className="glb-cl" style={{ fontSize: 13, fontWeight: 700, color: YELLOW, whiteSpace: 'nowrap' }}>{t.categories.see} →</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* ── NOUVEAUTÉS (automatisch aus der Datenbank) ───────────────────── */}
        {(newLoading || newProducts.length > 0) && (
          <section style={{ maxWidth: 1440, margin: '0 auto', padding: '32px 4vw 40px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 8 }}>
              <h2 className="glb-h2" style={{ margin: 0, fontWeight: 900, fontSize: 32, lineHeight: 1.2 }}>{t.news.title}</h2>
              <button onClick={() => go(VIEW_CATEGORIES)} style={{ background: 'none', border: 0, padding: 0, color: '#0A5EB0', fontWeight: 700, fontSize: 15, cursor: 'pointer' }}>
                {t.news.seeAll} →
              </button>
            </div>
            {sectionTitleBar}
            <div className="glb-g4">
              {newLoading
                ? Array.from({ length: 4 }, (_, i) => (
                    <div key={i} className="glb-pc" aria-hidden="true" style={{ cursor: 'default' }}>
                      <div className="glb-pim"><div style={{ width: '100%', aspectRatio: '1 / 1', background: '#EEF1F5', borderRadius: 8 }} /></div>
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 4 }}>
                        <div style={{ height: 16, width: '85%', background: '#EEF1F5', borderRadius: 4 }} />
                        <div style={{ height: 16, width: '60%', background: '#EEF1F5', borderRadius: 4 }} />
                        <div style={{ marginTop: 'auto', height: 44, background: '#EEF1F5', borderRadius: 8 }} />
                      </div>
                    </div>
                  ))
                : newProducts.map(p => (
                    <button key={p.id} className="glb-pc" onClick={() => openProduct(p.id)}>
                      <div className="glb-pim">
                        <div style={{ width: '100%', aspectRatio: '1 / 1', background: '#F1F4F8', borderRadius: 8, overflow: 'hidden' }}>
                          {p.image_url && <img src={p.image_url} alt={productName(p)} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />}
                        </div>
                        <span style={{ position: 'absolute', top: 6, left: 6, background: YELLOW, color: NAVY, fontSize: 12, fontWeight: 700, padding: '2px 10px', borderRadius: 999 }}>{t.news.badge}</span>
                      </div>
                      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <span style={{ fontWeight: 700, fontSize: 17, lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{productName(p)}</span>
                        <span className="glb-price" style={{ marginTop: 'auto', fontWeight: 800, fontSize: 18, lineHeight: 1.25 }}>
                          {p.sale_price != null ? `${priceFmt.format(p.sale_price)} €` : t.news.onRequest}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 44, background: YELLOW, color: NAVY, fontWeight: 700, fontSize: 15, borderRadius: 8, padding: '0 10px' }}>
                          {t.news.view} <ArrowRight size={16} />
                        </span>
                      </div>
                    </button>
                  ))}
            </div>
          </section>
        )}
      </div>

      {/* ── VERTRAUENSLEISTE ─────────────────────────────────────────────────── */}
      <section style={{ background: NAVY, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div className="glb-g4" style={{ maxWidth: 1440, margin: '0 auto', padding: '22px 4vw', color: '#fff', fontWeight: 700, fontSize: 17 }}>
          {[ShieldCheck, Handshake, Truck, Headphones].map((Icon, i) => (
            <div key={i} className="glb-tb" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
              <Icon size={32} color={YELLOW} style={{ flexShrink: 0 }} />
              {t.trust[i]}
            </div>
          ))}
        </div>
      </section>

      {/* ── ENERGY DAY / BROCHURE MODAL ─────────────────────────────────────── */}
      {showBrochure && (
        <div
          onClick={() => setShowBrochure(false)}
          style={{
            position: 'fixed', inset: 0, zIndex: 200,
            background: 'rgba(5,10,20,0.88)',
            display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
            padding: '2vh 1rem', overflowY: 'auto',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#0a1628', border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: 8, width: '100%', maxWidth: 760,
              margin: '0 auto',
            }}
          >
            <div style={{
              position: 'sticky', top: 0, zIndex: 2,
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '1rem 1.3rem', background: 'rgba(10,22,40,0.97)',
              backdropFilter: 'blur(8px)', borderBottom: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '8px 8px 0 0',
            }}>
              <span style={{ fontFamily: 'Georgia, serif', fontWeight: 900, color: '#F4B400', fontSize: '1.05rem' }}>
                {t.energyDay.title}
              </span>
              <button
                onClick={() => setShowBrochure(false)}
                style={{ background: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: 6, width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                aria-label={t.energyDay.close}
              >
                <X size={18} color="#f5f2eb" />
              </button>
            </div>

            {/* Scrollbarer Broschüren-Inhalt */}
            <div style={{ maxHeight: '82vh', overflowY: 'auto', padding: '0.75rem' }}>
              {Array.from({ length: BROCHURE_PAGE_COUNT }, (_, i) => i + 1).map((pageNum) => (
                <img
                  key={pageNum}
                  src={`/brochures/runhood-r5200/runhood-r5200-page-${pageNum}.png`}
                  alt={`Runhood SOMMAR R5200 — Seite ${pageNum}`}
                  style={{ width: '100%', display: 'block', marginBottom: '0.6rem', borderRadius: 4 }}
                  loading="lazy"
                />
              ))}
              <div style={{ display: 'flex', justifyContent: 'center', padding: '0.5rem 0 0.25rem', color: '#8fa3b8' }}>
                <ChevronDown size={16} style={{ opacity: 0.5 }} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── GLB PLATTFORM · Mission, Engagements, Partner ────────────────────── */}
      <section id="how" style={{ padding: 'clamp(2.5rem,6vw,6rem) 4vw', background: '#071020' }}>
        <div style={{ fontSize: '0.72rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: '#F4B400', fontWeight: 600, marginBottom: '0.75rem' }}>{t.platform.tag}</div>
        <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(1.8rem,3vw,2.8rem)', fontWeight: 900, marginBottom: '0.75rem' }}>{t.platform.title}</h2>
        <p style={{ color: '#b6c4d4', maxWidth: 680, lineHeight: 1.7, margin: '0 0 0.75rem' }}>{t.platform.text}</p>
        <p style={{ color: '#f5f2eb', fontWeight: 600, maxWidth: 680, lineHeight: 1.6, marginBottom: 'clamp(1.5rem,4vw,3rem)' }}>{t.platform.text2}</p>

        {/* Nos engagements: 4 Punkte */}
        <div style={{ fontSize: '0.72rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: '#F4B400', fontWeight: 600, marginBottom: '0.9rem' }}>{t.platform.commitmentsTag}</div>
        <div className="glb-g4" style={{ gap: '1.2rem', marginBottom: 'clamp(1.5rem,4vw,3rem)' }}>
          {t.platform.commitments.map((c, i) => (
            <div key={i} style={{ borderTop: '3px solid #F4B400', paddingTop: '0.9rem' }}>
              <div className="glb-eg" style={{ fontFamily: 'Georgia, serif', fontSize: '1.2rem', fontWeight: 900, color: '#F4B400', marginBottom: '0.35rem' }}>{c.label}</div>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 0.4rem' }}>{c.title}</h3>
              <p style={{ fontSize: '0.88rem', color: '#b6c4d4', lineHeight: 1.6, margin: 0 }}>{c.desc}</p>
            </div>
          ))}
        </div>

        {/* Nos partenaires locaux: nur der erste ist aktiv. Weitere Partner hier nach demselben Muster ergänzen. */}
        <div style={{ fontSize: '0.72rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: '#F4B400', fontWeight: 600, marginBottom: '0.9rem' }}>{t.platform.partnersTag}</div>
        <div id="categories" className="glb-g3" style={{ marginBottom: 'clamp(1.5rem,4vw,2.5rem)' }}>
          {t.platform.partners.map((partner, i) => {
            const isActive = i === 0;
            const content = (
              <>
                <span style={{ alignSelf: 'flex-start', fontSize: '0.72rem', fontWeight: 700, padding: '0.25rem 0.7rem', borderRadius: 999, background: isActive ? '#1f6b4c' : 'transparent', color: isActive ? '#fff' : '#b6c4d4', border: isActive ? 'none' : '1px solid rgba(255,255,255,0.25)' }}>
                  {isActive ? t.platform.active : t.platform.soon}
                </span>
                <span style={{ fontSize: '1.2rem', fontWeight: 700, color: isActive ? '#f5f2eb' : '#b6c4d4' }}>{partner.title}</span>
                <span style={{ fontSize: '0.85rem', color: '#b6c4d4', lineHeight: 1.5 }}>{partner.desc}</span>
              </>
            );
            const cardStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: '0.5rem', textAlign: 'left', borderRadius: 8, padding: '1.5rem', font: 'inherit', color: 'inherit' };
            return isActive ? (
              <button key={i} className="glb-partner" onClick={() => go('system')} style={{ ...cardStyle, background: 'rgba(244,180,0,0.06)', border: '1.5px solid rgba(244,180,0,0.55)', cursor: 'pointer' }}>
                {content}
              </button>
            ) : (
              <div key={i} className="glb-partner" style={{ ...cardStyle, background: 'rgba(255,255,255,0.02)', border: '1px dashed rgba(255,255,255,0.2)' }}>
                {content}
              </div>
            );
          })}
        </div>

        {/* Die drei Hauptaktionen der Plattform */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
          {/* Btn 1: Produkte kaufen */}
          <button onClick={() => go('dashboard')} style={{ flex: '1 1 200px', minHeight: 52, background: '#F4B400', color: '#0a1628', fontWeight: 700, fontSize: '0.88rem', letterSpacing: '0.05em', textTransform: 'uppercase', padding: '0.9rem 1.8rem', border: 'none', borderRadius: 2, cursor: 'pointer' }}>
            {t.hero.btn1}
          </button>
          {/* Btn 2: Produkte verkaufen */}
          <button onClick={() => go('seller')} style={{ flex: '1 1 200px', minHeight: 52, background: 'transparent', color: '#f5f2eb', fontWeight: 600, fontSize: '0.88rem', letterSpacing: '0.05em', textTransform: 'uppercase', padding: '0.9rem 1.8rem', border: '1px solid rgba(255,255,255,0.25)', borderRadius: 2, cursor: 'pointer' }}>
            {t.hero.btn2}
          </button>
          {/* Btn 3: Container versenden → ParcelPage */}
          <button onClick={() => go('parcel')} style={{ flex: '1 1 200px', minHeight: 52, background: 'transparent', color: '#f5f2eb', fontWeight: 600, fontSize: '0.88rem', letterSpacing: '0.05em', textTransform: 'uppercase', padding: '0.9rem 1.8rem', border: '1px solid rgba(255,255,255,0.25)', borderRadius: 2, cursor: 'pointer' }}>
            {t.hero.btn3}
          </button>
        </div>
      </section>

      {/* ── FOOTER ───────────────────────────────────────────────────────────── */}
      <footer style={{ background: '#050e1a', padding: '3rem 4vw', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '2rem', marginBottom: '2rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <img src="/glb-icon-white.png" alt="GLB" style={{ width: 32, height: 32, flexShrink: 0 }} />
              <span style={{ fontSize: '1.05rem', fontWeight: 900, color: '#F4B400' }}>GermanLink Business</span>
            </div>
            <p style={{ fontSize: '0.82rem', color: '#8fa3b8' }}>{t.footer.tagline}</p>
          </div>
          <div>
            <h4 style={{ fontWeight: 700, marginBottom: '0.75rem', fontSize: '0.9rem' }}>{t.footer.contact}</h4>
            <p style={{ fontSize: '0.82rem', color: '#b6c4d4', marginBottom: '0.5rem' }}>info@germanlinkbusiness.de</p>
            <p style={{ fontSize: '0.82rem', color: '#b6c4d4', marginBottom: '0.75rem' }}>{t.platform.partnerLine}</p>
            <button onClick={() => go('impressum')} style={{ background: 'none', border: 'none', padding: 0, color: '#F4B400', fontSize: '0.82rem', cursor: 'pointer', textDecoration: 'underline' }}>
              {t.cta.btn3}
            </button>
          </div>
        </div>
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '1.5rem', textAlign: 'center' }}>
          <div style={{ marginBottom: '0.75rem', display: 'flex', justifyContent: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
            <button onClick={() => window.location.href = '/agb'} style={{ background: 'none', border: 'none', color: '#8fa3b8', fontSize: '0.8rem', cursor: 'pointer', textDecoration: 'underline' }}>
              {t.footer.agb}
            </button>
            <button onClick={() => go('how-it-works')} style={{ background: 'none', border: 'none', color: '#8fa3b8', fontSize: '0.8rem', cursor: 'pointer', textDecoration: 'underline' }}>
              {t.footer.how}
            </button>
            <button onClick={() => go('about')} style={{ background: 'none', border: 'none', color: '#8fa3b8', fontSize: '0.8rem', cursor: 'pointer', textDecoration: 'underline' }}>
              {t.footer.about}
            </button>
          </div>
          <p style={{ fontSize: '0.78rem', color: '#8fa3b8' }}>© {t.footer.copyright}</p>
        </div>
      </footer>

    </div>
  );
};

