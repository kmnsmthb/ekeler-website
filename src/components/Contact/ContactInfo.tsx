// import React from "react";
// import { Loader2 } from "lucide-react";
// import AboutCompanyContentBlock from "../About/AboutCompanyContentBlock";
// import type { AboutCompanyContentData } from "../About/AboutCompanyContentBlock";

// // Responsive: mobilda kichikroq, sm+ da original o'lcham
// const DESCRIPTION_CLASS = "font-['Inter'] font-normal text-[22px] leading-[30px] sm:text-[28px] sm:leading-[36px] text-[#1B1D20] max-w-[450px] whitespace-pre-line break-words";

// const DEFAULT_CONTENT_DATA: AboutCompanyContentData = {
//   title: { ru: "КОНТАКТЫ", uz: "KONTAKTLAR", eng: "CONTACTS" },
//   description: {
//     ru: "Свяжитесь с Ekeler. Используйте контакты ниже для вопросов, заказов или запроса образцов.",
//     uz: "Ekeler bilan bog'laning. Savol, buyurtma yoki namuna so'rash uchun quyidagi ma'lumotlardan foydalaning.",
//     eng: "Get in touch with Ekeler. Use the details below for questions, orders, or sample requests.",
//   },
//   phone: "+998 90 808-87-89",
//   email: "info@ekeler.uz",
//   location: {
//     ru: "А.Темур 53, Ташкент",
//     uz: "Amir Temur 53, Toshkent",
//     eng: "Amir Temur 53, Tashkent",
//   },
// };

// export const ContactInfo: React.FC = () => {
//   const [mapLoaded, setMapLoaded] = React.useState(false);

//   return (
//     <div className="w-full bg-white text-[#1B1D20]">
//       <div className="w-full px-4 pt-6 pb-16 md:px-6 lg:px-8">
//         <div className="flex flex-col gap-8 lg:flex-row">
//           {/* CHAP — kontakt ma'lumotlari */}
//           <div className="flex flex-col w-full min-w-0 ml-0 lg:w-1/2 lg:ml-10">
//             <AboutCompanyContentBlock data={DEFAULT_CONTENT_DATA} stacked descriptionClassName={DESCRIPTION_CLASS}>
//               <div className="relative w-full h-[200px] mt-10 mb-6 overflow-hidden rounded-lg bg-neutral-100 sm:h-[270px] sm:w-[430px] lg:mt-0 lg:hidden">
//                 {!mapLoaded && (
//                   <div className="absolute inset-0 z-10 flex items-center justify-center">
//                     <Loader2 className="w-8 h-8 animate-spin text-neutral-400" />
//                   </div>
//                 )}
//                 <iframe
//                   title="Office map"
//                   src="https://yandex.uz/map-widget/v1/?ll=69.288163%2C41.294999&z=16&pt=69.288163%2C41.294999&theme=dark"
//                   className={`block w-full h-full border-0 transition-opacity duration-500 ${
//                     mapLoaded ? 'opacity-100' : 'opacity-0'
//                   }`}
//                   loading="eager"
//                   onLoad={() => setMapLoaded(true)}
//                 />
//               </div>
//             </AboutCompanyContentBlock>
//           </div>

//           {/* O'NG — xarita */}
//           <div className="hidden w-1/2 shrink-0 lg:flex lg:flex-col lg:items-center lg:justify-end">
//             <div
//               className="overflow-hidden relative mx-auto h-[270px] w-[430px] rounded-lg bg-neutral-100"
//             >
//               {!mapLoaded && (
//                 <div className="absolute inset-0 z-10 flex items-center justify-center">
//                   <Loader2 className="w-8 h-8 animate-spin text-neutral-400" />
//                 </div>
//               )}
//               <iframe
//                 title="Office map"
//                 src="https://yandex.uz/map-widget/v1/?ll=69.288163%2C41.294999&z=16&pt=69.288163%2C41.294999&theme=dark"
//                 className={`block w-full h-full border-0 transition-opacity duration-500 ${
//                   mapLoaded ? 'opacity-100' : 'opacity-0'
//                 }`}
//                 loading="eager"
//                 onLoad={() => setMapLoaded(true)}
//               />
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default React.memo(ContactInfo);



import React from "react";
import { Loader2, MousePointerClick } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import AboutCompanyContentBlock from "../About/AboutCompanyContentBlock";
import type { AboutCompanyContentData } from "../About/AboutCompanyContentBlock";

// Responsive: mobilda kichikroq, sm+ da original o'lcham
const DESCRIPTION_CLASS = "font-['Inter'] font-normal text-[22px] leading-[30px] sm:text-[28px] sm:leading-[36px] text-[#1B1D20] max-w-[450px] whitespace-pre-line break-words";

