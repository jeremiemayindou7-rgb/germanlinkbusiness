// ─── GermanLink Business – HowItWorksPage ────────────────────────────────────
import React, { useState } from 'react';
import {
  ShoppingBag, MessageCircle, Building2, Package,
  Ship, FileText, MapPin, HeadphonesIcon, Star, Shield, Globe,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

type Lang = 'de' | 'fr' | 'ln' | 'en';
const LANGS: Lang[] = ['de', 'fr', 'ln', 'en'];

// ─── ABLAUF — Stand Dezember 2026 ────────────────────────────────────────────
// Rollen (für Kunden vereinfacht dargestellt):
// • Marke: GermanLink Business (GLB)
// • Plattform & Einkauf in Deutschland: GermanBusiness Link GmbH i. G. (GBL)
// • Vertragspartner, Zahlung, Zoll und Lieferung im Kongo: GERMANLINK BUSINESS SARLU (GLB-Solar)
const content = {
  de: {
    title: 'So funktioniert GermanLink Business',
    subtitle: 'Der einfache Weg, Produkte vom deutschen Markt in den Kongo zu bestellen – mit deutschem Qualitätsstandard.',
    badge: 'Einfach · Sicher · Transparent',
    steps: [
      { icon: ShoppingBag, color: '#0A5EB0', bg: '#EFF6FF', title: 'Produkt auswählen und bestellen', desc: 'Auf germanlinkbusiness.de findest du Produkte vom deutschen Markt – mit Preisen, Bildern und Beschreibungen in Französisch, Lingala, Deutsch und Englisch. Wähle dein Produkt und sende deine Bestellung direkt über die Plattform ab.' },
      { icon: MessageCircle, color: '#25D366', bg: '#F0FDF4', title: 'Bestellbestätigung', desc: 'Nach deiner Bestellung erhältst du automatisch eine Bestätigung. Bei Fragen meldet sich unser Partner im Kongo per WhatsApp oder Telefon. Du erhältst:', points: ['Deine Bestellnummer', 'Den Endpreis inklusive Transport, Zoll und Steuern', 'Die voraussichtliche Lieferzeit', 'Die Zahlungsinformationen'], note: '✅ Bis zur Zahlung kannst du deine Bestellung kostenlos zurückziehen.' },
      { icon: Building2, color: '#F59E0B', bg: '#FFFBEB', title: 'Sichere Zahlung', desc: 'Du zahlst an deinen Vertragspartner im Kongo, die GERMANLINK BUSINESS SARLU (GLB-Solar) – per Einzahlung oder Überweisung auf das Geschäftskonto bei der UBA oder mit weiteren Zahlungsarten, die dir auf der Plattform angezeigt werden.', points: ['Zahlung immer auf ein Firmenkonto, nie an Privatpersonen', 'Deine Bestellnummer als Verwendungszweck', 'Vollzahlung oder 50 % Anzahlung, Rest bei Lieferung', 'Du erhältst eine Zahlungsbestätigung'], note: '✅ Zahle nie bar an Dritte.' },
      { icon: Package, color: '#009543', bg: '#F0FDF4', title: 'Einkauf in Deutschland', desc: 'Nach deiner Zahlung kauft die GermanBusiness Link GmbH die Ware bei Herstellern und Händlern in Deutschland ein und bereitet den Export vor.', points: ['Einkauf auf dem deutschen Markt', 'Prüfung von Zustand und Unterlagen', 'Exportverpackung und Versandpapiere'], note: '📸 Auf Wunsch erhältst du Updates.' },
      { icon: Ship, color: '#0EA5E9', bg: '#F0F9FF', title: 'Versand in den Kongo', desc: 'Die Ware wird per Seefracht nach Pointe-Noire verschifft.', points: ['Sammeltransport im Container', 'Seefracht bis Pointe-Noire', 'Status-Updates während der Reise'], note: '📦 Lieferzeit in der Regel 8 bis 14 Wochen; kürzer, wenn die Ware im Kongo vorrätig ist.' },
      { icon: FileText, color: '#8B5CF6', bg: '#F5F3FF', title: 'Zoll & Import', desc: 'Unser Partner im Kongo, die GLB SARLU, übernimmt:', points: ['Zollformalitäten', 'Importdokumente', 'Übernahme der Ware im Hafen'], note: '🛡️ Zölle und Steuern stehen in deiner Rechnung – ohne versteckte Kosten.' },
      { icon: MapPin, color: '#EF4444', bg: '#FFF1F2', title: 'Lieferung im Kongo', desc: 'Nach der Zollfreigabe meldet sich unser Partner und vereinbart mit dir:', points: ['Abholung oder', 'Lieferung zu deinem Standort (je nach Stadt)'], note: '🤝 Du erhältst dein Produkt persönlich und bestätigst den Empfang.' },
      { icon: HeadphonesIcon, color: '#F59E0B', bg: '#FFFBEB', title: 'Kundensupport & Garantie', desc: 'Unser Partner und GLB begleiten dich auch nach der Lieferung.', points: ['Support bei Fragen', 'Garantie nach den Bedingungen des Herstellers', 'Hilfe bei zukünftigen Bestellungen'] },
    ],
    closing: '⭐ GLB – Einfach. Sicher. Transparent.',
    closingDesc: 'Deine Handelsbrücke zwischen Deutschland und dem Kongo.',
    closingBadge: 'Qualität vom deutschen Markt',
    tabProcess: 'Ablauf',
    tabImprint: 'Impressum',
    mediaTitle: '📸 Produktbereiche',
    mediaSubtitle: 'Beispielbilder',
    mediaRoute: '🚢 Deutschland → Kongo',
  },
  fr: {
    title: 'Comment fonctionne GermanLink Business',
    subtitle: 'La façon simple de commander au Congo des produits du marché allemand – au standard de qualité allemand.',
    badge: 'Simple · Sûr · Transparent',
    steps: [
      { icon: ShoppingBag, color: '#0A5EB0', bg: '#EFF6FF', title: 'Choisir et commander', desc: 'Sur germanlinkbusiness.de, vous trouvez des produits du marché allemand – avec prix, images et descriptions en français, lingala, allemand et anglais. Choisissez votre produit et passez votre commande directement sur la plateforme.' },
      { icon: MessageCircle, color: '#25D366', bg: '#F0FDF4', title: 'Confirmation de commande', desc: 'Après votre commande, vous recevez automatiquement une confirmation. Pour toute question, notre partenaire au Congo vous contacte par WhatsApp ou téléphone. Vous recevez :', points: ['Votre numéro de commande', 'Le prix final, transport, douane et taxes compris', 'Le délai de livraison estimé', 'Les informations de paiement'], note: '✅ Jusqu’au paiement, vous pouvez annuler votre commande sans frais.' },
      { icon: Building2, color: '#F59E0B', bg: '#FFFBEB', title: 'Paiement sécurisé', desc: 'Vous payez votre partenaire contractuel au Congo, GERMANLINK BUSINESS SARLU (GLB-Solar) – par versement ou virement sur le compte professionnel à l’UBA, ou par d’autres modes de paiement indiqués sur la plateforme.', points: ['Paiement toujours sur un compte de société, jamais à un particulier', 'Votre numéro de commande comme référence', 'Paiement intégral ou acompte de 50 %, le reste à la livraison', 'Vous recevez une confirmation de paiement'], note: '✅ Ne payez jamais en espèces à un tiers.' },
      { icon: Package, color: '#009543', bg: '#F0FDF4', title: 'Achat en Allemagne', desc: 'Après votre paiement, GermanBusiness Link GmbH achète la marchandise auprès de fabricants et distributeurs en Allemagne et prépare l’export.', points: ['Achat sur le marché allemand', 'Vérification de l’état et des documents', 'Emballage export et documents d’expédition'], note: '📸 Sur demande, vous recevez des mises à jour.' },
      { icon: Ship, color: '#0EA5E9', bg: '#F0F9FF', title: 'Expédition vers le Congo', desc: 'La marchandise est expédiée par fret maritime vers Pointe-Noire.', points: ['Transport groupé en conteneur', 'Fret maritime jusqu’à Pointe-Noire', 'Mises à jour pendant le voyage'], note: '📦 Délai généralement de 8 à 14 semaines ; plus court si la marchandise est disponible au Congo.' },
      { icon: FileText, color: '#8B5CF6', bg: '#F5F3FF', title: 'Douane & importation', desc: 'Notre partenaire au Congo, GLB SARLU, s’occupe de :', points: ['Formalités douanières', 'Documents d’importation', 'Prise en charge de la marchandise au port'], note: '🛡️ Les droits et taxes figurent sur votre facture – sans frais cachés.' },
      { icon: MapPin, color: '#EF4444', bg: '#FFF1F2', title: 'Livraison au Congo', desc: 'Après le dédouanement, notre partenaire vous contacte et convient avec vous :', points: ['D’un enlèvement ou', 'D’une livraison à votre adresse (selon la ville)'], note: '🤝 Vous recevez votre produit en personne et confirmez la réception.' },
      { icon: HeadphonesIcon, color: '#F59E0B', bg: '#FFFBEB', title: 'Support client & garantie', desc: 'Notre partenaire et GLB vous accompagnent aussi après la livraison.', points: ['Support pour vos questions', 'Garantie selon les conditions du fabricant', 'Aide pour vos prochaines commandes'] },
    ],
    closing: '⭐ GLB – Simple. Sûr. Transparent.',
    closingDesc: 'Votre pont commercial entre l’Allemagne et le Congo.',
    closingBadge: 'Qualité du marché allemand',
    tabProcess: 'Processus',
    tabImprint: 'Mentions légales',
    mediaTitle: '📸 Domaines de produits',
    mediaSubtitle: 'Images d’illustration',
    mediaRoute: '🚢 Allemagne → Congo',
  },
  ln: {
    title: 'Ndenge GermanLink Business esalaka',
    subtitle: 'Nzela ya pete ya kosomba biloko ya zando ya Allemagne pona Congo – na standard ya qualité ya Allemagne.',
    badge: 'Pete · Ya sécurité · Transparent',
    steps: [
      { icon: ShoppingBag, color: '#0A5EB0', bg: '#EFF6FF', title: 'Pona mpe tinda commande', desc: 'Na germanlinkbusiness.de, okozwa biloko ya zando ya Allemagne – na ba prix, ba photo mpe ba ndimbola na Français, Lingala, Allemand mpe Anglais. Pona biloko na yo mpe tinda commande na yo mbala moko na plateforme.' },
      { icon: MessageCircle, color: '#25D366', bg: '#F0FDF4', title: 'Confirmation ya commande', desc: 'Nsima ya commande na yo, okozwa confirmation na yango moko. Soki ozali na mituna, partenaire na biso na Congo akobenga yo na WhatsApp to na téléphone. Okozwa:', points: ['Numéro ya commande na yo', 'Prix ya suka elongo na transport, douane mpe taxes', 'Ntango ya livraison oyo etalelami', 'Makambo ya paiement'], note: '✅ Liboso ya kofuta, okoki kolongola commande na yo kozanga frais.' },
      { icon: Building2, color: '#F59E0B', bg: '#FFFBEB', title: 'Paiement ya sécurité', desc: 'Ofutaka partenaire na yo ya kontara na Congo, GERMANLINK BUSINESS SARLU (GLB-Solar) – na banque to na virement na compte ya société na UBA, to na ba ndenge mosusu ya kofuta oyo ekolakisama na plateforme.', points: ['Paiement ntango nyonso na compte ya société, soki moke te na moto', 'Numéro ya commande na yo lokola référence', 'Kofuta nyonso to 50 % liboso, oyo etikali na livraison', 'Okozwa confirmation ya paiement'], note: '✅ Kofuta mbongo na maboko na moto mosusu te.' },
      { icon: Package, color: '#009543', bg: '#F0FDF4', title: 'Kosomba na Allemagne', desc: 'Nsima ya paiement na yo, GermanBusiness Link GmbH esombaka biloko epai ya ba fabricants mpe ba vendeurs na Allemagne mpe ebongisaka export.', points: ['Kosomba na zando ya Allemagne', 'Kotala état mpe ba documents', 'Kobamba pona export mpe ba documents ya envoi'], note: '📸 Soki olingi, okozwa ba mise à jour.' },
      { icon: Ship, color: '#0EA5E9', bg: '#F0F9FF', title: 'Envoi na Congo', desc: 'Biloko etindamaka na masuwa tii na Pointe-Noire.', points: ['Transport ya lisanga na container', 'Fret maritime tii Pointe-Noire', 'Ba mise à jour na nzela'], note: '📦 Mbala mingi ba semaines 8 tii 14; mokuse soki biloko ezali déjà na Congo.' },
      { icon: FileText, color: '#8B5CF6', bg: '#F5F3FF', title: 'Douane & import', desc: 'Partenaire na biso na Congo, GLB SARLU, asalaka:', points: ['Ba formalités ya douane', 'Ba documents ya import', 'Kozwa biloko na port'], note: '🛡️ Ba droits mpe taxes ezali na facture na yo – frais ya kobombama ezali te.' },
      { icon: MapPin, color: '#EF4444', bg: '#FFF1F2', title: 'Livraison na Congo', desc: 'Nsima ya douane, partenaire na biso akobenga yo mpe bokoyokana:', points: ['Kozwa yango yo moko to', 'Livraison epai na yo (selon ville)'], note: '🤝 Okozwa biloko na yo mpe okondimisa reception.' },
      { icon: HeadphonesIcon, color: '#F59E0B', bg: '#FFFBEB', title: 'Support ya clients & garantie', desc: 'Partenaire na biso mpe GLB bakolanda yo mpe nsima ya livraison.', points: ['Support pona mituna na yo', 'Garantie na conditions ya fabricant', 'Lisungi pona ba commande ya sima'] },
    ],
    closing: '⭐ GLB – Pete. Ya sécurité. Transparent.',
    closingDesc: 'Pont na yo ya mombongo kati na Allemagne mpe Congo.',
    closingBadge: 'Qualité ya zando ya Allemagne',
    tabProcess: 'Ndenge esalaka',
    tabImprint: 'Makambo ya légal',
    mediaTitle: '📸 Ba domaines ya biloko',
    mediaSubtitle: 'Ba photo ya ndakisa',
    mediaRoute: '🚢 Allemagne → Congo',
  },
  en: {
    title: 'How GermanLink Business works',
    subtitle: 'The simple way to order products from the German market to the Congo – to the German quality standard.',
    badge: 'Simple · Safe · Transparent',
    steps: [
      { icon: ShoppingBag, color: '#0A5EB0', bg: '#EFF6FF', title: 'Choose and order', desc: 'On germanlinkbusiness.de you will find products from the German market – with prices, pictures and descriptions in French, Lingala, German and English. Choose your product and place your order directly on the platform.' },
      { icon: MessageCircle, color: '#25D366', bg: '#F0FDF4', title: 'Order confirmation', desc: 'After ordering you automatically receive a confirmation. If anything is unclear, our partner in the Congo contacts you by WhatsApp or phone. You receive:', points: ['Your order number', 'The final price including transport, customs and taxes', 'The estimated delivery time', 'The payment details'], note: '✅ Until you pay, you can cancel your order free of charge.' },
      { icon: Building2, color: '#F59E0B', bg: '#FFFBEB', title: 'Secure payment', desc: 'You pay your contractual partner in the Congo, GERMANLINK BUSINESS SARLU (GLB-Solar) – by deposit or transfer to the business account at UBA, or with other payment methods shown on the platform.', points: ['Always to a company account, never to private persons', 'Your order number as the payment reference', 'Full payment or a 50 % deposit, the rest on delivery', 'You receive a payment confirmation'], note: '✅ Never pay cash to third parties.' },
      { icon: Package, color: '#009543', bg: '#F0FDF4', title: 'Purchasing in Germany', desc: 'After your payment, GermanBusiness Link GmbH buys the goods from manufacturers and retailers in Germany and prepares them for export.', points: ['Purchasing on the German market', 'Check of condition and documents', 'Export packaging and shipping papers'], note: '📸 Updates on request.' },
      { icon: Ship, color: '#0EA5E9', bg: '#F0F9FF', title: 'Shipping to the Congo', desc: 'The goods are shipped by sea to Pointe-Noire.', points: ['Consolidated container shipping', 'Sea freight to Pointe-Noire', 'Status updates during transit'], note: '📦 Usually 8 to 14 weeks; shorter if the goods are in stock in the Congo.' },
      { icon: FileText, color: '#8B5CF6', bg: '#F5F3FF', title: 'Customs & import', desc: 'Our partner in the Congo, GLB SARLU, handles:', points: ['Customs formalities', 'Import documents', 'Collecting the goods at the port'], note: '🛡️ Duties and taxes are shown on your invoice – no hidden costs.' },
      { icon: MapPin, color: '#EF4444', bg: '#FFF1F2', title: 'Delivery in the Congo', desc: 'After customs clearance, our partner contacts you to arrange:', points: ['Pick-up or', 'Delivery to your location (depending on the city)'], note: '🤝 You receive your product in person and confirm receipt.' },
      { icon: HeadphonesIcon, color: '#F59E0B', bg: '#FFFBEB', title: 'Customer support & warranty', desc: 'Our partner and GLB support you after delivery as well.', points: ['Help with questions', "Warranty according to the manufacturer's terms", 'Help with future orders'] },
    ],
    closing: '⭐ GLB – Simple. Safe. Transparent.',
    closingDesc: 'Your trade bridge between Germany and the Congo.',
    closingBadge: 'Quality from the German market',
    tabProcess: 'How it works',
    tabImprint: 'Legal notice',
    mediaTitle: '📸 Product areas',
    mediaSubtitle: 'Sample images',
    mediaRoute: '🚢 Germany → Congo',
  },
};

// ─── IMPRESSUM — Stand Dezember 2026 ─────────────────────────────────────────
// Plattformbetreiber: GermanBusiness Link GmbH i. G. (Deutschland), Marke „GermanLink Business (GLB)".
// Vertragspartner in der Republik Kongo: GERMANLINK BUSINESS SARLU (GLB-Solar), rechtlich selbständig.
// Nach der Eintragung ins Handelsregister: „i. G." entfernen, HRB-Nummer und USt-IdNr. eintragen.
const impressum = {
  de: {
    title: 'Impressum',
    sections: [
      {
        heading: '1. Allgemeine Angaben',
        lines: [
          'Marke: GermanLink Business (GLB)',
          'Die Plattform germanlinkbusiness.de wird von der GermanBusiness Link GmbH i. G. (Deutschland) betrieben.',
          'Vertragspartner der Kunden in der Republik Kongo ist die GERMANLINK BUSINESS SARLU (GLB-Solar). Sie übernimmt Verkauf, Rechnung, Zahlung, Verzollung und Lieferung im Kongo.',
          'Die GermanBusiness Link GmbH i. G. und die GERMANLINK BUSINESS SARLU sind rechtlich selbständige Gesellschaften.',
        ],
      },
      {
        heading: '2. Anbieter der Plattform (gemäß § 5 DDG)',
        lines: [
          'GermanBusiness Link GmbH i. G. (in Gründung)',
          'Burgwedeler Str. 156D, 30916 Isernhagen, Deutschland',
          'Vertreten durch den Geschäftsführer: Jérémie Mayindou',
          'Registergericht: Amtsgericht Hannover – die Eintragung ins Handelsregister erfolgt nach Abschluss der Gründung.',
          'USt-IdNr.: wird nach Erteilung ergänzt',
          'Mobil: +49 176 2289 6160',
          'Telefon: +49 511 4953 1791',
          'E-Mail: info@germanlinkbusiness.de',
        ],
      },
      {
        heading: '3. Vertragspartner in der Republik Kongo',
        lines: [
          'GERMANLINK BUSINESS SARLU (Geschäftsbezeichnung: GLB-Solar)',
          'Société à Responsabilité Limitée Unipersonnelle nach kongolesischem Recht',
          'Vertreten durch: Rebeca Bahoumina, Alleingesellschafterin und Geschäftsführerin',
          'Sitz: 336, rue Makita, Arrondissement 2 Bacongo, Brazzaville, Republik Kongo',
          'RCCM / NIU: werden ergänzt',
          'Telefon / WhatsApp: +242 06 789 55 09',
          'E-Mail: info-glb-solar@gmail.com',
        ],
      },
      {
        heading: '4. Inhaltlich verantwortlich (gemäß § 18 Abs. 2 MStV)',
        lines: [
          'Jérémie Mayindou, Burgwedeler Str. 156D, 30916 Isernhagen, Deutschland',
        ],
      },
      {
        heading: '5. Allgemeiner Kontakt',
        lines: ['E-Mail: info@germanlinkbusiness.de', 'Telefon / WhatsApp (Kongo): +242 06 789 55 09'],
      },
      {
        heading: 'Verbraucherstreitbeilegung',
        lines: ['Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.'],
      },
      {
        heading: 'Haftung für Inhalte',
        lines: [
          'Die Inhalte unserer Seiten wurden mit größter Sorgfalt erstellt. Für die Richtigkeit, Vollständigkeit und Aktualität können wir keine Gewähr übernehmen.',
          'Als Diensteanbieter sind wir für eigene Inhalte auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich.',
        ],
      },
      {
        heading: 'Urheberrecht',
        lines: ['Die erstellten Inhalte unterliegen dem deutschen Urheberrecht. Vervielfältigung bedarf der schriftlichen Zustimmung des Autors.'],
      },
      {
        heading: 'Datenschutz',
        lines: ['Informationen zur Verarbeitung personenbezogener Daten nach der DSGVO findest du in unserer Datenschutzerklärung.'],
      },
    ],
  },
  fr: {
    title: 'Mentions légales',
    sections: [
      {
        heading: '1. Informations générales',
        lines: [
          'Marque : GermanLink Business (GLB)',
          'La plateforme germanlinkbusiness.de est exploitée par GermanBusiness Link GmbH i. G. (Allemagne).',
          'Le partenaire contractuel des clients en République du Congo est GERMANLINK BUSINESS SARLU (GLB-Solar). Elle assure la vente, la facturation, le paiement, le dédouanement et la livraison au Congo.',
          'GermanBusiness Link GmbH i. G. et GERMANLINK BUSINESS SARLU sont des sociétés juridiquement distinctes.',
        ],
      },
      {
        heading: '2. Exploitant de la plateforme (§ 5 DDG, droit allemand)',
        lines: [
          'GermanBusiness Link GmbH i. G. (en cours de constitution)',
          'Burgwedeler Str. 156D, 30916 Isernhagen, Allemagne',
          'Représentée par le gérant : Jérémie Mayindou',
          'Tribunal d’enregistrement : Amtsgericht Hannover – l’immatriculation suivra la constitution.',
          'N° de TVA intracommunautaire : sera ajouté après attribution',
          'Mobile : +49 176 2289 6160',
          'Téléphone : +49 511 4953 1791',
          'E-mail : info@germanlinkbusiness.de',
        ],
      },
      {
        heading: '3. Partenaire contractuel en République du Congo',
        lines: [
          'GERMANLINK BUSINESS SARLU (enseigne : GLB-Solar)',
          'Société à Responsabilité Limitée Unipersonnelle de droit congolais',
          'Représentée par : Rebeca Bahoumina, associée unique et gérante',
          'Siège : 336, rue Makita, arrondissement 2 Bacongo, Brazzaville, République du Congo',
          'RCCM / NIU : seront ajoutés',
          'Téléphone / WhatsApp : +242 06 789 55 09',
          'E-mail : info-glb-solar@gmail.com',
        ],
      },
      {
        heading: '4. Responsable du contenu (§ 18 al. 2 MStV)',
        lines: [
          'Jérémie Mayindou, Burgwedeler Str. 156D, 30916 Isernhagen, Allemagne',
        ],
      },
      {
        heading: '5. Contact général',
        lines: ['E-mail : info@germanlinkbusiness.de', 'Téléphone / WhatsApp (Congo) : +242 06 789 55 09'],
      },
      {
        heading: 'Règlement des litiges de consommation',
        lines: ['Nous ne sommes ni disposés ni tenus de participer à une procédure de règlement des litiges devant un organisme de conciliation pour les consommateurs.'],
      },
      {
        heading: 'Clause de non-responsabilité',
        lines: ["Le contenu de nos pages a été créé avec le plus grand soin. Nous ne pouvons garantir l'exactitude, l'exhaustivité et l'actualité du contenu."],
      },
      {
        heading: "Droit d'auteur",
        lines: ["Le contenu est soumis au droit d'auteur allemand. La reproduction nécessite le consentement écrit de l'auteur."],
      },
      {
        heading: 'Protection des données',
        lines: ['Les informations sur le traitement des données personnelles selon le RGPD figurent dans notre politique de confidentialité.'],
      },
    ],
  },
  ln: {
    title: 'Makambo ya légal',
    sections: [
      {
        heading: '1. Makambo ya générale',
        lines: [
          'Marque : GermanLink Business (GLB)',
          'Plateforme germanlinkbusiness.de etambwisami na GermanBusiness Link GmbH i. G. (Allemagne).',
          'Partenaire ya kontara ya ba clients na République du Congo ezali GERMANLINK BUSINESS SARLU (GLB-Solar). Esalaka koteka, facture, paiement, douane mpe livraison na Congo.',
          'GermanBusiness Link GmbH i. G. mpe GERMANLINK BUSINESS SARLU ezali ba sociétés mibale oyo ekeseni na loi.',
        ],
      },
      {
        heading: '2. Motambwisi ya plateforme (§ 5 DDG, mibeko ya Allemagne)',
        lines: [
          'GermanBusiness Link GmbH i. G. (ezali naino na constitution)',
          'Burgwedeler Str. 156D, 30916 Isernhagen, Allemagne',
          'Emonisami na gérant : Jérémie Mayindou',
          'Tribunal ya registre : Amtsgericht Hannover – inscription ekosalema nsima ya constitution.',
          'Numéro ya TVA : ekobakisama nsima',
          'Mobile : +49 176 2289 6160',
          'Téléphone : +49 511 4953 1791',
          'E-mail : info@germanlinkbusiness.de',
        ],
      },
      {
        heading: '3. Partenaire ya kontara na République du Congo',
        lines: [
          'GERMANLINK BUSINESS SARLU (enseigne : GLB-Solar)',
          'Société à Responsabilité Limitée Unipersonnelle na mibeko ya Congo',
          'Emonisami na : Rebeca Bahoumina, associée unique mpe gérante',
          'Siège : 336, rue Makita, arrondissement 2 Bacongo, Brazzaville, République du Congo',
          'RCCM / NIU : ekobakisama',
          'Téléphone / WhatsApp : +242 06 789 55 09',
          'E-mail : info-glb-solar@gmail.com',
        ],
      },
      {
        heading: '4. Responsable ya contenu (§ 18 al. 2 MStV)',
        lines: [
          'Jérémie Mayindou, Burgwedeler Str. 156D, 30916 Isernhagen, Allemagne',
        ],
      },
      {
        heading: '5. Contact',
        lines: ['E-mail : info@germanlinkbusiness.de', 'Téléphone / WhatsApp (Congo) : +242 06 789 55 09'],
      },
      {
        heading: 'Kosilisa ba problèmes ya ba consommateurs',
        lines: ['Tolingi te mpe tozali na obligation te ya kokota na procédure ya conciliation ya ba consommateurs.'],
      },
      {
        heading: 'Responsabilité',
        lines: ['Makambo ya ba pages na biso esalemaki na bokebi mingi. Tokoki kondimisa te ete nyonso ezali ntango nyonso ya solo mpe ya sika.'],
      },
      {
        heading: "Droit d'auteur",
        lines: ['Makambo oyo ezali na se ya mibeko ya droit d’auteur ya Allemagne. Kozongela yango esengeli ndingisa ya écrit ya mokomi.'],
      },
      {
        heading: 'Protection ya données',
        lines: ['Makambo ya traitement ya données ya bato (RGPD) ezali na politique ya confidentialité na biso.'],
      },
    ],
  },
  en: {
    title: 'Legal notice',
    sections: [
      {
        heading: '1. General information',
        lines: [
          'Brand: GermanLink Business (GLB)',
          'The platform germanlinkbusiness.de is operated by GermanBusiness Link GmbH i. G. (Germany).',
          'The contractual partner for customers in the Republic of the Congo is GERMANLINK BUSINESS SARLU (GLB-Solar). It handles sales, invoicing, payment, customs clearance and delivery in the Congo.',
          'GermanBusiness Link GmbH i. G. and GERMANLINK BUSINESS SARLU are legally separate companies.',
        ],
      },
      {
        heading: '2. Platform provider (§ 5 DDG, German law)',
        lines: [
          'GermanBusiness Link GmbH i. G. (in formation)',
          'Burgwedeler Str. 156D, 30916 Isernhagen, Germany',
          'Represented by the managing director: Jérémie Mayindou',
          'Register court: Amtsgericht Hannover – registration will follow once the formation is complete.',
          'VAT ID: will be added once issued',
          'Mobile: +49 176 2289 6160',
          'Phone: +49 511 4953 1791',
          'Email: info@germanlinkbusiness.de',
        ],
      },
      {
        heading: '3. Contractual partner in the Republic of the Congo',
        lines: [
          'GERMANLINK BUSINESS SARLU (trading as GLB-Solar)',
          'Single-member limited liability company under Congolese law',
          'Represented by: Rebeca Bahoumina, sole shareholder and manager',
          'Registered office: 336, rue Makita, Arrondissement 2 Bacongo, Brazzaville, Republic of the Congo',
          'RCCM / NIU: to be added',
          'Phone / WhatsApp: +242 06 789 55 09',
          'Email: info-glb-solar@gmail.com',
        ],
      },
      {
        heading: '4. Responsible for content (§ 18 (2) MStV)',
        lines: [
          'Jérémie Mayindou, Burgwedeler Str. 156D, 30916 Isernhagen, Germany',
        ],
      },
      {
        heading: '5. General contact',
        lines: ['Email: info@germanlinkbusiness.de', 'Phone / WhatsApp (Congo): +242 06 789 55 09'],
      },
      {
        heading: 'Consumer dispute resolution',
        lines: ['We are neither willing nor obliged to take part in dispute resolution proceedings before a consumer arbitration board.'],
      },
      {
        heading: 'Liability for content',
        lines: ['The content of our pages has been created with great care. We cannot guarantee that it is correct, complete and up to date.'],
      },
      {
        heading: 'Copyright',
        lines: ["The content is subject to German copyright law. Reproduction requires the author's written consent."],
      },
      {
        heading: 'Data protection',
        lines: ['Information on how personal data is processed under the GDPR can be found in our privacy policy.'],
      },
    ],
  },
};

// ── Thema: Solaranlage · Traktor · Industriebackofen · Agrarpumpe ──────────
// Eigene Fotos: gleichen Dateinamen in /public/media/ ersetzen → auto-update
const MEDIA_IMAGES = [
  {
    src: '/media/delivery-1.jpg',
    fallback: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=600&q=80',
    label: 'Solaranlage',
  },
  {
    src: '/media/delivery-2.jpg',
    fallback: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=600&q=80',
    label: 'Traktor',
  },
  {
    src: '/media/delivery-3.jpg',
    fallback: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80',
    label: 'Industriebackofen',
  },
  {
    src: '/media/delivery-4.jpg',
    fallback: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=600&q=80',
    label: 'Agrarpumpe',
  },
  {
    src: '/media/delivery-5.jpg',
    fallback: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&q=80',
    label: 'Feldarbeit',
  },
  {
    src: '/media/delivery-6.jpg',
    fallback: 'https://images.unsplash.com/photo-1466611653911-95081537e5b7?w=600&q=80',
    label: 'Solar Afrika',
  },
];

// Einmal pro Seitenaufruf neu laden statt bei jedem Rendern
const MEDIA_VERSION = Date.now();

interface HowItWorksPageProps {
  initialTab?: 'process' | 'impressum';
}

export const HowItWorksPage: React.FC<HowItWorksPageProps> = ({ initialTab = 'process' }) => {
  const { language } = useLanguage();
  const lang: Lang = LANGS.includes(language as Lang) ? (language as Lang) : 'fr';
  const [tab, setTab] = useState<'process' | 'impressum'>(initialTab);

  const c = content[lang];
  const imp = impressum[lang];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Tabs */}
      <div className="bg-white border-b shadow-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex gap-2 sm:gap-6">
            <button
              onClick={() => setTab('process')}
              className={`py-3 px-2 text-xs sm:text-sm font-semibold border-b-2 transition whitespace-nowrap ${
                tab === 'process' ? 'border-[#009543] text-[#009543]' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              🌍 {c.tabProcess}
            </button>
            <button
              onClick={() => setTab('impressum')}
              className={`py-3 px-2 text-xs sm:text-sm font-semibold border-b-2 transition whitespace-nowrap ${
                tab === 'impressum' ? 'border-[#009543] text-[#009543]' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              📄 {c.tabImprint}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-3 sm:px-4 py-6 sm:py-10">

        {/* ── PROZESS TAB ── */}
        {tab === 'process' && (
          <>
            <div className="text-center mb-8 sm:mb-12">
              <span className="inline-block bg-[#009543] text-white text-xs font-bold px-4 py-1.5 rounded-full mb-3">
                {c.badge}
              </span>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-gray-900 mb-3 leading-tight px-2">
                🌍 {c.title}
              </h1>
              <p className="text-sm sm:text-base lg:text-lg text-gray-600 max-w-2xl mx-auto px-2">
                {c.subtitle}
              </p>
            </div>

            <div className="space-y-4 sm:space-y-6">
              {c.steps.map((step, i) => {
                const Icon = step.icon;
                return (
                  <div key={i} className="bg-white rounded-xl sm:rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="flex items-start gap-3 sm:gap-4 p-4 sm:p-6">
                      <div className="flex-shrink-0 flex flex-col items-center gap-2">
                        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm font-black text-white"
                          style={{ background: step.color }}>
                          {i + 1}
                        </div>
                        {i < c.steps.length - 1 && <div className="w-0.5 h-4 sm:h-6 bg-gray-200 rounded" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
                          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl flex items-center justify-center flex-shrink-0"
                            style={{ background: step.bg }}>
                            <Icon className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: step.color }} />
                          </div>
                          <h3 className="text-sm sm:text-base lg:text-lg font-bold text-gray-900 leading-tight">{step.title}</h3>
                        </div>
                        <p className="text-gray-600 text-xs sm:text-sm leading-relaxed mb-2 sm:mb-3">{step.desc}</p>
                        {(step as any).points && (
                          <ul className="space-y-1 sm:space-y-1.5 mb-2 sm:mb-3">
                            {(step as any).points.map((p: string, pi: number) => (
                              <li key={pi} className="flex items-start gap-2 text-xs sm:text-sm text-gray-700">
                                <span className="mt-0.5 w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full flex items-center justify-center flex-shrink-0 text-white text-xs font-bold"
                                  style={{ background: step.color }}>✓</span>
                                {p}
                              </li>
                            ))}
                          </ul>
                        )}
                        {(step as any).note && (
                          <div className="text-xs sm:text-sm font-semibold rounded-lg px-2 sm:px-3 py-1.5 sm:py-2"
                            style={{ background: step.bg, color: step.color }}>
                            {(step as any).note}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 sm:mt-12 bg-gradient-to-br from-[#009543] to-[#007535] text-white rounded-xl sm:rounded-2xl p-6 sm:p-8 text-center">
              <Star className="w-8 h-8 sm:w-10 sm:h-10 text-[#FFCE00] mx-auto mb-3 sm:mb-4" />
              <h2 className="text-xl sm:text-2xl font-black mb-2">{c.closing}</h2>
              <p className="text-sm sm:text-lg text-white/90">{c.closingDesc}</p>
              <div className="flex justify-center gap-4 sm:gap-6 mt-4 sm:mt-6 flex-wrap">
                <div className="flex items-center gap-2 text-sm"><Shield className="w-4 h-4 sm:w-5 sm:h-5 text-[#FFCE00]" /><span className="font-semibold">{c.closingBadge}</span></div>
                <div className="flex items-center gap-2 text-sm"><Globe className="w-4 h-4 sm:w-5 sm:h-5 text-[#FFCE00]" /><span className="font-semibold">Congo · Allemagne</span></div>
              </div>
            </div>
          </>
        )}

        {/* ── IMPRESSUM TAB ── */}
        {tab === 'impressum' && (
          <>
            <div className="bg-white rounded-xl sm:rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-8">
              <h1 className="text-xl sm:text-2xl font-black text-gray-900 mb-6 sm:mb-8 pb-4 border-b">
                📄 {imp.title}
              </h1>
              <div className="space-y-6 sm:space-y-8">
                {imp.sections.map((section, i) => (
                  <div key={i} className={i < 5 ? 'bg-gray-50 rounded-lg sm:rounded-xl p-3 sm:p-4 border border-gray-100' : ''}>
                    <h2 className={`text-sm sm:text-base font-bold mb-2 sm:mb-3 ${i < 5 ? 'text-[#009543]' : 'text-[#0A5EB0]'}`}>
                      {section.heading}
                    </h2>
                    <div className="space-y-1.5 sm:space-y-2">
                      {section.lines.map((line, li) => (
                        <p key={li} className={`text-xs sm:text-sm leading-relaxed ${
                          line.startsWith('──') ? 'text-gray-300 my-1' : 'text-gray-700'
                        }`}>
                          {line}
                        </p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t text-center text-xs text-gray-400">
                © {new Date().getFullYear()} GermanBusiness Link GmbH i. G. · GermanLink Business (GLB) · info@germanlinkbusiness.de
              </div>
            </div>

            {/* ── MEDIA GALLERY — Produktbereiche ── */}
            <div className="mt-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-1 h-6 bg-[#009543] rounded-full flex-shrink-0" />
                <h2 className="text-base sm:text-lg font-black text-gray-900">{c.mediaTitle}</h2>
                <span className="ml-auto text-xs text-gray-400 italic whitespace-nowrap">{c.mediaSubtitle}</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 grid-rows-2 gap-2 sm:gap-3" style={{ height: 320 }}>
                {MEDIA_IMAGES.map((img, i) => (
                  <div key={i} className={`${i < 2 ? 'row-span-2 ' : ''}rounded-2xl overflow-hidden bg-gray-100 relative group`}>
                    <img
                      src={`${img.src}?v=${MEDIA_VERSION}`}
                      alt={img.label}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => { (e.target as HTMLImageElement).src = img.fallback; }}
                    />
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <p className="text-white text-xs font-bold text-center">{img.label}</p>
                    </div>
                  </div>
                ))}
              </div>

              <p className="text-center text-xs text-gray-400 mt-3">{c.mediaRoute}</p>
            </div>
          </>
        )}

      </div>
    </div>
  );
};

