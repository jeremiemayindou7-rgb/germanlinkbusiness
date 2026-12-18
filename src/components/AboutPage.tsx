import React, { useState, useEffect, useRef } from 'react';
import { Globe, ChevronDown } from 'lucide-react';

interface AboutPageProps {
  onNavigate?: (view: string) => void;
  onGetStarted?: () => void;
}

type Language = 'de' | 'fr' | 'ln' | 'en';

const LANG_LABELS: Record<Language, string> = { fr: 'Français', de: 'Deutsch', ln: 'Lingala', en: 'English' };

const NAVY = '#0B1F3A';
const YELLOW = '#F4B400';

const SOL_COLORS = ['#009A00', '#007FFF', '#FFCE00', '#DD0000', '#009A00', '#007FFF'];
const FW_COLORS  = ['#DD0000', '#009A00', '#007FFF', '#FFCE00'];
const VAL_COLORS = ['#DD0000', '#009A00', '#007FFF', '#FFCE00'];
const STD_COLORS = ['#007FFF', '#FFCE00', '#009A00'];
const MISS_FLAG_COLS = [
  ['#009A00', '#FBDE2A', '#CE1021'],
  ['#007FFF', '#F7D618', '#CE1021'],
  ['#000000', '#DD0000', '#FFCE00'],
];

// ─── Projekte Kongo ───────────────────────────────────────────────────────────
// Nur echte, umgesetzte Projekte zeigen. Geplante Projekte als „à venir" kennzeichnen.
const PROJECTS = [
  {
    img: 'https://igcifqdovhpvwmwzpkkq.supabase.co/storage/v1/object/public/media/glbsolar.png',
    de: { title: 'Solarenergie für Schulen',        desc: 'GLB liefert Solaranlagen für Schulen in Brazzaville – saubere Energie für die nächste Generation.' },
    fr: { title: 'Énergie solaire pour les écoles', desc: 'GLB fournit des installations solaires aux écoles de Brazzaville – une énergie propre pour la prochaine génération.' },
    ln: { title: 'Énergie solaire pona ba école',   desc: 'GLB epesi ba installations solaires na ba école ya Brazzaville – énergie ya peto pona génération oyo elandi.' },
    en: { title: 'Solar power for schools',         desc: 'GLB supplies solar installations to schools in Brazzaville – clean energy for the next generation.' },
  },
  {
    img: 'https://igcifqdovhpvwmwzpkkq.supabase.co/storage/v1/object/public/media/glbagropastoral.png',
    de: { title: 'Landwirtschaft & Agrartechnik',   desc: 'Traktoren und Maschinen vom deutschen Markt stärken die Landwirtschaft im Kongo.' },
    fr: { title: 'Agriculture & Agrotechnique',     desc: 'Des tracteurs et machines du marché allemand renforcent l\'agriculture au Congo.' },
    ln: { title: 'Agriculture & Agrotechnique',     desc: 'Ba tracteurs mpe ba machines ya zando ya Allemagne ekomisi agriculture ya makasi na Congo.' },
    en: { title: 'Agriculture & Agritech',          desc: 'Tractors and machinery from the German market strengthen agriculture in the Congo.' },
  },
  {
    img: 'https://igcifqdovhpvwmwzpkkq.supabase.co/storage/v1/object/public/media/glb_prpject_suport-congo_tirescompany_fussball_.png',
    de: { title: 'Jugendfußball – Qualität aus Deutschland',   desc: 'GLB unterstützt einen Jugendsportverein im Kongo mit hochwertigen Trikots, Fußballschuhen und Kappen aus Deutschland.' },
    fr: { title: 'Football jeunes – Qualité d\'Allemagne',     desc: 'GLB soutient un club de football de jeunes au Congo avec des maillots, chaussures de foot et casquettes de qualité venus d\'Allemagne.' },
    ln: { title: 'Football ya bilenge – Qualité ya Allemagne', desc: 'GLB esungaka club ya football ya bilenge na Congo na ba maillots, ba chaussures mpe ba casquettes ya qualité euti na Allemagne.' },
    en: { title: 'Youth football – Quality from Germany',     desc: 'GLB supports a youth football club in the Congo with quality jerseys, football boots and caps from Germany.' },
  },
  {
    img: 'https://www.germanlinkbusiness.de/glblogo.png', // ← echtes Projektfoto eintragen
    de: { title: 'Kühlkette & Lebensmittel',        desc: 'Professionelle Kühlgeräte schützen Lebensmittel und stärken lokale Märkte.' },
    fr: { title: 'Chaîne du froid & alimentation', desc: 'Des équipements de réfrigération professionnels protègent les aliments et renforcent les marchés locaux.' },
    ln: { title: 'Chaîne du froid & biloko ya kolya', desc: 'Ba équipements ya réfrigération ya professionnels ebatelaka biloko ya kolya mpe ekomisaka ba marché ya mboka makasi.' },
    en: { title: 'Cold chain & food',               desc: 'Professional refrigeration equipment protects food and strengthens local markets.' },
  },
  {
    img: 'https://igcifqdovhpvwmwzpkkq.supabase.co/storage/v1/object/public/media/glb_schule_IT.png',
    de: { title: 'Bildung & Ausbildung',            desc: 'Computer und IT-Ausstattung für Schulen und Berufsausbildung im Kongo.' },
    fr: { title: 'Éducation & Formation',           desc: 'Ordinateurs et équipements IT pour les écoles et la formation professionnelle au Congo.' },
    ln: { title: 'Formation & Éducation',           desc: 'Ba ordinateurs mpe ba équipements IT pona ba école mpe formation na Congo.' },
    en: { title: 'Education & Training',            desc: 'Computers and IT equipment for schools and vocational training in the Congo.' },
  },
];

