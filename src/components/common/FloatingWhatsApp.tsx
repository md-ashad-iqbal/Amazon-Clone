import { MessageCircle } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useStoreSettings } from '@/context/StoreSettingsContext';

export default function FloatingWhatsApp() {
  const { openWhatsApp } = useStoreSettings();
  const { pathname } = useLocation();

  // Hide on admin dashboard so it doesn't crowd mobile admin action buttons
  if (pathname.startsWith('/admin')) return null;

  const handleClick = () => {
    openWhatsApp({
      message:
        'Hello KGN GARMENTS, I would like to explore your jeans collection and check available sizes and prices.',
    });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Chat on WhatsApp with KGN GARMENTS"
      className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 rounded-full bg-[#25D366] px-4 py-3 text-sm font-bold text-white shadow-lift transition hover:scale-105 hover:bg-[#1FB858] active:scale-95 sm:bottom-6 sm:right-6"
    >
      <MessageCircle className="h-5 w-5 fill-white text-white" />
      <span className="hidden sm:inline">WhatsApp Order</span>
    </button>
  );
}
