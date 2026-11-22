

import AnimatedImage from './AnimatedImage';
import React, { useMemo } from "react";
import type { FC } from "react";
import { Link } from "react-router-dom";
import { Phone, Mail, MapPin, ArrowUpRight } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import type { LocalizedString } from "../../context/LanguageContext";
import backgroundImageUrl from "../../assets/Footer_bg_img.webp";

export interface FooterLink {
  label: LocalizedString;
  href: string;
  external?: boolean;
}

interface FooterProps {
  backgroundImageAlt?: string;
  heading?: LocalizedString;
  ctaText?: LocalizedString;
  ctaLink?: string;
  navLabel?: LocalizedString;
  navLinks?: FooterLink[];
  socialLabel?: LocalizedString;
  socialLinks?: FooterLink[];
  contactLabel?: LocalizedString;
  phone?: string;
  email?: string;
  address?: LocalizedString;
  copyrightText?: LocalizedString;
  privacyPolicyLink?: string;
  termsOfUseLink?: string;
}

const DEFAULT_NAV_LINKS: FooterLink[] = [
  { label: { ru: "Р“Р»Р°РІРЅР°СЏ", uz: "Bosh sahifa", eng: "Home" }, href: "/" },
  { label: { ru: "РџСЂРѕРґСѓРєС‚С‹", uz: "Mahsulotlar", eng: "Products" }, href: "/products" },
  { label: { ru: "РћС‚СЂР°СЃР»Рё", uz: "Tarmoqlar", eng: "Industries" }, href: "/industries" },
  { label: { ru: "РљРѕРЅС‚Р°РєС‚С‹", uz: "Kontaktlar", eng: "Contact" }, href: "/contact-us" },
  { label: { ru: "Рћ РЅР°СЃ", uz: "Biz haqimizda", eng: "About" }, href: "/about" },
];

const DEFAULT_SOCIAL_LINKS: FooterLink[] = [
  { label: { ru: "Instagram", uz: "Instagram", eng: "Instagram" }, href: "https://instagram.com", external: true },
  { label: { ru: "Facebook", uz: "Facebook", eng: "Facebook" }, href: "https://facebook.com", external: true },
  { label: { ru: "Twitter", uz: "Twitter", eng: "Twitter" }, href: "https://twitter.com", external: true },
];

interface AnimatedTextLinkProps {
  href: string;
  label: string | null;
  className?: string;
  textClassName?: string;
  external?: boolean;
}

const AnimatedTextLink: FC<AnimatedTextLinkProps> = ({
  href,
  label,
  className = "",
  textClassName = "",
  external = false,
}) => {
  if (!label) return null;

  const sharedClass = `group inline-flex items-center text-[#1B1D20] hover:text-[#E88029] transition-colors duration-300 ${className}`;
  const inner = (
    <div className="relative overflow-hidden h-[1.5em] leading-[1.5em]">
      <div className="flex flex-col transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:-translate-y-1/2">
        <span className={`block whitespace-nowrap font-inter font-normal tracking-[-0.02em] leading-[1.5em] text-[#1B1D20] ${textClassName}`}>
          {label}
        </span>
        <span className={`block whitespace-nowrap font-inter font-medium tracking-[-0.02em] leading-[1.5em] text-[#E88029] ${textClassName}`}>
          {label}
        </span>
      </div>
    </div>
  );

  if (external || href.startsWith('tel:') || href.startsWith('mailto:') || href === '#') {
    return (
      <a href={href} target={external ? "_blank" : "_self"} rel={external ? "noopener noreferrer" : undefined} className={sharedClass}>
        {inner}
      </a>
    );
  }

  return <Link to={href} className={sharedClass}>{inner}</Link>;
};