const VIDEOS = [
  {
    id: 'RaT9hV41Ca0',
    de: { title: 'GLB – Jugendfußballverein Kongo',              desc: 'Wie GLB Jugendlichen im Kongo mit Trikots, Schuhen und UV-Kappen aus Deutschland hilft.' },
    fr: { title: 'GLB – Club de foot jeunes Congo',              desc: 'Comment GLB aide les jeunes au Congo avec des maillots, chaussures et casquettes venus d\'Allemagne.' },
    ln: { title: 'GLB – Club ya football ya bilenge ya Congo',   desc: 'Ndenge GLB esungaka bilenge na Congo na ba maillots, ba chaussures mpe ba casquettes euti na Allemagne.' },
    en: { title: 'GLB – Youth football club Congo',              desc: 'How GLB helps young people in the Congo with jerseys, boots and UV caps from Germany.' },
  },
  {
    id: 'DEIN_VIDEO_2', // ← YouTube-ID des Container-Videos eintragen (bis dahin erscheint ein Platzhalter)
    de: { title: 'Container-Lieferung: Deutschland → Kongo',   desc: 'Von der Bestellung bis zur Lieferung – transparent und nachvollziehbar.' },
    fr: { title: 'Livraison conteneur : Allemagne → Congo',    desc: 'De la commande à la livraison – transparent et traçable.' },
    ln: { title: 'Livraison ya container: Allemagne → Congo',  desc: 'Banda commande tii livraison – transparent mpe okoki kolanda.' },
    en: { title: 'Container delivery: Germany → Congo',        desc: 'From order to delivery – transparent and traceable.' },
  },
];

const PROJ_SECTION: Record<Language, { tag: string; title: string; sub: string; videoTitle: string }> = {
  de: { tag: 'Projekte im Kongo', title: 'Was wir gemeinsam aufbauen', sub: 'GLB unterstützt konkrete Projekte in der Republik Kongo und der DR Kongo – mit Produkten nach deutschem Qualitätsstandard.', videoTitle: 'GLB in Aktion' },
  fr: { tag: 'Projets au Congo',  title: 'Ce que nous construisons ensemble', sub: 'GLB soutient des projets concrets en République du Congo et en RDC – avec des produits au standard de qualité allemand.', videoTitle: 'GLB en action' },
  ln: { tag: 'Ba projets na Congo', title: 'Nini tozali kotonga elongo', sub: 'GLB esungaka ba projets concrets na République du Congo mpe na RDC – na biloko ya standard ya qualité ya Allemagne.', videoTitle: 'GLB na action' },
  en: { tag: 'Projects in the Congo', title: 'What we are building together', sub: 'GLB supports concrete projects in the Republic of the Congo and the DR Congo – with products that meet the German quality standard.', videoTitle: 'GLB in action' },
};

