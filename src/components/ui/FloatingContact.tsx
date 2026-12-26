import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Phone } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

const PHONE_TEL = "+998908088789";
const L = {
  quote: { uz: "Narxni bilish", ru: "Узнать цену", eng: "Get a price" },
  call: { uz: "Qo'ng'iroq qilish", ru: "Позвонить", eng: "Call us" },
};

/** Always-visible "Get a price" button, plus a call button on phones. Hidden on the contact page itself. */
const FloatingContact: React.FC = () => {
  const { t } = useLanguage();
  const { pathname } = useLocation();
  if (pathname.startsWith("/contact-us")) return null;

  return (
    <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2 sm:bottom-6 sm:right-6">
      <a
        href={`tel:${PHONE_TEL}`}
        aria-label={t(L.call)}
        className="flex h-12 w-12 items-center justify-center rounded-full border border-[#ECECEC] bg-white text-[#E88029] shadow-[0_6px_24px_rgba(0,0,0,0.12)] transition-transform hover:scale-105 md:hidden"
      >
        <Phone size={18} />
      </a>
      <Link
        to="/contact-us"
        className="flex h-12 items-center rounded-full bg-[#E88029] px-6 text-[15px] font-medium text-white shadow-[0_6px_24px_rgba(232,128,41,0.35)] transition-transform hover:scale-[1.03]"
      >
        {t(L.quote)}
      </Link>
    </div>
  );
};

export default FloatingContact;
