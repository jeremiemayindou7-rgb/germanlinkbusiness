import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

// SUPABASE_URL und SUPABASE_SERVICE_ROLE_KEY sind in Supabase Edge Functions
// automatisch als Umgebungsvariablen verfügbar – dafür muss nichts manuell
// als Secret angelegt werden (nur OPENAI_API_KEY, wie bisher).
const supabaseAdmin = createClient(
  Deno.env.get("SUPABASE_URL") ?? "",
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface ChatRequest {
  message: string;
  sessionId: string;
  questionCount: number;
  language?: 'DE' | 'FR' | 'LN';
}

interface KnowledgeMatch {
  content: string;
  language: 'DE' | 'FR' | 'LN';
  confidence: number;
}

const KNOWLEDGE_BASE = `
# GermanLink Business Knowledge Base

## FAQ - Frequently Asked Questions

### Q1: What is GermanLink Business?
**[DE]** GermanLink Business ist eine Plattform, die afrikanische Unternehmer mit authentischen deutschen Produkten verbindet. Wir liefern echte Made in Germany Waren direkt aus Deutschland in den Kongo und garantieren Qualität und Zuverlässigkeit für Ihr Geschäft.

**[FR]** GermanLink Business est une plateforme qui connecte les entrepreneurs africains avec des produits allemands authentiques. Nous livrons des produits originaux Made in Germany directement d'Allemagne au Congo, garantissant qualité et fiabilité pour votre business.

**[LN]** GermanLink Business ezali plateforme oyo ekokangisa ba entrepreneurs ya Afrique na biloko ya solo ya Allemagne. Tozali kokabola biloko ya original Made in Germany banda Allemagne kino na Congo, tozali kopesa garantie ya qualité mpe fiabilité pona business na yo.

---

### Q2: How do I place an order?
**[EN]** Browse our product catalog, choose your product and place your order. Right after your order, you automatically receive an invoice by email. The payment options are listed on the invoice. Once we have received your payment, we deliver your order (see delivery times).

**[FR]** Parcourez notre catalogue, choisissez votre produit et passez votre commande. Juste après la commande, vous recevez automatiquement une facture par email. Les moyens de paiement figurent sur la facture. Dès réception de votre paiement, nous livrons votre commande (voir les délais de livraison).

**[LN]** Talá catalogue na biso, pona produit na yo mpe sala commande. Nsima ya commande, okozwa facture automatiquement na email. Ba moyens ya paiement ezali na facture. Soki tozwi paiement na yo, tokopesa commande na yo (talá ba délais ya livraison).

---

### Q3: What payment methods do you accept?
**[EN]** Payment is made by invoice. After your order, the invoice is sent to you automatically by email, and the available payment options are stated on the invoice.

**[FR]** Le paiement se fait sur facture. Après votre commande, la facture vous est envoyée automatiquement par email et les moyens de paiement disponibles y sont indiqués.

**[LN]** Paiement esalemi na facture. Nsima ya commande na yo, facture etindami na yo automatiquement na email, mpe ba moyens ya paiement ezali na facture.

---

### Q4: How long does shipping take?
**[EN]** The delivery time depends on where the product is in stock. Products in stock in Congo: delivery within up to 3 working days after we receive your payment. Products in stock in Germany: 4 to 8 weeks by container, or about 1 week by air freight. Freight costs are calculated according to the delivery location.

**[FR]** Le délai de livraison dépend du lieu où le produit est en stock. Produits en stock au Congo : livraison jusqu'à 3 jours ouvrables après réception du paiement. Produits en stock en Allemagne : 4 à 8 semaines par conteneur, ou environ 1 semaine par fret aérien. Les frais de transport sont calculés selon le lieu de livraison.

**[LN]** Ntango ya livraison ezali selon esika produit ezali na stock. Biloko oyo ezali na stock na Congo : livraison kino mikolo 3 ya mosala nsima ya kozwa paiement. Biloko oyo ezali na stock na Allemagne : ba semaines 4 kino 8 na container, to semaine moko na fret aérien. Ba frais ya transport ebongisami selon esika ya livraison.

---

### Q5: Are all products genuine Made in Germany?
**[EN]** Yes, 100%. All our products are sourced directly from verified German manufacturers and distributors. We guarantee authenticity and provide certificates of origin upon request.

**[FR]** Oui, à 100%. Tous nos produits proviennent directement de fabricants et distributeurs allemands vérifiés. Nous garantissons l'authenticité et fournissons des certificats d'origine sur demande.

**[LN]** Ee, 100%. Biloko nyonso ya biso euti directement na ba fabricants mpe ba distributeurs ya Allemagne oyo batalami. Tozali kopesa garantie ya authenticité mpe tokopesa ba certificats ya origine soki osengi.

---

### Q6: What is your return policy?
**[EN]** Complaints must be reported within 7 days after you receive the goods. Please contact our support by email or WhatsApp within this period.

**[FR]** Les réclamations doivent être signalées dans les 7 jours suivant la réception de la marchandise. Veuillez contacter notre support par email ou WhatsApp pendant ce délai.

**[LN]** Ba réclamations esengeli kopesama na mikolo 7 nsima ya kozwa biloko. Benga support na biso na email to WhatsApp na ntango wana.

---

### Q7: Do you offer bulk/wholesale pricing?
**[EN]** Yes! We specialize in bulk orders for businesses and entrepreneurs. Contact our sales team for volume discounts and custom container solutions. Minimum order quantities apply.

**[FR]** Oui! Nous nous spécialisons dans les commandes en gros pour les entreprises et les entrepreneurs. Contactez notre équipe commerciale pour des réductions sur volume et des solutions de conteneurs personnalisées. Des quantités minimales de commande s'appliquent.

**[LN]** Ee! Tozali na spécialisation ya ba commandes minene pona ba entreprises mpe ba entrepreneurs. Benga équipe na biso ya commerce pona ba réductions ya volume mpe ba solutions ya containers personnalisées. Ba quantités minimales ya commande esengeli.

---

### Q8: How can I track my order?
**[EN]** After your order, you receive a tracking number by email. Via the invoice you can check the status of your order at any time.

**[FR]** Après votre commande, vous recevez un numéro de suivi par email. Grâce à la facture, vous pouvez consulter à tout moment le statut de votre commande.

**[LN]** Nsima ya commande na yo, okozwa numéro ya kolanda na email. Na nzela ya facture, okoki kotala statut ya commande na yo ntango nyonso.

---

### Q9: What products can I order?
**[EN]** Our catalog has four categories: Solar & Energy, Agriculture & Agrotechnology, Refrigeration & Market Equipment, and Tools & Machines. Browse the catalog or contact us if you are looking for a specific item.

**[FR]** Notre catalogue comprend quatre catégories : Solaire & Énergie, Agriculture & Agrotechnique, Réfrigération & Équipement de marché, et Outils & Machines. Parcourez le catalogue ou contactez-nous si vous cherchez un article précis.

**[LN]** Catalogue na biso ezali na ba catégories 4 : Solaire & Énergie, Agriculture & Agrotechnique, Réfrigération & Équipement de marché, mpe Outils & Machines. Talá catalogue to benga biso soki ozali koluka produit moko ya sikisiki.

---

### Q10: Is my payment secure?
**[EN]** You pay by invoice, so you do not enter any payment details on our website. The invoice is sent automatically by email after your order, and it lists the payment options.

**[FR]** Vous payez sur facture, vous n'avez donc aucune donnée de paiement à saisir sur notre site. La facture est envoyée automatiquement par email après votre commande et indique les moyens de paiement.

**[LN]** Ofuti na facture, yango wana osengeli kokoma ba données ya paiement na site na biso te. Facture etindami automatiquement na email nsima ya commande mpe emonisi ba moyens ya paiement.

---

### Q11: Do you provide product warranties?
**[EN]** Yes. All products come with manufacturer warranties valid internationally. We provide warranty documentation and assist with claims if needed. Warranty periods vary by product type.

**[FR]** Oui. Tous les produits sont livrés avec des garanties fabricant valables internationalement. Nous fournissons la documentation de garantie et aidons avec les réclamations si nécessaire. Les périodes de garantie varient selon le type de produit.

**[LN]** Ee. Biloko nyonso ezali na ba garanties ya fabricant oyo ezali valable na mokili mobimba. Tozali kopesa documentation ya garantie mpe tozali kosunga na ba réclamations soki esengeli. Ba périodes ya garantie ekeseni selon type ya biloko.

---

### Q12: Can I request specific products not in the catalog?
**[EN]** Yes! We can source almost any German product for you. Submit a request with product details, and our team will provide a quote within 48 hours. Minimum order values may apply for custom requests.

**[FR]** Oui! Nous pouvons nous procurer presque tous les produits allemands pour vous. Soumettez une demande avec les détails du produit, et notre équipe fournira un devis dans les 48 heures. Des valeurs de commande minimales peuvent s'appliquer pour les demandes personnalisées.

**[LN]** Ee! Tokoki kozwa biloko nyonso ya Allemagne pona yo. Tinda demande na ba détails ya biloko, mpe équipe na biso ekopesa devis na ba heures 48. Ba valeurs minimales ya commande ekoki kozala pona ba demandes personnalisées.

---

### Q13: What are your business hours?
**[EN]** Our customer support is available Monday to Friday, 9:00 AM to 6:00 PM (Central European Time). For urgent inquiries, email us at info@germanlinkbusiness.de or WhatsApp: Germany +49 157 35169452 / Congo +242 06 561 8265.

**[FR]** Notre support client est disponible du lundi au vendredi, de 9h00 à 18h00 (heure d'Europe centrale). Pour les demandes urgentes, envoyez-nous un email à info@germanlinkbusiness.de ou WhatsApp: Allemagne +49 157 35169452 / Congo +242 06 561 8265.

**[LN]** Support na biso ya ba clients ezali disponible banda lundi kino vendredi, 9h00 kino 18h00 (heure ya Europe centrale). Pona ba demandes urgentes, tinda email na info@germanlinkbusiness.de to WhatsApp: Allemagne +49 157 35169452 / Congo +242 06 561 8265.

---

### Q14: Why choose German products?
**[EN]** German products are globally recognized for superior quality, durability, precision engineering, and reliability. They last longer, perform better, and provide excellent value for businesses seeking long-term success.

**[FR]** Les produits allemands sont mondialement reconnus pour leur qualité supérieure, leur durabilité, leur ingénierie de précision et leur fiabilité. Ils durent plus longtemps, fonctionnent mieux et offrent une excellente valeur pour les entreprises cherchant un succès à long terme.

**[LN]** Biloko ya Allemagne eyebani na mokili mobimba pona qualité supérieure, durabilité, ingénierie ya précision mpe fiabilité. Ekowumela ntango molayi, ezali kosala malamu mpe ezali kopesa valeur ya malamu pona ba entreprises oyo bazali koluka succès ya ntango molayi.

---

### Q15: Incoterms, customs and import taxes
**[EN]** For private customers we deliver under the Incoterm FCA. For business customers, the terms are agreed individually. For details, please contact our support.

**[FR]** Pour les clients particuliers, nous livrons selon l'Incoterm FCA. Pour les entreprises, les conditions sont convenues au cas par cas. Pour plus de détails, veuillez contacter notre support.

**[LN]** Pona ba clients particuliers, tozali kopesa selon Incoterm FCA. Pona ba entreprises, ba conditions ekosalama selon accord. Pona ba détails, benga support na biso.

---

### Q16: Contact Information
**[EN]**
- Email: info@germanlinkbusiness.de
- WhatsApp: Germany +49 157 35169452 / Congo +242 06 561 8265
- Germany: GermanBusiness Link GmbH, Burgwedlerstr. 156d, 30916 Isernhagen, Germany
- Congo: GLB-Solar, Arrondissement 2 Bacongo, 336 rue Makita, Brazzaville, Congo-Brazzaville
- Hours: Monday-Friday, 9:00-18:00 CET

**[FR]**
- Email: info@germanlinkbusiness.de
- WhatsApp: Allemagne +49 157 35169452 / Congo +242 06 561 8265
- Allemagne: GermanBusiness Link GmbH, Burgwedlerstr. 156d, 30916 Isernhagen, Allemagne
- Congo: GLB-Solar, Arrondissement 2 Bacongo, 336 rue Makita, Brazzaville, Congo-Brazzaville
- Horaires: Lundi-Vendredi, 9h00-18h00 CET

**[LN]**
- Email: info@germanlinkbusiness.de
- WhatsApp: Allemagne +49 157 35169452 / Congo +242 06 561 8265
- Allemagne: GermanBusiness Link GmbH, Burgwedlerstr. 156d, 30916 Isernhagen, Allemagne
- Congo: GLB-Solar, Arrondissement 2 Bacongo, 336 rue Makita, Brazzaville, Congo-Brazzaville
- Ba heures: Lundi-Vendredi, 9h00-18h00 CET
`;

function detectLanguage(text: string): 'DE' | 'FR' | 'LN' {
  const lowerText = text.toLowerCase();

  const lingalaWords = ['ezali', 'biloko', 'pona', 'na', 'mpe', 'tokoki', 'tozali', 'okoki', 'banda', 'kino', 'nyonso'];
  const frenchWords = ['comment', 'combien', 'puis-je', 'est-ce', 'sont', 'avez-vous', 'pouvez-vous', 'où', 'quand', 'pourquoi'];
  const germanWords = ['wie', 'was', 'können', 'haben', 'sind', 'wo', 'wann', 'warum', 'ist', 'welche'];

  let lingalaScore = 0;
  let frenchScore = 0;
  let germanScore = 0;

  lingalaWords.forEach(word => {
    if (lowerText.includes(word)) lingalaScore++;
  });

  frenchWords.forEach(word => {
    if (lowerText.includes(word)) frenchScore++;
  });

  germanWords.forEach(word => {
    if (lowerText.includes(word)) germanScore++;
  });

  if (lingalaScore > frenchScore && lingalaScore > germanScore) return 'LN';
  if (germanScore > frenchScore) return 'DE';
  return 'FR';
}

function searchKnowledge(query: string, language: 'DE' | 'FR' | 'LN'): KnowledgeMatch | null {
  const lowerQuery = query.toLowerCase();

  const keywords = lowerQuery.split(' ').filter(word => word.length > 3);

  const sections = KNOWLEDGE_BASE.split('---');

  let bestMatch: KnowledgeMatch | null = null;
  let bestScore = 0;

  for (const section of sections) {
    const langPattern = new RegExp(`\\*\\*\\[${language}\\]\\*\\*\\s*([^*]+)(?=\\*\\*\\[|$)`, 's');
    const match = section.match(langPattern);

    if (match) {
      const content = match[1].trim();
      let score = 0;

      keywords.forEach(keyword => {
        const regex = new RegExp(keyword, 'gi');
        const matches = section.match(regex);
        if (matches) {
          score += matches.length;
        }
      });

      if (score > bestScore && score > 0) {
        bestScore = score;
        bestMatch = {
          content,
          language,
          confidence: Math.min(score / keywords.length, 1.0)
        };
      }
    }
  }

  return bestMatch;
}

// ── Live-Produktkatalog aus Supabase ──────────────────────────────────────────
interface ProductRow {
  name: string;
  name_de?: string | null;
  name_fr?: string | null;
  description?: string | null;
  description_de?: string | null;
  description_fr?: string | null;
  category?: string | null;
  sale_price?: number | null;
}

async function fetchProductCatalog(): Promise<ProductRow[]> {
  const { data, error } = await supabaseAdmin
    .from("products")
    .select("name, name_de, name_fr, description, description_de, description_fr, category, sale_price")
    .eq("stock_status", "available")
    .limit(200);

  if (error) {
    console.error("[chat] fetchProductCatalog error:", error);
    return [];
  }
  return data ?? [];
}

function formatProductCatalog(products: ProductRow[], language: 'DE' | 'FR' | 'LN'): string {
  if (products.length === 0) return "";

  const byCategory: Record<string, ProductRow[]> = {};
  for (const p of products) {
    const cat = p.category || "Sonstige";
    if (!byCategory[cat]) byCategory[cat] = [];
    byCategory[cat].push(p);
  }

  const nameFor = (p: ProductRow) => (language === "DE" ? p.name_de : p.name_fr) || p.name;
  const descFor = (p: ProductRow) => (language === "DE" ? p.description_de : p.description_fr) || p.description || "";

  const lines = Object.entries(byCategory).map(([cat, items]) => {
    const rows = items
      .map(p => `  - ${nameFor(p)}: ${p.sale_price ?? "?"}€${descFor(p) ? " – " + descFor(p).slice(0, 100) : ""}`)
      .join("\n");
    return `### ${cat}\n${rows}`;
  });

  return lines.join("\n\n");
}

async function callOpenAI(
  userMessage: string,
  context: string | null,
  language: 'DE' | 'FR' | 'LN',
  productCatalog: string,
): Promise<string> {
  const apiKey = Deno.env.get('OPENAI_API_KEY');

  if (!apiKey) {
    throw new Error('OPENAI_API_KEY not configured');
  }

  const languageNames = {
    'DE': 'German',
    'FR': 'French',
    'LN': 'Lingala'
  };

  const systemPrompt = `You are a helpful customer support assistant for GermanLink Business, a platform that sells authentic German products to Congo.

CRITICAL RULES:
1. NEVER hallucinate or invent information
2. If you don't have certain information from the provided context, say "I'm not certain about that" and recommend contacting support
3. Keep responses concise (max 6-8 lines unless user asks for details)
4. Be friendly and professional
5. ALWAYS respond in ${languageNames[language]}
6. Do NOT invent prices, delivery times, addresses, or policies
7. If the context doesn't contain the answer, admit it honestly
8. If asked about specific products, prices, or availability, use ONLY the CURRENT PRODUCT CATALOG below – never invent products or prices that are not listed there

${context ? `Use ONLY this verified information to answer:\n${context}` : 'No specific FAQ context provided for this question.'}

${productCatalog ? `## CURRENT PRODUCT CATALOG (live, ${language}):\n${productCatalog}` : '## CURRENT PRODUCT CATALOG: No products currently available.'}`;

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage }
        ],
        temperature: 0.3,
        max_tokens: 500
      })
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0].message.content.trim();
  } catch (error) {
    console.error('OpenAI error:', error);
    throw error;
  }
}

