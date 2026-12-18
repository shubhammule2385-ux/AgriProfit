import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import en from '../locales/en.json';
import mr from '../locales/mr.json';
import { useApp } from './AppContext';
import { updateFarmerProfileApi } from '../utils/farmerApi';

const DICTIONARIES = { en, mr };
const STORAGE_KEY_LANG = 'agriprofit_lang_v1';

const LanguageContext = createContext(null);

function normalizeLang(value) {
  if (!value) return 'en';
  const lower = String(value).toLowerCase();
  if (lower === 'mr' || lower.startsWith('marathi')) return 'mr';
  return 'en';
}

function resolveKey(dict, key) {
  return key.split('.').reduce((acc, part) => {
    if (acc && typeof acc === 'object' && part in acc) return acc[part];
    return undefined;
  }, dict);
}

function interpolate(text, vars) {
  if (!vars || typeof text !== 'string') return text;
  return text.replace(/\{\{(\w+)\}\}/g, (_, name) =>
    vars[name] !== undefined && vars[name] !== null ? String(vars[name]) : ''
  );
}

export function LanguageProvider({ children }) {
  const { token, farmer, isAuthenticated, updateFarmerState, showToast } = useApp();
  const [language, setLanguageState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_LANG);
      return normalizeLang(saved);
    } catch {
      return 'en';
    }
  });
  const [savingLanguage, setSavingLanguage] = useState(false);
  const lastSyncedFarmerLangRef = useRef('');

  // Keep <html lang="..."> updated for proper Devanagari font rendering
  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem(STORAGE_KEY_LANG, language);
    } catch {
      // ignore storage errors
    }
  }, [language]);

  // Restore saved preferredLanguage from MongoDB after login / reload
  useEffect(() => {
    if (!isAuthenticated || !farmer?.id) {
      lastSyncedFarmerLangRef.current = '';
      return;
    }
    const marker = `${farmer.id}:${farmer.preferredLanguage || 'English'}`;
    if (lastSyncedFarmerLangRef.current === marker) return;
    lastSyncedFarmerLangRef.current = marker;
    if (farmer.preferredLanguage) {
      setLanguageState(normalizeLang(farmer.preferredLanguage));
    }
  }, [isAuthenticated, farmer?.id, farmer?.preferredLanguage]);

  const setLanguage = useCallback(
    async (nextInput, { persist = true, notify = true } = {}) => {
      const next = normalizeLang(nextInput);
      const apiValue = next === 'mr' ? 'Marathi' : 'English';

      setLanguageState(next);
      try {
        localStorage.setItem(STORAGE_KEY_LANG, next);
      } catch {
        // ignore storage errors
      }

      if (persist && isAuthenticated && token) {
        setSavingLanguage(true);
        try {
          const data = await updateFarmerProfileApi(token, {
            preferredLanguage: apiValue,
          });
          if (data?.farmer) {
            lastSyncedFarmerLangRef.current = `${data.farmer.id}:${data.farmer.preferredLanguage}`;
            updateFarmerState(data.farmer);
          }
          if (notify) {
            const label = next === 'mr' ? 'मराठी' : 'English';
            showToast(
              interpolate(DICTIONARIES[next].toasts.languageSaved, { lang: label }),
              'success'
            );
          }
        } catch (err) {
          showToast(err.message || 'Could not save language preference.', 'error');
        } finally {
          setSavingLanguage(false);
        }
      }
    },
    [isAuthenticated, token, updateFarmerState, showToast]
  );

  const t = useCallback(
    (key, vars) => {
      const primary = resolveKey(DICTIONARIES[language], key);
      const fallback = resolveKey(DICTIONARIES.en, key);
      const raw = primary !== undefined ? primary : fallback !== undefined ? fallback : key;
      return typeof raw === 'string' ? interpolate(raw, vars) : key;
    },
    [language]
  );

  const cropLabel = useCallback(
    (cropName) => {
      if (!cropName) return '';
      const lower = String(cropName).trim().toLowerCase();
      if (lower === 'red onion') return t('crops.redOnion');
      if (lower === 'onion') return t('crops.onion');
      if (lower === 'soybean') return t('crops.soybean');
      if (lower === 'soyabean') return t('crops.soyabean');
      if (lower === 'pomegranate') return t('crops.pomegranate');
      if (lower === 'cotton') return t('crops.cotton');
      if (lower.includes('tur')) return t('crops.tur');
      return cropName;
    },
    [t]
  );

  const unitLabel = useCallback(
    (unit) => {
      if (!unit) return t('common.quintal');
      const lower = String(unit).toLowerCase();
      if (lower.includes('kilogram')) return t('units.kilogram');
      if (lower.includes('metric ton')) return t('units.metricTon');
      if (lower.includes('crate')) return t('units.crates');
      return t('common.quintal');
    },
    [t]
  );

  const statusLabel = useCallback(
    (status) => {
      if (!status) return t('status.available');
      const lower = String(status).toLowerCase();
      if (lower === 'sold') return t('status.sold');
      if (lower === 'reserved') return t('status.reserved');
      return t('status.available');
    },
    [t]
  );

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        savingLanguage,
        t,
        cropLabel,
        unitLabel,
        statusLabel,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
  return ctx;
}
