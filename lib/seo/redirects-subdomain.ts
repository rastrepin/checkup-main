import redirects from './redirects-subdomain.json';
import { normalizePath } from './approved-routes';

// 301 карток лікарів Tilda на сторінки лікарів піддоменів клінік (09.12.2026, Симбіотика: Рудик, Кіт).
// Збіг – за uid товару Tilda в будь-якому каталозі: «<каталог>/tproduct/<id блоку>-<uid>[-<слаг>]».
// Ціль – абсолютна адреса піддомену (прецедент – abroadRules у next.config.ts), статус 301.
// Правила для next.config.ts будує той самий JSON; тут – збіг для фільтра Tilda-sitemap.

export interface SubdomainRedirect {
  /** uid товару Tilda (картка tproduct). */
  uid?: string;
  /** Або точна адреса сторінки Tilda (напр. сторінка клініки /ukr/rokl). */
  source?: string;
  destination: string;
  note?: string;
}

export const SUBDOMAIN_REDIRECTS: readonly SubdomainRedirect[] = redirects as SubdomainRedirect[];

/** Адреса картки Tilda, яку забирає 301 на піддомен: її не має бути в sitemap-tilda.xml і sitemap-store.xml. */
export function isSubdomainRedirectSource(pathname: string): boolean {
  const p = normalizePath(pathname);
  return SUBDOMAIN_REDIRECTS.some((r) =>
    r.source ? normalizePath(r.source) === p : r.uid ? new RegExp(`/tproduct/\\d+-${r.uid}(?:-|$)`).test(p) : false,
  );
}
