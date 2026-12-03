import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import {
  DEFAULT_BUSINESS_CONFIG,
  buildWhatsAppUrl,
  type BusinessConfig,
} from '@/config/business';
import { apiClient } from '@/services/api';

interface WhatsAppLogPayload {
  message: string;
  productId?: string;
  productName?: string;
  category?: string;
  color?: string;
  size?: string;
}

interface StoreSettingsContextValue {
  settings: BusinessConfig;
  refreshSettings: () => Promise<void>;
  openWhatsApp: (payload: WhatsAppLogPayload) => void;
}

const StoreSettingsContext = createContext<StoreSettingsContextValue | null>(null);

export function StoreSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<BusinessConfig>(DEFAULT_BUSINESS_CONFIG);

  const refreshSettings = useCallback(async () => {
    try {
      const res = await apiClient.get('/settings');
      if (res.data.success && res.data.settings) {
        setSettings((prev) => ({
          ...prev,
          ...res.data.settings,
          heroHeadline: prev.heroHeadline,
          heroSubtext: prev.heroSubtext,
        }));
      }
    } catch {
      // Keep default config
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  const openWhatsApp = useCallback(
    (payload: WhatsAppLogPayload) => {
      const url = buildWhatsAppUrl(payload.message, settings.whatsappInternational);
      window.open(url, '_blank', 'noopener,noreferrer');

      // Non-blocking capture of WhatsApp enquiry in backend for Admin tracking
      apiClient
        .post('/enquiries', {
          name: 'WhatsApp Visitor',
          phone: 'Via WhatsApp',
          productId: payload.productId,
          productName: payload.productName,
          category: payload.category,
          color: payload.color,
          size: payload.size,
          message: payload.message,
          channel: 'whatsapp',
        })
        .catch(() => {
          // Non-blocking
        });
    },
    [settings.whatsappInternational],
  );

  return (
    <StoreSettingsContext.Provider value={{ settings, refreshSettings, openWhatsApp }}>
      {children}
    </StoreSettingsContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStoreSettings(): StoreSettingsContextValue {
  const ctx = useContext(StoreSettingsContext);
  if (!ctx) {
    throw new Error('useStoreSettings must be used inside StoreSettingsProvider');
  }
  return ctx;
}