function getSupportMessage(language: 'DE' | 'FR' | 'LN'): string {
  const messages = {
    'DE': '\n\nFür weitere Unterstützung kontaktieren Sie bitte unseren Support:\n📧 info@germanlinkbusiness.de\n📱 WhatsApp: Deutschland +49 157 35169452 / Kongo +242 06 561 8265',
    'FR': '\n\nPour plus d\'assistance, veuillez contacter notre support:\n📧 info@germanlinkbusiness.de\n📱 WhatsApp: Allemagne +49 157 35169452 / Congo +242 06 561 8265',
    'LN': '\n\nPona lisalisi mosusu, benga support na biso:\n📧 info@germanlinkbusiness.de\n📱 WhatsApp: Allemagne +49 157 35169452 / Congo +242 06 561 8265'
  };
  return messages[language];
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { message, sessionId, questionCount, language: userLanguage }: ChatRequest = await req.json();

    if (!message || !sessionId) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    const language = userLanguage || detectLanguage(message);

    const knowledgeMatch = searchKnowledge(message, language);

    const catalogProducts = await fetchProductCatalog();
    const productCatalog = formatProductCatalog(catalogProducts, language);

    let response: string;

    if (knowledgeMatch && knowledgeMatch.confidence > 0.3) {
      response = await callOpenAI(message, knowledgeMatch.content, language, productCatalog);
    } else {
      response = await callOpenAI(message, null, language, productCatalog);
    }

    if (questionCount >= 4) {
      response += getSupportMessage(language);
    }

    return new Response(
      JSON.stringify({
        response,
        language,
        questionCount: questionCount + 1,
        usedKnowledge: knowledgeMatch !== null
      }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        }
      }
    );
  } catch (error) {
    console.error('Chat error:', error);
    return new Response(
      JSON.stringify({
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error'
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});


