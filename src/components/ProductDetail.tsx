import React, { useState, useEffect, useRef } from 'react';
import { X, ShoppingCart, Star, FileText, ChevronDown, Truck, ShieldCheck, MessageCircle, CheckCircle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { AuthModal } from './AuthModal';
import { CheckoutModal } from './CheckoutModal';

interface Product {
  id: string;
  name: string;
  name_de?: string;
  name_fr?: string;
  name_ln?: string;
  description: string;
  description_de?: string;
  description_fr?: string;
  description_ln?: string;
  category: string;
  category_de?: string;
  category_fr?: string;
  category_ln?: string;
  sale_price: number;
  condition: string;
  image_url: string;
  images?: string[]; // ── NEU: weitere importierte Bilder (eBay/ADEMAX), zusätzlich zu image_url
  stock_status: string;
  source_type: 'own' | 'ebay' | 'vendor';
  ebay_url?: string;
  seller_id?: string;
}

interface Review {
  id: string;
  rating: number;
  comment: string;
  reviewer_name: string;
  created_at: string;
}

interface ProductDetailProps {
  productId: string;
  onClose: () => void;
  onCategoryFilter?: (category: string) => void;
}

// ── Übersetzte Texte für feste Beschriftungen in dieser Datei ─────────────
// Französisch ist die Standardsprache (Fallback für alle anderen Sprachen).
type UiLang = 'fr' | 'de' | 'ln' | 'en';
const UI: Record<UiLang, {
  badgeOwn: string; badgeVendor: string; badgeEbay: string;
  ebayPriceNote: string; order: string; getQuote: string;
  similar: string; nameAndPhoneRequired: string; infoTitle: string;
  inStock: string; delivery: string; secure: string; support: string;
  waButton: string; waQuestion: string;
}> = {
  fr: {
    badgeOwn: 'Produit GLB', badgeVendor: 'Revendeur', badgeEbay: 'Import eBay',
    ebayPriceNote: 'Prix GLB, majoration de 20 % incluse', order: 'Commander',
    getQuote: 'Obtenir le prix avec livraison', similar: 'Produits similaires',
    nameAndPhoneRequired: 'Veuillez indiquer votre nom et votre numéro de téléphone.',
    infoTitle: 'Informations sur ce produit',
    inStock: 'En stock', delivery: 'Livraison à domicile', secure: 'Paiement sur facture', support: 'Support WhatsApp',
    waButton: 'Poser une question sur WhatsApp',
    waQuestion: "Bonjour GLB-Solar, j'ai une question sur le produit :",
  },
  de: {
    badgeOwn: 'GLB Produkt', badgeVendor: 'Händler', badgeEbay: 'eBay Import',
    ebayPriceNote: 'GLB-Preis inkl. 20 % Aufschlag', order: 'Bestellen',
    getQuote: 'Preis mit Lieferung erhalten', similar: 'Ähnliche Produkte',
    nameAndPhoneRequired: 'Bitte Name und Telefonnummer angeben.',
    infoTitle: 'Info zu diesem Artikel',
    inStock: 'Auf Lager', delivery: 'Lieferung nach Hause', secure: 'Zahlung per Rechnung', support: 'WhatsApp-Support',
    waButton: 'Frage per WhatsApp stellen',
    waQuestion: 'Guten Tag GLB-Solar, ich habe eine Frage zum Produkt:',
  },
  ln: {
    badgeOwn: 'Produit GLB', badgeVendor: 'Mosombisi', badgeEbay: 'Import eBay',
    ebayPriceNote: 'Ntalo ya GLB, 20 % ebakisami', order: 'Somba',
    getQuote: 'Zwa ntalo na livraison', similar: 'Biloko ya ndenge moko',
    nameAndPhoneRequired: 'Koma nkombo mpe numéro ya telefone na yo.',
    infoTitle: 'Makambo na produit oyo',
    inStock: 'Ezali', delivery: 'Kokɔtisa na ndako', secure: 'Kofuta na facture', support: 'Lisalisi na WhatsApp',
    waButton: 'Senga na WhatsApp',
    waQuestion: 'Mbote GLB-Solar, nazali na motuna na produit oyo:',
  },
  en: {
    badgeOwn: 'GLB product', badgeVendor: 'Dealer', badgeEbay: 'eBay import',
    ebayPriceNote: 'GLB price incl. 20% surcharge', order: 'Order',
    getQuote: 'Get price with delivery', similar: 'Similar products',
    nameAndPhoneRequired: 'Please enter your name and phone number.',
    infoTitle: 'About this item',
    inStock: 'In stock', delivery: 'Home delivery', secure: 'Pay by invoice', support: 'WhatsApp support',
    waButton: 'Ask a question on WhatsApp',
    waQuestion: 'Hello GLB-Solar, I have a question about the product:',
  },
};

// WhatsApp Business-Nummer von GLB (Deutschland, +49 157 35169452) – internationales Format ohne + und ohne 0
const GLB_WHATSAPP = '4915735169452';

// Entfernt HTML-Reste aus importierten Feldern, z. B. '<span itemprop="name">Diesel</span>'
const stripHtml = (v?: string | null) => (v ?? '').replace(/<[^>]*>/g, '').trim();

export const ProductDetail: React.FC<ProductDetailProps> = ({ productId: initialProductId, onClose }) => {
  // Interne ID: wechselt beim Klick auf ein ähnliches Produkt, ohne dass der Parent etwas tun muss
  const [productId, setProductId] = useState(initialProductId);
  useEffect(() => { setProductId(initialProductId); }, [initialProductId]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showInfo, setShowInfo] = useState(false);

  const { t, language, formatPrice } = useLanguage();
  const ui = UI[(['fr', 'de', 'ln', 'en'] as const).includes(language as UiLang) ? (language as UiLang) : 'fr'];
  const { user } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [averageRating, setAverageRating] = useState(0);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [imageError, setImageError] = useState(false);

  // ── NEU: Galerie-Status ──────────────────────────────────────────────────
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [thumbErrors, setThumbErrors] = useState<Set<number>>(new Set());

  const [showQuoteForm, setShowQuoteForm] = useState(false);
  const [quoteSent, setQuoteSent] = useState(false);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteForm, setQuoteForm] = useState({
    customer_name: '',
    customer_phone: '',
    customer_location: '',
    message: '',
    price_proposal: '',
  });
  const [similarProducts, setSimilarProducts] = useState<any[]>([]);
  const [showCheckout, setShowCheckout] = useState(false);

  const fallbackImage = 'https://images.pexels.com/photos/1229861/pexels-photo-1229861.jpeg';

  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    comment: '',
    reviewer_name: '',
  });

  // ── NEU: Galerie-Bilder zusammenstellen ──────────────────────────────────
  // Reihenfolge: image_url zuerst (Hauptbild), danach alle weiteren aus images[],
  // Duplikate werden entfernt, leere/undefined Werte rausgefiltert.
  const galleryImages: string[] = product
    ? Array.from(
        new Set(
          [product.image_url, ...(product.images ?? [])].filter(
            (url): url is string => !!url
          )
        )
      )
    : [];

  // ── Übersetzte Produktfelder: zuerst die gewählte Sprache, dann Französisch,
  // zuletzt das Originalfeld (oft Deutsch, z. B. bei ADEMAX/eBay-Importen)
  const pick = (field: 'name' | 'description' | 'category'): string => {
    if (!product) return '';
    const p = product as unknown as Record<string, string | undefined>;
    return stripHtml(p[`${field}_${language}`]) || stripHtml(p[`${field}_fr`]) || stripHtml(p[field]);
  };
  const productName = pick('name');
  const productDescription = pick('description');

  // Kurzbeschreibung oben (max. ~160 Zeichen, am Satzende abgeschnitten)
  const shortDescription = (() => {
    const text = productDescription.replace(/\s+/g, ' ').trim();
    if (text.length <= 160) return text;
    const cut = text.slice(0, 160);
    const stop = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '));
    return stop > 60 ? cut.slice(0, stop + 1) : cut.replace(/\s+\S*$/, '') + '…';
  })();
  // Ausklappbarer Bereich: ganze Beschreibung als Stichpunkte (ein Satz = ein Punkt)
  const infoPoints = (productDescription.replace(/\s+/g, ' ').trim().match(/[^.!?]+[.!?]*/g) || [])
    .map(x => x.trim())
    .filter(x => x.length > 3);
  const hasMoreInfo = productDescription.length > shortDescription.length;
  const localizedCategory = product
    ? stripHtml((product as unknown as Record<string, string | undefined>)[`category_${language}`]) ||
      stripHtml(product.category_fr)
    : '';
  const categoryLabel = localizedCategory || (product ? t(stripHtml(product.category)) : '');

  const openWhatsApp = () => {
    const msg = encodeURIComponent(`${ui.waQuestion} ${productName}`);
    window.open(`https://wa.me/${GLB_WHATSAPP}?text=${msg}`, '_blank');
  };

  useEffect(() => {
    fetchProductDetails();
    fetchReviews();
  }, [productId]);

  // Galerie zurücksetzen, wenn ein neues Produkt geladen wird
  useEffect(() => {
    setActiveImageIndex(0);
    setThumbErrors(new Set());
    setImageError(false);
    setShowInfo(false);
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [productId]);

  const fetchSimilarProducts = async (category: string) => {
    const { data } = await supabase
      .from('products')
      .select('id, name, name_fr, name_de, name_ln, sale_price, image_url, source_type')
      .eq('stock_status', 'available')
      .eq('category', category)
      .neq('id', productId)
      .limit(2);
    setSimilarProducts(data || []);
  };

  const fetchProductDetails = async () => {
    try {
      const { data, error } = await supabase.from('products').select('*').eq('id', productId).single();
      if (error) throw error;
      setProduct(data);
      if (data?.category) fetchSimilarProducts(data.category);
    } catch (error) { console.error('Error fetching product:', error); }
    finally { setLoading(false); }
  };

  const fetchReviews = async () => {
    try {
      const { data, error } = await supabase.from('reviews').select('*').eq('product_id', productId).order('created_at', { ascending: false });
      if (error) throw error;
      setReviews(data || []);
      if (data && data.length > 0) {
        const avg = data.reduce((sum, r) => sum + r.rating, 0) / data.length;
        setAverageRating(Math.round(avg * 10) / 10);
      }
    } catch (error) { console.error('Error fetching reviews:', error); }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !product) return;
    try {
      const { error } = await supabase.from('reviews').insert({
        product_id: productId, user_id: user.id, rating: reviewForm.rating,
        comment: reviewForm.comment, reviewer_name: reviewForm.reviewer_name || 'Anonyme',
      });
      if (error) throw error;
      setShowReviewForm(false);
      setReviewForm({ rating: 5, comment: '', reviewer_name: '' });
      fetchReviews();
    } catch (error: any) { alert(error.message); }
  };

  const handleSubmitQuote = async () => {
    if (!quoteForm.customer_name || !quoteForm.customer_phone) {
      alert(ui.nameAndPhoneRequired);
      return;
    }
    setQuoteLoading(true);
    try {
      const { error } = await supabase.from('quote_requests').insert({
        product_id: productId,
        customer_name: quoteForm.customer_name,
        customer_phone: quoteForm.customer_phone,
        customer_location: quoteForm.customer_location || null,
        message: quoteForm.message || null,
        price_proposal: quoteForm.price_proposal ? parseFloat(quoteForm.price_proposal) : null,
        status: 'pending',
      });
      if (error) throw error;
      setQuoteSent(true);
      setShowQuoteForm(false);
    } catch (error: any) { alert(error.message); }
    finally { setQuoteLoading(false); }
  };

  const SourceBadge = () => {
    if (!product) return null;
    const badges = {
      own:    { label: ui.badgeOwn,    color: 'bg-[#0A5EB0] text-white' },
      vendor: { label: ui.badgeVendor, color: 'bg-[#00A86B] text-white' },
      ebay:   { label: ui.badgeEbay,   color: 'bg-orange-500 text-white' },
    };
    const b = badges[product.source_type] || badges.own;
    return <span className={`text-xs font-bold px-2 py-1 rounded-full ${b.color}`}>{b.label}</span>;
  };

  const ActionButtons = () => {
    if (!product) return null;
    if (product.source_type === 'ebay') {
      return (
        <div className="space-y-3">
          {quoteSent ? (
            <div className="bg-green-50 border border-green-300 text-green-700 rounded-lg p-4 text-center font-bold text-sm">
              ✅ {t('quote_sent_success')}
            </div>
          ) : (
            <button
              onClick={() => setShowQuoteForm(!showQuoteForm)}
              className="w-full flex items-center justify-center gap-2 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-bold transition text-sm"
            >
              <FileText className="w-4 h-4" />
              {ui.getQuote}
            </button>
          )}
          {showQuoteForm && !quoteSent && (
            <div className="border-2 border-orange-200 rounded-xl p-3 space-y-2 bg-orange-50">
              <h4 className="font-bold text-[#1C1C1C] text-sm">{t('quote_form_title')}</h4>
              {[
                { ph: t('quote_name_placeholder'), key: 'customer_name', type: 'text' },
                { ph: t('quote_phone_placeholder'), key: 'customer_phone', type: 'tel' },
                { ph: t('quote_location_placeholder'), key: 'customer_location', type: 'text' },
                { ph: t('quote_price_placeholder'), key: 'price_proposal', type: 'number' },
              ].map(f => (
                <input key={f.key} type={f.type} placeholder={f.ph}
                  value={quoteForm[f.key as keyof typeof quoteForm]}
                  onChange={e => setQuoteForm({ ...quoteForm, [f.key]: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E5E5E5] rounded-lg text-sm" />
              ))}
              <textarea placeholder={t('quote_message_placeholder')} value={quoteForm.message}
                onChange={e => setQuoteForm({ ...quoteForm, message: e.target.value })}
                rows={2} className="w-full px-3 py-2 border border-[#E5E5E5] rounded-lg text-sm resize-none" />
              <div className="flex gap-2">
                <button onClick={handleSubmitQuote} disabled={quoteLoading}
                  className="flex-1 py-2 bg-orange-500 text-white rounded-lg font-bold text-sm disabled:opacity-50">
                  {quoteLoading ? t('quote_sending') : t('quote_submit')}
                </button>
                <button onClick={() => setShowQuoteForm(false)}
                  className="flex-1 py-2 border border-[#E5E5E5] rounded-lg font-bold text-sm text-gray-600">
                  {t('cancel')}
                </button>
              </div>
            </div>
          )}
        </div>
      );
    }
    // GLB/eigene Produkte → Commander
    return (
      <div className="space-y-3">
        <button
          onClick={() => {
            if (!user) { setShowAuthModal(true); return; }
            setShowCheckout(true);
          }}
          className="w-full flex items-center justify-center gap-2 py-3 bg-[#009543] hover:bg-[#007a36] text-white rounded-lg font-bold transition text-sm shadow-md"
        >
          <ShoppingCart className="w-5 h-5" />
          <span>{ui.order}</span>
        </button>
      </div>
    );
  };

  if (loading) return (
    <div style={{position:'fixed',top:0,left:0,right:0,bottom:0,background:'rgba(0,0,0,0.5)',zIndex:9999,display:'flex',alignItems:'center',justifyContent:'center'}}>
      <div className="bg-white rounded-lg p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#0A5EB0] border-t-transparent mx-auto"></div>
      </div>
    </div>
  );

  if (!product) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 z-[9999] flex items-end sm:items-center justify-center sm:p-4"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      {/* Mobile: slide up; Desktop: centered */}
      <div
        ref={scrollRef}
        className="bg-white w-full sm:max-w-4xl rounded-t-2xl sm:rounded-2xl overflow-y-auto"
        style={{
          maxHeight: 'min(90dvh, calc(100dvh - 64px))',
          WebkitOverflowScrolling: 'touch',
        }}
      >

        {/* Sticky header */}
        <div className="sticky top-0 bg-white border-b px-4 py-3 flex items-center justify-between z-10">
          <h2 className="text-base sm:text-xl font-bold text-gray-900 truncate pr-4">{t('product_details')}</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition flex-shrink-0">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-3 sm:p-6">
          <div className="grid sm:grid-cols-2 gap-4 sm:gap-6 mb-4 sm:mb-6">

            {/* Bild-Galerie */}
            <div>
              <div className="relative pb-[75%] sm:pb-[100%] bg-gray-200 rounded-lg overflow-hidden mb-3">
                {galleryImages.length > 0 && !imageError ? (
                  <img
                    src={galleryImages[activeImageIndex] ?? galleryImages[0]}
                    alt={productName}
                    className="absolute inset-0 w-full h-full object-cover"
                    onError={() => setImageError(true)}
                  />
                ) : (
                  <img src={fallbackImage} alt={productName}
                    className="absolute inset-0 w-full h-full object-cover" />
                )}
              </div>

              {/* Miniaturansichten – nur anzeigen wenn mehr als 1 Bild */}
              {galleryImages.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {galleryImages.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => { setActiveImageIndex(idx); setImageError(false); }}
                      className={`relative flex-shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden border-2 transition ${
                        activeImageIndex === idx ? 'border-[#0A5EB0]' : 'border-transparent hover:border-gray-300'
                      }`}
                    >
                      <img
                        src={thumbErrors.has(idx) ? fallbackImage : img}
                        alt={`${productName} ${idx + 1}`}
                        className="w-full h-full object-cover"
                        onError={() => setThumbErrors(prev => new Set(prev).add(idx))}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Infos */}
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="text-xs text-[#0099CC] uppercase font-bold">{categoryLabel}</span>
                <span className="text-gray-300">•</span>
                <span className="text-xs text-[#F4B400] font-bold bg-[#F4B400] bg-opacity-10 px-2 py-0.5 rounded">{t(product.condition)}</span>
                <SourceBadge />
              </div>

              <h1 className="text-lg sm:text-2xl font-bold text-[#1C1C1C] mb-2 sm:mb-3 leading-tight">{productName}</h1>

              {averageRating > 0 && (
                <div className="flex items-center gap-2 mb-2">
                  <div className="flex">
                    {[1,2,3,4,5].map(star => (
                      <Star key={star} className={`w-4 h-4 ${star <= averageRating ? 'fill-[#FBDE4A] text-[#FBDE4A]' : 'text-gray-300'}`} />
                    ))}
                  </div>
                  <span className="text-xs text-gray-600">{averageRating} ({reviews.length})</span>
                </div>
              )}

              {shortDescription && (
                <p className="text-gray-600 text-sm leading-relaxed mb-3 sm:mb-4">{shortDescription}</p>
              )}

              {/* Preis */}
              <div className="text-2xl sm:text-3xl font-bold text-[#00A86B] mb-3 sm:mb-4">
                {product.sale_price > 0
                  ? formatPrice(product.sale_price)
                  : <span className="text-xl text-gray-400">–</span>}
                {product.source_type === 'ebay' && (
                  <span className="block text-xs text-orange-500 font-normal mt-0.5">{ui.ebayPriceNote}</span>
                )}
              </div>

              {product.stock_status === 'available' && (
                <div className="flex items-center gap-1.5 text-sm font-bold text-[#00A86B] -mt-2 mb-3 sm:mb-4">
                  <CheckCircle className="w-4 h-4" />
                  <span>{ui.inStock}</span>
                </div>
              )}

              <ActionButtons />

              {/* WhatsApp statt Nachrichtenformular: funktioniert immer, ohne Login */}
              <button
                type="button"
                onClick={openWhatsApp}
                className="w-full mt-3 flex items-center justify-center gap-2 py-2.5 border-2 border-[#25D366] text-[#128C7E] hover:bg-[#25D366] hover:text-white rounded-lg font-bold transition text-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{ui.waButton}</span>
              </button>

              {/* Vertrauenszeile */}
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                {[
                  { Icon: Truck, label: ui.delivery },
                  { Icon: ShieldCheck, label: ui.secure },
                  { Icon: MessageCircle, label: ui.support },
                ].map(({ Icon, label }) => (
                  <div key={label} className="flex flex-col items-center gap-1 text-[11px] sm:text-xs text-gray-600 leading-tight">
                    <Icon className="w-5 h-5 text-[#0A5EB0]" />
                    <span>{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Info zu diesem Artikel (ausklappbar) ── */}
          {hasMoreInfo && (
            <div className="border-t pt-3 mb-4">
              <button
                type="button"
                onClick={() => setShowInfo(v => !v)}
                aria-expanded={showInfo}
                className="w-full flex items-center justify-between py-2 text-left"
              >
                <span className="text-base sm:text-lg font-bold text-[#1C1C1C]">{ui.infoTitle}</span>
                <ChevronDown className={`w-5 h-5 text-gray-500 transition-transform ${showInfo ? 'rotate-180' : ''}`} />
              </button>
              {showInfo && (
                infoPoints.length > 1 ? (
                  <ul className="list-disc pl-5 space-y-1.5 text-sm text-gray-700 leading-relaxed mt-1">
                    {infoPoints.map((pt, i) => <li key={i}>{pt}</li>)}
                  </ul>
                ) : (
                  <p className="text-sm text-gray-700 leading-relaxed mt-1 whitespace-pre-line">{productDescription}</p>
                )
              )}
            </div>
          )}

          {/* Reviews */}
          <div className="border-t pt-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base sm:text-xl font-bold text-[#1C1C1C]">{t('reviews')} ({reviews.length})</h3>
              {user && !showReviewForm && (
                <button onClick={() => setShowReviewForm(true)}
                  className="px-3 py-1.5 bg-[#F4B400] rounded-lg font-bold transition text-[#1C1C1C] text-sm">
                  {t('add_review')}
                </button>
              )}
            </div>

            {showReviewForm && (
              <form onSubmit={handleSubmitReview} className="bg-gray-50 p-3 rounded-lg mb-4 border border-[#E5E5E5]">
                <div className="mb-3">
                  <label className="block text-sm font-bold text-[#1C1C1C] mb-1">{t('your_rating')}</label>
                  <div className="flex gap-1">
                    {[1,2,3,4,5].map(star => (
                      <button key={star} type="button" onClick={() => setReviewForm({ ...reviewForm, rating: star })}>
                        <Star className={`w-7 h-7 ${star <= reviewForm.rating ? 'fill-[#FBDE4A] text-[#FBDE4A]' : 'text-gray-300'}`} />
                      </button>
                    ))}
                  </div>
                </div>
                <textarea value={reviewForm.comment} onChange={e => setReviewForm({ ...reviewForm, comment: e.target.value })}
                  rows={2} placeholder={t('your_review')}
                  className="w-full px-3 py-2 border border-[#E5E5E5] rounded-lg text-sm resize-none mb-2" />
                <input type="text" value={reviewForm.reviewer_name}
                  onChange={e => setReviewForm({ ...reviewForm, reviewer_name: e.target.value })}
                  placeholder={t('your_name_optional')}
                  className="w-full px-3 py-2 border border-[#E5E5E5] rounded-lg text-sm mb-2" />
                <div className="flex gap-2">
                  <button type="submit" className="flex-1 py-2 bg-[#0A5EB0] text-white rounded-lg font-bold text-sm">{t('submit_review')}</button>
                  <button type="button" onClick={() => setShowReviewForm(false)} className="flex-1 py-2 bg-[#E5E5E5] rounded-lg font-medium text-sm">{t('cancel')}</button>
                </div>
              </form>
            )}

            {reviews.length === 0 ? (
              <p className="text-gray-500 text-center py-6 text-sm">{t('no_reviews')}</p>
            ) : (
              <div className="space-y-3">
                {reviews.map(review => (
                  <div key={review.id} className="border-b pb-3">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <div className="flex">
                          {[1,2,3,4,5].map(star => (
                            <Star key={star} className={`w-3.5 h-3.5 ${star <= review.rating ? 'fill-[#FBDE4A] text-[#FBDE4A]' : 'text-gray-300'}`} />
                          ))}
                        </div>
                        <span className="font-medium text-sm text-gray-900">{review.reviewer_name || 'Anonyme'}</span>
                      </div>
                      <span className="text-xs text-gray-500">{new Date(review.created_at).toLocaleDateString()}</span>
                    </div>
                    {review.comment && <p className="text-gray-600 text-sm">{review.comment}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── Ähnliche Produkte: 2 aus derselben Kategorie, ganz unten ── */}
          {similarProducts.length > 0 && (
            <div className="border-t pt-4 mt-6">
              <h3 className="text-base sm:text-xl font-bold text-[#1C1C1C] mb-3">{ui.similar}</h3>
              <div className="grid grid-cols-2 gap-3">
                {similarProducts.map(p => {
                  const name = stripHtml(p[`name_${language}`]) || stripHtml(p.name_fr) || stripHtml(p.name);
                  return (
                    <button
                      type="button"
                      key={p.id}
                      onClick={() => setProductId(p.id)}
                      className="text-left bg-white rounded-xl overflow-hidden border border-gray-200 hover:border-[#0A5EB0] hover:shadow-md transition"
                    >
                      <div className="relative pb-[75%] bg-gray-100">
                        <img
                          src={p.image_url || fallbackImage}
                          alt={name}
                          className="absolute inset-0 w-full h-full object-cover"
                          onError={e => { e.currentTarget.src = fallbackImage; }}
                        />
                      </div>
                      <div className="p-2.5">
                        <p className="text-xs sm:text-sm font-semibold text-gray-800 line-clamp-2 leading-snug">{name}</p>
                        <p className="text-sm sm:text-base font-bold text-[#00A86B] mt-1">
                          {p.sale_price > 0 ? formatPrice(p.sale_price) : '–'}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
      {showCheckout && product && (
        <CheckoutModal
          isOpen={showCheckout}
          onClose={() => setShowCheckout(false)}
          singleProduct={{
            id: product.id,
            name: productName,
            sale_price: product.sale_price,
            source_type: product.source_type,
          }}
        />
      )}
    </div>
  );
};