const DEFAULT_CONTENT_DATA: AboutCompanyContentData = {
  title: { ru: "КОНТАКТЫ", uz: "KONTAKTLAR", eng: "CONTACTS" },
  description: {
    ru: "Свяжитесь с Ekeler. Используйте контакты ниже для вопросов, заказов или запроса образцов.",
    uz: "Ekeler bilan bog'laning. Savol, buyurtma yoki namuna so'rash uchun quyidagi ma'lumotlardan foydalaning.",
    eng: "Get in touch with Ekeler. Use the details below for questions, orders, or sample requests.",
  },
  phone: "+998 90 808-87-89",
  email: "info@ekeler.uz",
  location: {
    ru: "А.Темур 53, Ташкент",
    uz: "Amir Temur 53, Toshkent",
    eng: "Amir Temur 53, Tashkent",
  },
};

const MAP_SRC = "https://yandex.uz/map-widget/v1/?ll=69.288163%2C41.294999&z=16&pt=69.288163%2C41.294999&theme=light";

const MAP_HINT = { uz: "Xaritadan foydalanish uchun bosing", ru: "Нажмите, чтобы пользоваться картой", eng: "Click to use the map" };

const isDesktop = () => typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches;

/**
 * The office map. It stays inert until clicked, so scrolling past it never gets caught by the map,
 * and it loads only when it comes close to the screen.
 */
const OfficeMap: React.FC = () => {
  const { language } = useLanguage();
  const ref = React.useRef<HTMLDivElement>(null);
  const [near, setNear] = React.useState(false);
  const [loaded, setLoaded] = React.useState(false);
  const [active, setActive] = React.useState(false);

  React.useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { setNear(true); io.disconnect(); }
    }, { rootMargin: "400px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [near]);

  return (
    <div ref={ref} className="absolute inset-0" onMouseLeave={() => setActive(false)}>
      {!loaded && (
        <div className="flex absolute inset-0 z-10 justify-center items-center">
          <Loader2 className="w-8 h-8 animate-spin text-neutral-400" />
        </div>
      )}
      {near && (
        <iframe
          title="Office map"
          src={MAP_SRC}
          className={`block w-full h-full border-0 transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"}`}
          loading="lazy"
          onLoad={() => setLoaded(true)}
        />
      )}
      {!active && (
        <button
          type="button"
          onClick={() => setActive(true)}
          aria-label={MAP_HINT[language]}
          className="group flex absolute inset-0 z-20 justify-center items-end pb-4 cursor-pointer"
        >
          <span className="inline-flex gap-2 items-center px-3 py-1.5 text-xs font-medium rounded-full shadow-sm opacity-0 transition-opacity bg-white/95 text-[#1B1D20] group-hover:opacity-100 group-focus-visible:opacity-100">
            <MousePointerClick size={14} /> {MAP_HINT[language]}
          </span>
        </button>
      )}
    </div>
  );
};

export const ContactInfo: React.FC = () => {
  // One map for the screen size in use, instead of a desktop and a mobile copy both loading.
  const [desktop, setDesktop] = React.useState(isDesktop);
  React.useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => setDesktop(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <div className="w-full bg-white text-[#1B1D20]">
      <div className="w-full px-4 pt-12 pb-24 md:px-6 lg:px-12">
        <div className="flex flex-col gap-12 lg:flex-row lg:items-center lg:justify-between">
          {/* CHAP — kontakt ma'lumotlari */}
          <div className="flex flex-col w-full min-w-0 ml-0 lg:w-1/2 lg:ml-6">
            <AboutCompanyContentBlock data={DEFAULT_CONTENT_DATA} stacked titleAs="p" descriptionClassName={DESCRIPTION_CLASS}>
              <div className="relative w-full h-[240px] mt-10 mb-6 overflow-hidden rounded-lg bg-neutral-100 sm:h-[300px] sm:w-[480px] lg:mt-0 lg:hidden">
                {!desktop && <OfficeMap />}
              </div>
            </AboutCompanyContentBlock>
          </div>

          {/* O'NG — xarita (Katta ekranda kengaytirilgan va proporsional) */}
          <div className="hidden w-1/2 shrink-0 lg:flex lg:flex-col lg:items-center lg:justify-center">
            <div className="overflow-hidden relative w-full max-w-[620px] aspect-[16/11] rounded-2xl bg-neutral-100 shadow-sm">
              {desktop && <OfficeMap />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default React.memo(ContactInfo);
