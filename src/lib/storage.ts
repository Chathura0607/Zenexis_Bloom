import {
  AppSettings,
  BookshopOrder,
  CVData,
  CertificateDraft,
  CustomPrintDesign,
  NoticeDesign,
  NumberPlateDraft,
  SavedDesign,
  SavedDocument,
  SavedWorksheet,
  StickerTemplate,
  ArtAsset,
} from "./types";

const DB_NAME = "zenexis-bloom-db";
const DB_VERSION = 3;

export type StoreName =
  | "designs"
  | "templates"
  | "assets"
  | "cvs"
  | "worksheets"
  | "documents"
  | "notices"
  | "customPrints"
  | "numberPlates"
  | "certificates"
  | "orders";

const ALL_STORES: StoreName[] = [
  "designs",
  "templates",
  "assets",
  "cvs",
  "worksheets",
  "documents",
  "notices",
  "customPrints",
  "numberPlates",
  "certificates",
  "orders",
];

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      for (const s of ALL_STORES) {
        if (!db.objectStoreNames.contains(s)) {
          db.createObjectStore(s, { keyPath: "id" });
        }
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function idbGetAll<T>(store: StoreName): Promise<T[]> {
  try {
    const db = await openDB();
    return await new Promise<T[]>((resolve, reject) => {
      const tx = db.transaction(store, "readonly");
      const req = tx.objectStore(store).getAll();
      req.onsuccess = () => resolve((req.result as T[]) || []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function idbPut<T extends { id: string }>(store: StoreName, item: T): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(store, "readwrite");
      tx.objectStore(store).put(item);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // fallback silently if SSR
  }
}

export async function idbDelete(store: StoreName, id: string): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(store, "readwrite");
      tx.objectStore(store).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore
  }
}

export async function idbClearAll(): Promise<void> {
  try {
    const db = await openDB();
    await Promise.all(
      ALL_STORES.map(
        (store) =>
          new Promise<void>((resolve) => {
            const tx = db.transaction(store, "readwrite");
            tx.objectStore(store).clear();
            tx.oncomplete = () => resolve();
            tx.onerror = () => resolve();
          })
      )
    );
  } catch {
    // ignore
  }
}

export function getSettings(suffix: string): AppSettings {
  const defaults: AppSettings = {
    theme: "light",
    language: "si",
    typingMode: "en",
    defaultDesignLanguage: "English",
    customSubjects: [],
  };
  if (typeof window === "undefined") return defaults;
  try {
    const theme = (localStorage.getItem("zenexis-theme:global") as AppSettings["theme"]) || "light";
    const language = (localStorage.getItem("zenexis-language:global") as AppSettings["language"]) || "si";
    const typingMode = (localStorage.getItem(`zenexis-typing-mode:${suffix}`) as AppSettings["typingMode"]) || "en";
    const defaultDesignLanguage =
      (localStorage.getItem(`zenexis-design-language:${suffix}`) as AppSettings["defaultDesignLanguage"]) || "English";
    const customSubjectsRaw = localStorage.getItem(`zenexis-custom-subjects:${suffix}`);
    const customSubjects = customSubjectsRaw ? (JSON.parse(customSubjectsRaw) as string[]) : [];
    return { theme, language, typingMode, defaultDesignLanguage, customSubjects };
  } catch {
    return defaults;
  }
}

export function saveSettings(suffix: string, settings: AppSettings): void {
  if (typeof window === "undefined") return;
  localStorage.setItem("zenexis-theme:global", settings.theme);
  localStorage.setItem("zenexis-language:global", settings.language);
  localStorage.setItem(`zenexis-typing-mode:${suffix}`, settings.typingMode);
  localStorage.setItem(`zenexis-design-language:${suffix}`, settings.defaultDesignLanguage);
  localStorage.setItem(`zenexis-custom-subjects:${suffix}`, JSON.stringify(settings.customSubjects));
}

export interface StorageSummary {
  designs: number;
  customTemplates: number;
  customAssets: number;
  cvs: number;
  worksheets: number;
  documents: number;
  notices: number;
  customPrints: number;
  numberPlates: number;
  certificates: number;
  orders: number;
}

export async function getStorageSummary(): Promise<StorageSummary> {
  const [designs, templates, assets, cvs, worksheets, documents, notices, customPrints, numberPlates, certificates, orders] =
    await Promise.all([
      idbGetAll<SavedDesign>("designs"),
      idbGetAll<StickerTemplate>("templates"),
      idbGetAll<ArtAsset>("assets"),
      idbGetAll<CVData>("cvs"),
      idbGetAll<SavedWorksheet>("worksheets"),
      idbGetAll<SavedDocument>("documents"),
      idbGetAll<NoticeDesign>("notices"),
      idbGetAll<CustomPrintDesign>("customPrints"),
      idbGetAll<NumberPlateDraft>("numberPlates"),
      idbGetAll<CertificateDraft>("certificates"),
      idbGetAll<BookshopOrder>("orders"),
    ]);
  return {
    designs: designs.length,
    customTemplates: templates.length,
    customAssets: assets.length,
    cvs: cvs.length,
    worksheets: worksheets.length,
    documents: documents.length,
    notices: notices.length,
    customPrints: customPrints.length,
    numberPlates: numberPlates.length,
    certificates: certificates.length,
    orders: orders.length,
  };
}

export interface StudioBackupPayload {
  version: number;
  exportedAt: string;
  stores: Record<StoreName, { id: string }[]>;
}

export async function exportAllDataBackup(): Promise<StudioBackupPayload> {
  const stores = {} as Record<StoreName, { id: string }[]>;
  for (const s of ALL_STORES) {
    stores[s] = await idbGetAll<{ id: string }>(s);
  }
  return {
    version: DB_VERSION,
    exportedAt: new Date().toISOString(),
    stores,
  };
}

export async function importAllDataBackup(payload: StudioBackupPayload): Promise<number> {
  if (!payload || typeof payload !== "object" || !payload.stores) {
    throw new Error("Invalid backup file format");
  }
  let imported = 0;
  for (const s of ALL_STORES) {
    const items = payload.stores[s];
    if (!Array.isArray(items)) continue;
    for (const item of items) {
      if (item && typeof item === "object" && typeof item.id === "string") {
        await idbPut(s, item);
        imported++;
      }
    }
  }
  return imported;
}