const T: Record<Language, any> = {
  de: {
    tag: 'Über GLB',
    hero: { title: 'GermanLink Business', accent: 'Qualität vom deutschen Markt. Geliefert in den Kongo.', sub: 'GLB wählt in Deutschland Produkte aus, die deutsche und europäische Normen erfüllen. Ob in Deutschland oder anderswo hergestellt: Sie werden für den deutschen Markt verkauft und geprüft – einen der anspruchsvollsten Märkte der Welt. Wir kaufen sie in Deutschland ein und liefern sie in den Kongo.', b1: 'Deutscher Standard', b2: 'Europäische Normen', b3: 'Lieferung in den Kongo' },
    standard: { tag: 'Der deutsche Standard', title: 'Nicht unbedingt „Made in Germany". Immer nach deutschem Standard.', sub: 'Ein Produkt, das in Deutschland verkauft wird, muss strenge Regeln erfüllen. Genau diesen Anspruch bringen wir in den Kongo:', points: [{ t: 'Konform mit europäischen Normen', d: 'Um in Deutschland verkauft zu werden, muss ein Produkt die Sicherheitsanforderungen der EU erfüllen, zum Beispiel die CE-Kennzeichnung bei Elektrogeräten.' }, { t: 'Eingekauft auf dem deutschen Markt', d: 'Wir kaufen bei Herstellern, Großhändlern und Händlern mit Sitz in Deutschland – nicht auf unkontrollierten Märkten.' }, { t: 'Vor dem Versand geprüft', d: 'GLB prüft jede Bestellung vor dem Versand: Zustand, Artikel und Produktunterlagen.' }], vals: ['Qualität', 'Sicherheit', 'Zuverlässigkeit', 'Transparenz'], conclusion: 'Das Herstellungsland kann sich unterscheiden. Der Anspruch bleibt der des deutschen Marktes.' },
    problem: { tag: 'Das Problem', title: 'Was bremst Ihr Business?', sub: 'Zu viele Unternehmer und Händler verlieren Geld durch:', cards: [{ t: 'Billige Produkte ohne Qualität', d: 'Minderwertige Waren, die schnell kaputtgehen und Ihrem Business schaden' }, { t: 'Gefährliche oder gefälschte Waren', d: 'Produkte ohne Normen und ohne Nachweise, die Ihre Kunden gefährden' }, { t: 'Keine Garantie, keine Begleitung', d: 'Keine Unterlagen, kein Ansprechpartner, keine langfristige Perspektive' }], conclusion: 'Das bremst Business, Wachstum und die Entwicklung des Landes.' },
    solution: { tag: 'Die Lösung', title: 'GLB öffnet Ihnen den deutschen Markt.', sub: 'Alles, was Sie für ein starkes Business brauchen:', features: [{ t: 'Produkte nach deutschem Standard', d: 'Ausgewählt auf dem deutschen Markt und konform mit europäischen Normen' }, { t: 'Neu und geprüfte Gebrauchtware', d: 'Der Zustand jedes Produkts ist klar angegeben' }, { t: 'Klare Produktunterlagen', d: 'Technische Daten, Artikelnummer und Herstellergarantie, sofern vorhanden' }, { t: 'Lieferung in den Kongo', d: 'Von Deutschland bis zur Übergabe – mit unserem Partner vor Ort' }, { t: 'Für Händler & Unternehmen', d: 'Größere Mengen, professionelle Begleitung und transparente Preise' }, { t: 'Partner vor Ort', d: 'GLB Solar in Pointe-Noire – weitere Partner folgen' }] },
    mission: { tag: 'Unsere Mission', title: 'Unternehmen im Kongo stärken – mit Qualität vom deutschen Markt.', when: 'Wenn Sie besser einkaufen:', cards: [{ t: 'Wächst Ihr Unternehmen', d: 'Mit besserer Qualität gewinnen Sie mehr Kunden und steigern Ihren Umsatz' }, { t: 'Entstehen Arbeitsplätze', d: 'Starke Unternehmen schaffen sichere Jobs und fördern die lokale Wirtschaft' }, { t: 'Entwickelt sich Ihr Land nachhaltig', d: 'Qualität schafft Vertrauen und langfristige Perspektiven' }], conclusion: 'Wer besser einkauft, baut eine bessere Zukunft.' },
    forWhom: { tag: 'Für wen?', title: 'Für wen ist GermanLink Business?', targets: [{ t: 'Unternehmer & Händler', d: 'Erweitern Sie Ihr Sortiment mit Produkten nach deutschem Standard und gewinnen Sie das Vertrauen Ihrer Kunden' }, { t: 'Start-ups im Kongo', d: 'Starten Sie mit einer soliden Grundlage – Qualität für nachhaltigen Erfolg' }, { t: 'Bau-, Technik- & Handelsprojekte', d: 'Zuverlässige Materialien und Werkzeuge für professionelle Projekte' }, { t: 'Unternehmen mit Fokus auf Qualität', d: 'Für alle, die nachhaltig wachsen und echten Mehrwert schaffen wollen' }] },
    cta: { title: 'Starten Sie Ihr Business mit echter Qualität', sub: 'Bestellen Sie Produkte vom deutschen Markt', tag: 'Vertrauen aufbauen. Zukunft aufbauen.', btn: 'Produkte ansehen', quote: 'Nicht nur Produkte: ein Qualitätsstandard, von Deutschland bis in den Kongo.' },
    footer: { tag: 'Qualität vom deutschen Markt für den Kongo', line: 'Deutscher Standard', copy: '2026 GermanBusiness Link GmbH i. G.' },
  },
  fr: {
    tag: 'À propos de GLB',
    hero: { title: 'GermanLink Business', accent: 'La qualité du marché allemand, livrée au Congo.', sub: "GLB sélectionne en Allemagne des produits conformes aux normes allemandes et européennes. Qu'ils soient fabriqués en Allemagne ou ailleurs, ils sont vendus et contrôlés pour le marché allemand – l'un des plus exigeants au monde. Nous les achetons en Allemagne et les livrons au Congo.", b1: 'Standard allemand', b2: 'Normes européennes', b3: 'Livraison au Congo' },
    standard: { tag: 'Le standard allemand', title: 'Pas forcément « Made in Germany ». Toujours au standard allemand.', sub: "Un produit vendu en Allemagne doit respecter des règles strictes. C'est cette exigence que nous apportons au Congo :", points: [{ t: 'Conforme aux normes européennes', d: "Pour être vendu en Allemagne, un produit doit respecter les exigences de sécurité de l'UE, par exemple le marquage CE pour les appareils électriques." }, { t: 'Acheté sur le marché allemand', d: 'Nous achetons auprès de fabricants, grossistes et distributeurs établis en Allemagne – pas sur des marchés sans contrôle.' }, { t: "Vérifié avant l'expédition", d: "GLB vérifie chaque commande avant le départ : état, référence et documents du produit." }], vals: ['Qualité', 'Sécurité', 'Fiabilité', 'Transparence'], conclusion: "Le pays de fabrication peut varier. Le niveau d'exigence, lui, reste celui du marché allemand." },
    problem: { tag: 'Le problème', title: 'Ce qui freine votre business', sub: "Trop d'entrepreneurs et de commerçants perdent de l'argent à cause de :", cards: [{ t: 'Produits bon marché sans qualité', d: 'Des marchandises de mauvaise qualité qui se cassent vite et nuisent à votre business' }, { t: 'Marchandises dangereuses ou contrefaites', d: 'Des produits sans normes ni justificatifs, qui mettent vos clients en danger' }, { t: 'Pas de garantie, pas de suivi', d: "Pas de documents, pas d'interlocuteur, pas de perspective à long terme" }], conclusion: 'Cela freine le business, la croissance et le développement du pays.' },
    solution: { tag: 'La solution', title: 'GLB vous ouvre le marché allemand.', sub: 'Tout ce dont vous avez besoin pour un business solide :', features: [{ t: 'Produits au standard allemand', d: 'Sélectionnés sur le marché allemand et conformes aux normes européennes' }, { t: 'Neuf et occasion contrôlée', d: "L'état de chaque produit est indiqué clairement" }, { t: 'Documentation claire', d: 'Fiche technique, référence et garantie du fabricant quand elle existe' }, { t: 'Livraison au Congo', d: "De l'Allemagne jusqu'à la remise du produit, avec notre partenaire local" }, { t: 'Pour commerçants & entreprises', d: 'Grandes quantités, accompagnement professionnel et prix transparents' }, { t: 'Partenaires locaux', d: 'GLB Solar à Pointe-Noire – d\'autres partenaires à venir' }] },
    mission: { tag: 'Notre mission', title: 'Renforcer les entreprises au Congo – avec la qualité du marché allemand.', when: 'Quand vous achetez mieux :', cards: [{ t: 'Votre entreprise grandit', d: "Avec une meilleure qualité, vous gagnez plus de clients et augmentez votre chiffre d'affaires" }, { t: 'Des emplois se créent', d: "Les entreprises solides créent des emplois sûrs et stimulent l'économie locale" }, { t: 'Votre pays se développe durablement', d: 'La qualité crée la confiance et des perspectives à long terme' }], conclusion: 'Quand vous achetez mieux, vous construisez un meilleur avenir.' },
    forWhom: { tag: 'Pour qui ?', title: 'Pour qui est GermanLink Business ?', targets: [{ t: 'Entrepreneurs & commerçants', d: 'Élargissez votre gamme avec des produits au standard allemand et gagnez la confiance de vos clients' }, { t: 'Start-ups au Congo', d: 'Démarrez sur une base solide – la qualité pour un succès durable' }, { t: 'Projets de construction, technique & commerce', d: 'Des matériaux et outils fiables pour des projets professionnels' }, { t: 'Entreprises axées sur la qualité', d: 'Pour tous ceux qui veulent croître durablement et créer une vraie valeur ajoutée' }] },
    cta: { title: 'Démarrez votre business avec une vraie qualité', sub: 'Commandez des produits du marché allemand', tag: "Construisez la confiance. Construisez l'avenir.", btn: 'Voir les produits', quote: "Pas seulement des produits : un standard de qualité, de l'Allemagne au Congo." },
    footer: { tag: 'La qualité du marché allemand pour le Congo', line: 'Standard allemand', copy: '2026 GermanBusiness Link GmbH i. G.' },
  },
  ln: {
    tag: 'Biso GLB',
    hero: { title: 'GermanLink Business', accent: 'Qualité ya zando ya Allemagne, ekomi na Congo.', sub: 'GLB eponaka na Allemagne biloko oyo elandi ba normes ya Allemagne mpe ya Europe. Ata basali yango na Allemagne to na mboka mosusu, batekaka yango mpe batalaka yango pona zando ya Allemagne – moko ya ba zando oyo esengaka makasi na mokili. Tosombaka yango na Allemagne mpe totindaka yango na Congo.', b1: 'Standard ya Allemagne', b2: 'Ba normes ya Europe', b3: 'Livraison na Congo' },
    standard: { tag: 'Standard ya Allemagne', title: 'Ezali kaka « Made in Germany » te. Ntango nyonso na standard ya Allemagne.', sub: 'Eloko oyo batekaka na Allemagne esengeli kotosa mibeko makasi. Ezali yango nde tomemaka na Congo:', points: [{ t: 'Elandi ba normes ya Europe', d: 'Pona kotekama na Allemagne, eloko esengeli kotosa mibeko ya sécurité ya UE, ndakisa marquage CE pona biloko ya courant.' }, { t: 'Esombami na zando ya Allemagne', d: 'Tosombaka epai ya ba fabricants, ba grossistes mpe ba vendeurs oyo bafandi na Allemagne – na ba zando oyo ezangi contrôle te.' }, { t: 'Etalami liboso ya kotinda', d: 'GLB etalaka commande moko na moko liboso ya kotinda: état, référence mpe ba documents ya eloko.' }], vals: ['Qualité', 'Sécurité', 'Fiabilité', 'Transparence'], conclusion: 'Mboka oyo basalaki eloko ekoki kokesana. Kasi mposa ya qualité etikalaka oyo ya zando ya Allemagne.' },
    problem: { tag: 'Problème', title: 'Nini ezali kokanga business na yo?', sub: 'Ba entrepreneurs mpe ba commerçants mingi bazali kobungisa mbongo mpo na:', cards: [{ t: 'Biloko ya ntalo moke ezanga qualité', d: 'Biloko ya pamba oyo ebukanaka nokinoki mpe ebebisaka business na yo' }, { t: 'Biloko ya danger to ya lokuta', d: 'Biloko ezanga ba normes mpe ba preuves, oyo etyaka ba clients na yo na danger' }, { t: 'Garantie te, bolandi te', d: 'Ba documents te, moto ya kosolola na ye te, avenir te' }], conclusion: 'Yango ekangaka business, bokoli mpe développement ya mboka.' },
    solution: { tag: 'Solution', title: 'GLB efungoli yo zando ya Allemagne.', sub: 'Nyonso oyo osengeli na yango pona business ya makasi:', features: [{ t: 'Biloko ya standard ya Allemagne', d: 'Eponami na zando ya Allemagne mpe elandi ba normes ya Europe' }, { t: 'Ya sika mpe occasion etalami', d: 'État ya eloko moko na moko ekomami polele' }, { t: 'Ba documents polele', d: 'Fiche technique, référence mpe garantie ya fabricant soki ezali' }, { t: 'Livraison na Congo', d: 'Banda Allemagne tii ozwa eloko, na partenaire na biso na mboka' }, { t: 'Pona ba commerçants & ba entreprises', d: 'Ba quantités minene, bolandi ya professionnel mpe ba prix polele' }, { t: 'Ba partenaires na mboka', d: 'GLB Solar na Pointe-Noire – ba partenaires mosusu ekoya' }] },
    mission: { tag: 'Mission na biso', title: 'Kolendisa ba entreprises na Congo – na qualité ya zando ya Allemagne.', when: 'Ntango ozali kosomba malamu:', cards: [{ t: 'Entreprise na yo ekokola', d: "Na qualité ya malamu, okozwa ba clients ebele mpe okomatisa chiffre d'affaires na yo" }, { t: 'Misala ekobima', d: 'Ba entreprises ya makasi esalaka misala ya sûr mpe etombolaka économie ya mboka' }, { t: 'Mboka na yo ekokola malamu', d: 'Qualité etongaka confiance mpe avenir ya mokolo molayi' }], conclusion: 'Ntango ozali kosomba malamu, ozali kotonga avenir ya malamu.' },
    forWhom: { tag: 'Pona nani?', title: 'GermanLink Business ezali pona nani?', targets: [{ t: 'Ba entrepreneurs & ba commerçants', d: 'Bakisa biloko ya standard ya Allemagne na magazini na yo mpe zwa confiance ya ba clients na yo' }, { t: 'Ba start-ups na Congo', d: 'Banda business na yo na base ya makasi – qualité pona succès oyo ewumelaka' }, { t: 'Ba projets ya botongi, technique & commerce', d: 'Ba matériaux mpe ba outils ya confiance pona ba projets ya professionnel' }, { t: 'Ba entreprises oyo balingi qualité', d: 'Pona bato nyonso oyo balingi kokola malamu mpe kosala valeur ya solo' }] },
    cta: { title: 'Banda business na yo na qualité ya solo', sub: 'Somba biloko ya zando ya Allemagne', tag: 'Tonga confiance. Tonga avenir.', btn: 'Tala biloko', quote: 'GermanLink Business ezali lien direct entre Allemagne na Congo. Qualité ya solo. Confiance. Développement ya business mpe mboka.' },
    footer: { tag: 'Qualité ya zando ya Allemagne pona Congo', line: 'Standard ya Allemagne', copy: '2026 GermanBusiness Link GmbH i. G.' },
  },
  en: {
    tag: 'About GLB',
    hero: { title: 'GermanLink Business', accent: 'Quality from the German market, delivered to the Congo.', sub: 'GLB selects products in Germany that meet German and European standards. Whether made in Germany or elsewhere, they are sold and checked for the German market – one of the most demanding in the world. We buy them in Germany and deliver them to the Congo.', b1: 'German standard', b2: 'European norms', b3: 'Delivery to the Congo' },
    standard: { tag: 'The German standard', title: 'Not necessarily "Made in Germany". Always to the German standard.', sub: 'A product sold in Germany has to meet strict rules. That is the standard we bring to the Congo:', points: [{ t: 'Compliant with European norms', d: 'To be sold in Germany, a product must meet EU safety requirements, for example CE marking for electrical equipment.' }, { t: 'Bought on the German market', d: 'We buy from manufacturers, wholesalers and retailers based in Germany – not from unregulated markets.' }, { t: 'Checked before shipping', d: 'GLB checks every order before it ships: condition, item and product documents.' }], vals: ['Quality', 'Safety', 'Reliability', 'Transparency'], conclusion: 'The country of manufacture may vary. The standard stays that of the German market.' },
    problem: { tag: 'The problem', title: 'What is holding your business back?', sub: 'Too many entrepreneurs and traders lose money because of:', cards: [{ t: 'Cheap products without quality', d: 'Poor-quality goods that break quickly and hurt your business' }, { t: 'Dangerous or counterfeit goods', d: 'Products without standards or proof that put your customers at risk' }, { t: 'No warranty, no support', d: 'No documents, no contact person, no long-term perspective' }], conclusion: 'This slows down business, growth and the development of the country.' },
    solution: { tag: 'The solution', title: 'GLB opens the German market to you.', sub: 'Everything you need for a strong business:', features: [{ t: 'Products to the German standard', d: 'Selected on the German market and compliant with European norms' }, { t: 'New and inspected used', d: 'The condition of every product is clearly stated' }, { t: 'Clear documentation', d: "Technical data, item number and the manufacturer's warranty where available" }, { t: 'Delivery to the Congo', d: 'From Germany to handover – with our local partner' }, { t: 'For traders & companies', d: 'Larger quantities, professional support and transparent prices' }, { t: 'Local partners', d: 'GLB Solar in Pointe-Noire – more partners to follow' }] },
    mission: { tag: 'Our mission', title: 'Strengthening businesses in the Congo – with quality from the German market.', when: 'When you buy better:', cards: [{ t: 'Your company grows', d: 'With better quality you win more customers and increase your revenue' }, { t: 'Jobs are created', d: 'Strong companies create secure jobs and boost the local economy' }, { t: 'Your country develops sustainably', d: 'Quality builds trust and long-term perspectives' }], conclusion: 'When you buy better, you build a better future.' },
    forWhom: { tag: 'For whom?', title: 'Who is GermanLink Business for?', targets: [{ t: 'Entrepreneurs & traders', d: "Expand your range with products to the German standard and earn your customers' trust" }, { t: 'Start-ups in the Congo', d: 'Start on a solid foundation – quality for lasting success' }, { t: 'Construction, technical & trade projects', d: 'Reliable materials and tools for professional projects' }, { t: 'Quality-focused companies', d: 'For everyone who wants to grow sustainably and create real value' }] },
    cta: { title: 'Start your business with real quality', sub: 'Order products from the German market', tag: 'Build trust. Build the future.', btn: 'See products', quote: 'Not just products: a quality standard, from Germany to the Congo.' },
    footer: { tag: 'Quality from the German market for the Congo', line: 'German standard', copy: '2026 GermanBusiness Link GmbH i. G.' },
  },
};

