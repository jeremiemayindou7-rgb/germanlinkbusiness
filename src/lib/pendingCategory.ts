// Merkt sich, welche Kategorie auf der Startseite angeklickt wurde,
// damit die Kategorieseite sie beim Öffnen direkt auswählt.
// Datei: src/lib/pendingCategory.ts

const KEY = 'glb_pending_category';

// Vergleich unabhängig von Akzenten, Groß-/Kleinschreibung und „&"
export const normalizeCategoryName = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' et ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** Auf der Startseite aufrufen, bevor zur Kategorieseite navigiert wird. */
export function setPendingCategory(categoryName: string): void {
  try {
    sessionStorage.setItem(KEY, categoryName);
  } catch {
    /* Privatmodus o. Ä.: dann öffnet die Seite einfach ohne Auswahl */
  }
}

interface CategoryLike {
  id: string;
  name_de: string;
  name_fr: string;
  name_ln?: string;
  parent_id: string | null;
}

/**
 * Auf der Kategorieseite aufrufen, sobald die Kategorien geladen sind.
 * Gibt die ID der angeklickten Kategorie zurück (oder null) und löscht den Merker.
 */
export function takePendingCategory(categories: CategoryLike[]): string | null {
  if (!categories || categories.length === 0) return null;

  let wanted: string | null = null;
  try {
    wanted = sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
  if (!wanted) return null;

  const n = normalizeCategoryName(wanted);
  const matches = (c: CategoryLike) =>
    [c.name_fr, c.name_de, c.name_ln].some(name => name && normalizeCategoryName(name) === n);

  // Hauptkategorien zuerst, dann Unterkategorien
  const found = categories.find(c => c.parent_id === null && matches(c)) ?? categories.find(matches);

  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* ignorieren */
  }
  return found ? found.id : null;
}

// ─── Produkt aus „Nouveautés" ────────────────────────────────────────────────
const PRODUCT_KEY = 'glb_pending_product';

/** Auf der Startseite aufrufen, bevor zum Katalog navigiert wird. */
export function setPendingProduct(productId: string): void {
  try {
    sessionStorage.setItem(PRODUCT_KEY, productId);
  } catch {
    /* ignorieren */
  }
}

/** Im Katalog beim Öffnen aufrufen: gibt die Produkt-ID zurück (oder null) und löscht den Merker. */
export function takePendingProduct(): string | null {
  try {
    const id = sessionStorage.getItem(PRODUCT_KEY);
    if (id) sessionStorage.removeItem(PRODUCT_KEY);
    return id;
  } catch {
    return null;
  }
}