const Footer: React.FC<FooterProps> = ({
  backgroundImageAlt = "",
  heading = { ru: "Р“РѕС„СЂРѕРєР°СЂС‚РѕРЅ, РїСЂРѕРёР·РІРµРґРµРЅРЅС‹Р№ РІ РЈР·Р±РµРєРёСЃС‚Р°РЅРµ", uz: "O'zbekistonda ishlab chiqarilgan sota karton", eng: "Corrugated cardboard made in Uzbekistan" },
  ctaText = { ru: "РџРѕРґСЂРѕР±РЅРµРµ", uz: "Batafsil", eng: "More details" },
  ctaLink = "/products",
  navLabel = { ru: "РЎС‚СЂР°РЅРёС†С‹", uz: "Sahifalar", eng: "Pages" },
  navLinks = DEFAULT_NAV_LINKS,
  socialLabel = { ru: "РЎРѕС†РёР°Р»СЊРЅС‹Рµ СЃРµС‚Рё:", uz: "Ijtimoiy tarmoqlar:", eng: "Social networks:" },
  socialLinks = DEFAULT_SOCIAL_LINKS,
  contactLabel = { ru: "РЎРІСЏР¶РёС‚РµСЃСЊ СЃ РЅР°РјРё", uz: "Aloqaga chiqish", eng: "Contact us" },
  phone = "+998 90 808-87-89",
  email = "info@ekeler.uz",
  address = { ru: "Amir Temur 53, Toshkent", uz: "Amir Temur 53, Toshkent", eng: "Amir Temur 53, Toshkent" },
  copyrightText = { ru: "В© 2026 Ekeler. Р’СЃРµ РїСЂР°РІР° Р·Р°С‰РёС‰РµРЅС‹.", uz: "В© 2026 Ekeler. Barcha huquqlar himoyalangan.", eng: "В© 2026 Ekeler. All rights reserved." },
  privacyPolicyLink = "/privacy-policy",
  termsOfUseLink = "/terms-of-use",
}) => {
  const { t } = useLanguage();

  const headingText = useMemo(() => t(heading), [t, heading]);
  const ctaLabel = useMemo(() => (ctaText ? t(ctaText) : null), [t, ctaText]);
  const navLabelText = useMemo(() => (navLabel ? t(navLabel) : null), [t, navLabel]);
  const socialLabelText = useMemo(() => (socialLabel ? t(socialLabel) : null), [t, socialLabel]);
  const contactLabelText = useMemo(() => (contactLabel ? t(contactLabel) : null), [t, contactLabel]);
  const addressText = useMemo(() => (address ? t(address) : null), [t, address]);
  const copyrightTextValue = useMemo(() => (copyrightText ? t(copyrightText) : null), [t, copyrightText]);
  const privacyText = useMemo(() => t({ ru: 'РџРѕР»РёС‚РёРєР° РєРѕРЅС„РёРґРµРЅС†РёР°Р»СЊРЅРѕСЃС‚Рё', uz: 'Maxfiylik siyosati', eng: 'Privacy policy' }), [t]);
  const termsText = useMemo(() => t({ ru: 'РЈСЃР»РѕРІРёСЏ РёСЃРїРѕР»СЊР·РѕРІР°РЅРёСЏ', uz: 'Foydalanish shartlari', eng: 'Terms of use' }), [t]);

  return (
    <footer className="relative w-full">
      <div className="relative min-h-[calc(100lvh-65px)] w-full overflow-hidden">
        <AnimatedImage
          src={backgroundImageUrl}
          alt={backgroundImageAlt}
          loading="lazy"
          decoding="async"
          fetchPriority="low"
          className="absolute inset-0 object-cover w-full h-full"
        />

        <div className="relative p-4 pt-6 md:p-8">
          <div className="mx-[15px] rounded-[8px] bg-white px-5 py-8 shadow-[0_10px_40px_rgba(0,0,0,0.12)] sm:px-6 sm:py-10 md:rounded-[8px] md:px-14 md:py-12">
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-10 md:gap-12 lg:grid-cols-[1.4fr_0.8fr_0.8fr_1fr]">
              
              {/* Heading + CTA */}
              {heading && (
                <div>
                  <h2 className="max-w-[320px] break-words text-[clamp(20px,1.25rem+0.5vw,28px)] leading-[clamp(28px,1.75rem+0.5vw,36px)] text-[#1B1D20]">
                    {headingText}
                  </h2>
                  {ctaText && ctaLink && (
                    <Link
                      to={ctaLink}
                      className="group relative inline-flex flex-col items-start text-[clamp(14px,0.85rem+0.1vw,15px)] text-[#1B1D20] hover:text-[#E88029] mt-8 pb-2 cursor-pointer transition-all duration-700 ease-out"
                    >
                      <span className="inline-flex items-center gap-2">
                        <div className="relative overflow-hidden h-[1.5em] leading-[1.5em]">
                          <div className="flex flex-col transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:-translate-y-1/2">
                            <span className="block whitespace-nowrap text-[clamp(14px,0.85rem+0.1vw,15px)] font-['Inter'] font-normal leading-[1.5em] text-[#1B1D20]">
                              {ctaLabel}
                            </span>
                            <span className="block whitespace-nowrap text-[clamp(14px,0.85rem+0.1vw,15px)] font-['Inter'] font-medium leading-[1.5em] text-[#E88029]">
                              {ctaLabel}
                            </span>
                          </div>
                        </div>
                        <ArrowUpRight size={16} className="text-[#E88029] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:rotate-45" />
                      </span>
                      <span className="absolute bottom-0 left-0 h-[1px] w-full bg-[#ECECEC] transition-colors duration-500 group-hover:bg-transparent" />
                      <span className="absolute bottom-0 left-0 h-[1.5px] w-full origin-left scale-x-0 bg-[#1B1D20] transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:scale-x-100" />
                    </Link>
                  )}
                </div>
              )}

              {/* Nav links */}
              {(navLinks || []).length > 0 && (
                <div>
                  {navLabelText && <span className="font-inter font-normal text-[12px] leading-[16px] tracking-[-0.02em] sm:font-inter sm:text-[14px] sm:leading-[22px] text-stone-400 block mb-5">{navLabelText}</span>}
                  <ul className="space-y-4">
                    {(navLinks || []).map((link) => (
                      <li key={link.label?.ru || link.href}>
                        <AnimatedTextLink
                          href={link.href}
                          label={t(link.label)}
                          textClassName="text-[14px] sm:text-[18px]"
                          external={link.external}
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Social links */}
              {(socialLinks || []).length > 0 && (
                <div>
                  {socialLabelText && <span className="font-inter font-normal text-[12px] leading-[16px] tracking-[-0.02em] sm:font-inter sm:text-[14px] sm:leading-[22px] text-stone-400 block mb-5">{socialLabelText}</span>}
                  <ul className="space-y-4">
                    {(socialLinks || []).map((link) => (
                      <li key={link.label?.ru || link.href}>
                        <AnimatedTextLink
                          href={link.href}
                          label={t(link.label)}
                          textClassName="text-[14px] sm:text-[18px]"
                          external={link.external}
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Contact info */}
              {(phone || email || address) && (
                <div>
                  {contactLabelText && (
                    <Link to="/contact-us" className="font-inter font-normal text-[12px] leading-[16px] tracking-[-0.02em] sm:font-inter sm:text-[14px] sm:leading-[22px] text-[#1B1D20] inline-block mb-5 border-b border-[#ECECEC] pb-1 transition-colors duration-300 hover:text-[#E88029] hover:border-[#E88029]">
                      {contactLabelText}
                    </Link>
                  )}
                  <ul className="space-y-4">
                    {phone && (
                      <li className="flex items-center gap-4">
                        <span className="flex justify-center items-center w-10 h-10 p-[13px] rounded-full border border-[#ECECEC] text-[#E88029] shrink-0">
                          <Phone size={14} />
                        </span>
                        <AnimatedTextLink
                          href={`tel:${phone.replace(/\s/g, "")}`}
                          label={phone}
                          textClassName="text-[14px] sm:text-[18px]"
                        />
                      </li>
                    )}
                    {email && (
                      <li className="flex items-center gap-4">
                        <span className="flex justify-center items-center w-10 h-10 p-[13px] rounded-full border border-[#ECECEC] text-[#E88029] shrink-0">
                          <Mail size={14} />
                        </span>
                        <AnimatedTextLink
                          href={`mailto:${email}`}
                          label={email}
                          textClassName="text-[14px] sm:text-[18px]"
                        />
                      </li>
                    )}
                    {address && (
                      <li className="flex items-center gap-4">
                        <span className="flex justify-center items-center w-10 h-10 p-[13px] rounded-full border border-[#ECECEC] text-[#E88029] shrink-0">
                          <MapPin size={14} />
                        </span>
                        <div className="max-w-[220px]">
                          <AnimatedTextLink
                            href="#"
                            label={addressText}
                            textClassName="text-[clamp(14px,0.85rem+0.1vw,16px)]"
                          />
                        </div>
                      </li>
                    )}
                  </ul>
                </div>
              )}
            </div>

            {/* Divider */}
            <hr className="my-8 border-stone-100 sm:my-10" />

            {/* Bottom bar */}
            <div className="flex flex-col items-center justify-between gap-4 text-center text-[clamp(12px,0.75rem+0.1vw,14px)] text-stone-400 md:flex-row md:text-left">
              {copyrightTextValue && <span>{copyrightTextValue}</span>}
              {privacyPolicyLink && (
                <Link to={privacyPolicyLink} className="underline underline-offset-2 text-[#1B1D20] transition-colors duration-300 hover:text-[#E88029]">
                  {privacyText}
                </Link>
              )}
              {termsOfUseLink && (
                <Link to={termsOfUseLink} className="underline underline-offset-2 text-[#1B1D20] transition-colors duration-300 hover:text-[#E88029]">
                  {termsText}
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default React.memo(Footer);