// Handy: alle Raster 2 Spalten (wie auf der Startseite)
const css = `
.ab-lang-menu { position: absolute; right: 0; top: 46px; z-index: 120; min-width: 160px; background: #fff; border-radius: 10px; box-shadow: 0 8px 24px rgba(0,0,0,0.25); padding: 6px; display: flex; flex-direction: column; }
.ab-lang-menu button { text-align: left; padding: 10px 12px; border: 0; background: none; color: ${NAVY}; font-size: 15px; border-radius: 6px; cursor: pointer; }
.ab-lang-menu button:hover { background: #F1F4F8; }
@media (max-width: 760px) {
  .ab-g { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
  .ab-g > * { padding: 1rem 0.9rem !important; }
}
`;

const FlagStrip: React.FC<{ colors: string[]; w?: number; h?: number }> = ({ colors, w = 5, h = 20 }) => (
  <div style={{ display: 'flex', gap: 2, marginBottom: 12 }}>
    {colors.map((c, i) => (
      <div key={i} style={{ width: w, height: h, background: c, borderRadius: 1 }} />
    ))}
  </div>
);

// ─── Carrousel de photos ──────────────────────────────────────────────────────
const ProjectCarousel: React.FC<{ lang: Language }> = ({ lang }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const scroll = (dir: 'left' | 'right') => {
    const next = dir === 'right'
      ? Math.min(active + 1, PROJECTS.length - 1)
      : Math.max(active - 1, 0);
    setActive(next);
    scrollRef.current?.children[next]?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  };

  return (
    <div style={{ position: 'relative' }}>
      <div
        ref={scrollRef}
        style={{ display: 'flex', gap: 16, overflowX: 'auto', scrollSnapType: 'x mandatory', paddingBottom: 8, scrollbarWidth: 'none' as const }}
      >
        {PROJECTS.map((p, i) => (
          <div key={i} onClick={() => setActive(i)}
            style={{ flex: '0 0 clamp(260px,80vw,300px)', scrollSnapAlign: 'start', borderRadius: 12, overflow: 'hidden', border: `2px solid ${active === i ? YELLOW : 'rgba(255,255,255,0.08)'}`, cursor: 'pointer', transition: 'border-color 0.2s', background: '#0a1628' }}>
            <div style={{ height: 180, overflow: 'hidden', background: '#0a1628', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <img src={p.img} alt={p[lang].title} loading="lazy"
                style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s' }}
                onMouseOver={e => (e.currentTarget.style.transform = 'scale(1.05)')}
                onMouseOut={e => (e.currentTarget.style.transform = 'scale(1)')} />
            </div>
            <div style={{ padding: '1rem' }}>
              <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: YELLOW, margin: '0 0 0.3rem' }}>{p[lang].title}</h4>
              <p style={{ fontSize: '0.75rem', color: '#8fa3b8', lineHeight: 1.55, margin: 0 }}>{p[lang].desc}</p>
            </div>
          </div>
        ))}
      </div>

      <button onClick={() => scroll('left')} disabled={active === 0} aria-label="‹"
        style={{ position: 'absolute', left: -16, top: '40%', transform: 'translateY(-50%)', width: 36, height: 36, borderRadius: '50%', background: active === 0 ? 'rgba(255,255,255,0.05)' : YELLOW, border: 'none', cursor: active === 0 ? 'default' : 'pointer', color: active === 0 ? '#444' : '#0a1628', fontWeight: 900, fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }}>
        ‹
      </button>
      <button onClick={() => scroll('right')} disabled={active === PROJECTS.length - 1} aria-label="›"
        style={{ position: 'absolute', right: -16, top: '40%', transform: 'translateY(-50%)', width: 36, height: 36, borderRadius: '50%', background: active === PROJECTS.length - 1 ? 'rgba(255,255,255,0.05)' : YELLOW, border: 'none', cursor: active === PROJECTS.length - 1 ? 'default' : 'pointer', color: active === PROJECTS.length - 1 ? '#444' : '#0a1628', fontWeight: 900, fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }}>
        ›
      </button>

      <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: 12 }}>
        {PROJECTS.map((_, i) => (
          <button key={i} aria-label={`${i + 1}`} onClick={() => { setActive(i); scrollRef.current?.children[i]?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); }}
            style={{ width: active === i ? 20 : 8, height: 8, borderRadius: 4, background: active === i ? YELLOW : 'rgba(255,255,255,0.2)', border: 'none', cursor: 'pointer', transition: 'all 0.2s', padding: 0 }} />
        ))}
      </div>
    </div>
  );
};

// ─── YouTube embed ─────────────────────────────────────────────────────────────
const YouTubeEmbed: React.FC<{ videoId: string; title: string; desc: string; soon: string }> = ({ videoId, title, desc, soon }) => {
  const [playing, setPlaying] = useState(false);
  const thumb = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
  const isPlaceholder = videoId.startsWith('DEIN_');

  return (
    <div style={{ background: '#071020', borderRadius: 12, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.08)' }}>
      <div style={{ position: 'relative', paddingTop: '56.25%', background: '#000', cursor: isPlaceholder ? 'default' : 'pointer' }}
           onClick={() => !isPlaceholder && setPlaying(true)}>
        {isPlaceholder ? (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a1628' }}>
            <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.45)', margin: 0, textAlign: 'center', padding: '0 1rem' }}>{soon}</p>
          </div>
        ) : playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`}
            title={title}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
          />
        ) : (
          <>
            <img src={thumb} alt={title} loading="lazy"
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.85 }} />
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ width: 60, height: 60, borderRadius: '50%', background: '#DD0000', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 24px rgba(221,0,0,0.5)', transition: 'transform 0.2s' }}
                onMouseOver={e => (e.currentTarget.style.transform = 'scale(1.1)')}
                onMouseOut={e => (e.currentTarget.style.transform = 'scale(1)')}>
                <span style={{ fontSize: '1.4rem', color: '#fff', marginLeft: 4 }}>▶</span>
              </div>
            </div>
            <div style={{ position: 'absolute', bottom: 8, right: 8, background: '#DD0000', borderRadius: 4, padding: '2px 8px', fontSize: '0.65rem', fontWeight: 700, color: '#fff', letterSpacing: '0.05em' }}>
              YouTube
            </div>
          </>
        )}
      </div>
      <div style={{ padding: '0.9rem 1rem' }}>
        <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f5f2eb', margin: '0 0 0.3rem' }}>{title}</h4>
        <p style={{ fontSize: '0.75rem', color: '#8fa3b8', margin: 0, lineHeight: 1.5 }}>{desc}</p>
      </div>
    </div>
  );
};

const VIDEO_SOON: Record<Language, string> = { de: 'Video folgt in Kürze', fr: 'Vidéo bientôt disponible', ln: 'Vidéo ekoya kala te', en: 'Video coming soon' };

// ─── Main component ───────────────────────────────────────────────────────────
export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate, onGetStarted }) => {
  const [language, setLanguage] = useState<Language>('fr');
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('germanlink_language') as Language;
    if (saved && ['de', 'fr', 'ln', 'en'].includes(saved)) setLanguage(saved);
  }, []);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) setLangOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const setLang = (l: Language) => {
    setLanguage(l);
    localStorage.setItem('germanlink_language', l);
    setLangOpen(false);
  };

  const go = (view: string) => {
    if (onNavigate) onNavigate(view);
    else if (onGetStarted) onGetStarted();
  };

  const t = T[language];
  const ps = PROJ_SECTION[language];
  const tagStyle = (color: string): React.CSSProperties => ({ fontSize: '0.68rem', letterSpacing: '0.18em', textTransform: 'uppercase', color, fontWeight: 600, marginBottom: '0.6rem' });
  const h2Style: React.CSSProperties = { fontFamily: 'Georgia,serif', fontSize: 'clamp(1.5rem,2.5vw,2.3rem)', fontWeight: 900, margin: '0 0 0.6rem', color: '#f5f2eb' };

  return (
    <div style={{ fontFamily: "'DM Sans', 'Segoe UI', sans-serif", background: '#0a1628', color: '#f5f2eb', overflowX: 'clip' }}>
      <style>{css}</style>

      {/* ── HEADER (wie Startseite) ── */}
      <header style={{ position: 'sticky', top: 0, zIndex: 100, background: NAVY, borderBottom: '1px solid rgba(255,255,255,0.08)', boxShadow: '0 2px 12px rgba(0,0,0,0.25)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '0.7rem 4vw' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img src="/glb-icon-white.png" alt="GLB" style={{ width: 36, height: 36, flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '1.1rem', fontWeight: 900, lineHeight: 1.1, color: '#fff' }}>GLB</div>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, color: YELLOW, lineHeight: 1.1 }}>GermanLink Business</div>
            </div>
          </div>
          <div ref={langRef} style={{ position: 'relative' }}>
            <button
              onClick={() => setLangOpen(o => !o)}
              aria-label={LANG_LABELS[language]}
              aria-expanded={langOpen}
              style={{ display: 'flex', alignItems: 'center', gap: 6, minHeight: 40, padding: '0 14px', background: '#16213A', border: '1px solid #2A3A58', borderRadius: 999, color: '#fff', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}
            >
              <Globe size={16} color={YELLOW} />
              {language.toUpperCase()}
              <ChevronDown size={14} />
            </button>
            {langOpen && (
              <div className="ab-lang-menu" role="menu">
                {(['fr', 'de', 'ln', 'en'] as Language[]).filter(l => l !== language).map(l => (
                  <button key={l} role="menuitem" onClick={() => setLang(l)}>{l.toUpperCase()} · {LANG_LABELS[l]}</button>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ── HERO ── */}
      <section style={{ padding: '4rem 4vw 3rem', background: '#071020', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -80, right: -60, width: 380, height: 380, borderRadius: '50%', background: 'radial-gradient(circle,rgba(244,180,0,0.07) 0%,transparent 70%)' }} />
        <div style={{ position: 'relative', zIndex: 1, maxWidth: 780 }}>
          <div style={tagStyle(YELLOW)}>{t.tag}</div>
          <h1 style={{ fontFamily: 'Georgia,serif', fontSize: 'clamp(2rem,5vw,3.6rem)', fontWeight: 900, lineHeight: 1.08, margin: '0 0 0.4rem' }}>{t.hero.title}</h1>
          <p style={{ fontFamily: 'Georgia,serif', fontSize: 'clamp(1.4rem,3.2vw,2.4rem)', fontWeight: 900, lineHeight: 1.15, margin: '0 0 1.2rem', color: YELLOW, fontStyle: 'italic' }}>{t.hero.accent}</p>
          <p style={{ fontSize: 'clamp(0.95rem,1.3vw,1.05rem)', color: '#b6c4d4', lineHeight: 1.75, maxWidth: 640, margin: '0 0 2rem' }}>{t.hero.sub}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
            {[{ label: t.hero.b1, dot: YELLOW }, { label: t.hero.b2, dot: '#007FFF' }, { label: t.hero.b3, dot: '#009A00' }].map((b, i) => (
              <div key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', padding: '0.4rem 0.9rem', borderRadius: 20, fontSize: '0.8rem' }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: b.dot, display: 'inline-block' }} />
                {b.label}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── LE STANDARD ALLEMAND (Kern der Botschaft: Qualität) ── */}
      <section style={{ padding: '3rem 4vw', background: '#0a1628' }}>
        <div style={tagStyle(YELLOW)}>{t.standard.tag}</div>
        <h2 style={h2Style}>{t.standard.title}</h2>
        <p style={{ color: '#8fa3b8', lineHeight: 1.7, marginBottom: '1.5rem', fontSize: '0.92rem', maxWidth: 640 }}>{t.standard.sub}</p>
        <div className="ab-g" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: '1px', background: 'rgba(255,255,255,0.06)', marginBottom: '1.5rem' }}>
          {t.standard.points.map((p: any, i: number) => (
            <div key={i} style={{ background: '#0a1628', padding: '1.8rem 1.5rem', borderTop: `3px solid ${STD_COLORS[i]}` }}>
              <div style={{ fontFamily: 'Georgia,serif', fontSize: '1.2rem', fontWeight: 900, color: STD_COLORS[i], marginBottom: '0.4rem' }}>0{i + 1}</div>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: '0 0 0.4rem', color: '#f5f2eb' }}>{p.t}</h3>
              <p style={{ fontSize: '0.8rem', color: '#8fa3b8', lineHeight: 1.6, margin: 0 }}>{p.d}</p>
            </div>
          ))}
        </div>
        <div className="ab-g" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: '1px', background: 'rgba(255,255,255,0.06)', marginBottom: '1.5rem' }}>
          {t.standard.vals.map((v: string, i: number) => (
            <div key={i} style={{ background: 'rgba(255,255,255,0.03)', padding: '1.3rem 1rem', textAlign: 'center', borderTop: `3px solid ${VAL_COLORS[i]}` }}>
              <p style={{ fontSize: '0.9rem', fontWeight: 700, color: '#f5f2eb', margin: 0 }}>{v}</p>
            </div>
          ))}
        </div>
        <div style={{ fontSize: '1rem', fontWeight: 700, color: '#f5f2eb', textAlign: 'center', padding: '1rem', border: `1px solid ${YELLOW}`, borderRadius: 4, background: 'rgba(244,180,0,0.06)' }}>{t.standard.conclusion}</div>
      </section>

      {/* ── PROJEKTE IM KONGO ── */}
      <section style={{ padding: 'clamp(2rem,5vw,3rem) clamp(1rem,4vw,4vw)', background: '#071020' }}>
        <div style={tagStyle('#009A00')}>{ps.tag}</div>
        <h2 style={{ ...h2Style, margin: '0 0 0.5rem' }}>{ps.title}</h2>
        <p style={{ color: '#8fa3b8', lineHeight: 1.7, marginBottom: '1.5rem', fontSize: 'clamp(0.8rem,1.2vw,0.88rem)', maxWidth: 620 }}>{ps.sub}</p>

        <div style={{ marginBottom: '2rem', position: 'relative', padding: '0 clamp(16px,3vw,24px)' }}>
          <ProjectCarousel lang={language} />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '1.5rem 0' }}>
          <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.08)' }} />
          <span style={{ fontSize: '0.72rem', color: YELLOW, fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>▶ {ps.videoTitle}</span>
          <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.08)' }} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,280px),1fr))', gap: 'clamp(12px,2vw,20px)' }}>
          {VIDEOS.map((v, i) => (
            <YouTubeEmbed key={i} videoId={v.id} title={v[language].title} desc={v[language].desc} soon={VIDEO_SOON[language]} />
          ))}
        </div>
      </section>

      {/* ── PROBLÈME ── */}
      <section style={{ padding: '3rem 4vw', background: '#0a1628' }}>
        <div style={tagStyle('#DD0000')}>{t.problem.tag}</div>
        <h2 style={h2Style}>{t.problem.title}</h2>
        <p style={{ color: '#8fa3b8', lineHeight: 1.7, marginBottom: '1.5rem', fontSize: '0.88rem', maxWidth: 580 }}>{t.problem.sub}</p>
        <div className="ab-g" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: '1px', background: 'rgba(255,255,255,0.06)', marginBottom: '1.5rem' }}>
          {t.problem.cards.map((c: any, i: number) => (
            <div key={i} style={{ background: '#0a1628', padding: '1.8rem 1.5rem', borderTop: '3px solid #DD0000' }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(221,0,0,0.15)', border: '1px solid #DD0000', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.75rem' }}>
                <span style={{ fontSize: '0.7rem', fontWeight: 900, color: '#DD0000' }}>{i + 1}</span>
              </div>
              <h3 style={{ fontSize: '0.9rem', fontWeight: 700, margin: '0 0 0.4rem', color: '#f5f2eb' }}>{c.t}</h3>
              <p style={{ fontSize: '0.78rem', color: '#8fa3b8', lineHeight: 1.6, margin: 0 }}>{c.d}</p>
            </div>
          ))}
        </div>
        <div style={{ background: '#DD0000', padding: '1.2rem 1.8rem', borderRadius: 4, fontWeight: 700, fontSize: '0.95rem', textAlign: 'center' }}>{t.problem.conclusion}</div>
      </section>

      {/* ── SOLUTION ── */}
      <section style={{ padding: '3rem 4vw', background: '#071020' }}>
        <div style={tagStyle(YELLOW)}>{t.solution.tag}</div>
        <h2 style={h2Style}>{t.solution.title}</h2>
        <p style={{ color: '#8fa3b8', lineHeight: 1.7, marginBottom: '1.5rem', fontSize: '0.88rem', maxWidth: 580 }}>{t.solution.sub}</p>
        <div className="ab-g" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: '1px', background: 'rgba(255,255,255,0.06)' }}>
          {t.solution.features.map((f: any, i: number) => (
            <div key={i} style={{ background: 'rgba(255,255,255,0.03)', padding: '1.8rem 1.5rem' }}>
              <div style={{ display: 'inline-flex', width: 32, height: 32, borderRadius: 4, background: `${SOL_COLORS[i]}22`, border: `1px solid ${SOL_COLORS[i]}`, alignItems: 'center', justifyContent: 'center', marginBottom: '0.75rem' }}>
                <span style={{ fontSize: '0.7rem', fontWeight: 900, color: SOL_COLORS[i] }}>{String.fromCharCode(65 + i)}</span>
              </div>
              <h3 style={{ fontSize: '0.9rem', fontWeight: 700, margin: '0 0 0.4rem', color: '#f5f2eb' }}>{f.t}</h3>
              <p style={{ fontSize: '0.78rem', color: '#8fa3b8', lineHeight: 1.6, margin: 0 }}>{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── MISSION ── */}
      <section style={{ padding: '3rem 4vw', background: 'linear-gradient(135deg,#071a10 0%,#0a1628 50%,#071020 100%)', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={tagStyle('#5dcaa5')}>{t.mission.tag}</div>
          <h2 style={{ ...h2Style, margin: '0 0 0.3rem' }}>{t.mission.title}</h2>
          <p style={{ fontWeight: 700, color: '#FFCE00', fontSize: '0.9rem', margin: '1rem 0' }}>{t.mission.when}</p>
          <div className="ab-g" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: '1px', background: 'rgba(255,255,255,0.06)', marginBottom: '1.5rem' }}>
            {t.mission.cards.map((c: any, i: number) => (
              <div key={i} style={{ background: 'rgba(255,255,255,0.04)', padding: '1.8rem 1.5rem' }}>
                <FlagStrip colors={MISS_FLAG_COLS[i]} w={4} h={18} />
                <h3 style={{ fontSize: '0.9rem', fontWeight: 700, margin: '0 0 0.4rem', color: '#f5f2eb' }}>{c.t}</h3>
                <p style={{ fontSize: '0.78rem', color: '#8fa3b8', lineHeight: 1.6, margin: 0 }}>{c.d}</p>
              </div>
            ))}
          </div>
          <div style={{ fontSize: '1rem', fontWeight: 700, color: '#f5f2eb', textAlign: 'center', padding: '1rem', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 4, background: 'rgba(255,255,255,0.04)' }}>{t.mission.conclusion}</div>
        </div>
      </section>

      {/* ── POUR QUI ── */}
      <section style={{ padding: '3rem 4vw', background: '#0a1628' }}>
        <div style={tagStyle('#007FFF')}>{t.forWhom.tag}</div>
        <h2 style={{ ...h2Style, margin: '0 0 1.5rem' }}>{t.forWhom.title}</h2>
        <div className="ab-g" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(250px,1fr))', gap: '1px', background: 'rgba(255,255,255,0.06)' }}>
          {t.forWhom.targets.map((tg: any, i: number) => (
            <div key={i} style={{ background: 'rgba(255,255,255,0.03)', padding: '2rem 1.5rem', borderLeft: `3px solid ${FW_COLORS[i]}` }}>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: '0 0 0.5rem', color: '#f5f2eb' }}>{tg.t}</h3>
              <p style={{ fontSize: '0.8rem', color: '#8fa3b8', lineHeight: 1.65, margin: 0 }}>{tg.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ background: YELLOW, textAlign: 'center', padding: '3rem 4vw' }}>
        <h2 style={{ fontFamily: 'Georgia,serif', fontSize: 'clamp(1.6rem,3vw,2.4rem)', fontWeight: 900, color: '#0a1628', margin: '0 0 0.5rem' }}>{t.cta.title}</h2>
        <p style={{ color: 'rgba(10,22,40,0.75)', fontSize: '0.95rem', margin: '0 auto 0.5rem', maxWidth: 460 }}>{t.cta.sub}</p>
        <p style={{ fontSize: '1.1rem', fontWeight: 900, color: '#0a1628', margin: '0 auto 1.5rem' }}>{t.cta.tag}</p>
        <button onClick={() => go('dashboard')}
          style={{ background: '#0a1628', color: YELLOW, fontWeight: 700, fontSize: '0.88rem', letterSpacing: '0.06em', textTransform: 'uppercase', padding: '0.9rem 2rem', minHeight: 48, border: 'none', borderRadius: 2, cursor: 'pointer', marginBottom: '1.5rem' }}>
          {t.cta.btn}
        </button>
        <div style={{ borderTop: '1px solid rgba(10,22,40,0.15)', paddingTop: '1rem', marginTop: '0.5rem' }}>
          <p style={{ fontSize: '0.85rem', color: 'rgba(10,22,40,0.7)', fontStyle: 'italic', margin: 0 }}>"{t.cta.quote}"</p>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ background: '#050e1a', padding: '2rem 4vw', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <img src="/glb-icon-white.png" alt="GLB" style={{ width: 28, height: 28, flexShrink: 0 }} />
          <span style={{ fontSize: '0.95rem', fontWeight: 900, color: YELLOW }}>GermanLink Business</span>
        </div>
        <p style={{ fontSize: '0.8rem', color: '#8fa3b8', margin: '0 0 1rem' }}>{t.footer.tag}</p>
        <p style={{ fontSize: '0.78rem', color: '#8fa3b8', margin: 0, textAlign: 'center' }}>info@germanlinkbusiness.de &nbsp;|&nbsp; {t.footer.line}</p>
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', marginTop: '1rem', paddingTop: '0.75rem', textAlign: 'center' }}>
          <p style={{ fontSize: '0.75rem', color: '#8fa3b8', margin: 0 }}>© {t.footer.copy}</p>
        </div>
      </footer>

    </div>
  );
};

