import { Suspense, lazy } from "react";
import { Routes, Route } from "react-router-dom";
import "./App.css";
import AboutPageSkeleton from "./components/Skeleton/AboutPageSkeleton";
import ProductsPageSkeleton from "./components/Skeleton/ProductsPageSkeleton";
import ProductDetailSkeleton from "./components/Skeleton/ProductDetailSkeleton";
import { Skeleton } from "./components/Skeleton/Skeleton";
import Navigation from "./components/Home/Navigation";
import AboutUs from "./components/Home/AboutUs";
import Statsection from "./components/Home/Statsection";
import InpusSection from "./components/Home/ScameTypes";
import Footer from "./components/Home/Footer";
import ProductsSection from "./components/Home/ProductsSection";
import homeHeroBg from "./assets/Home_hero_bg.webp";
import Hero from "./components/Home/Hero";
import HomeContactSection from "./components/Home/ContactSection";
import { ContactSection } from "./components/ContactSection";
import FeaturesSection from "./components/Home/FeaturesSection";
import FooterSecond from "./components/FooterSecond";
import ContactInfo from "./components/Contact/ContactInfo";
import NotFoundPage from "./components/NotFound/NotFoundPage";

const CtaSection = lazy(() => import("./components/Home/Ctasection"));
const GalleryCard = lazy(() => import("./components/Home/IndustrialGalery"));
const MonialsSection = lazy(() => import("./components/Home/MonialSection"));
const AboutPage = lazy(() => import("./components/About/AboutPage"));
const ContactPage = lazy(() => import("./components/Contact/ContactPage"));
const ProductHero = lazy(() => import("./components/Product/ProductHero"));
const CatalogCtaSection = lazy(() => import("./components/Product/ProductCatalog"));
const ProductGrid = lazy(() => import("./components/Product/ProductGrid"));
const ProductDetail = lazy(() => import("./components/Product/ProductDetail/ProductDetail"));
const ProductRelativeCard = lazy(() => import("./components/Product/ProductDetail/ProductRelativeCard").then(m => ({ default: m.ProductRelativeCard })));
const ServiceHero = lazy(() => import("./components/Service/ServiceHero"));
const ServiceCtaSection = lazy(() => import("./components/Service/ServiceCtaSection"));
const PrivacyPolicyPage = lazy(() => import("./components/Legal/PrivacyPolicyPage"));
const TermsOfUsePage = lazy(() => import("./components/Legal/TermsOfUsePage"));

function App() {
  return (
    <>
      <div className="w-full overflow-x-clip">
        <Routes>
          {/* HOME */}
          <Route
            path="/"
            element={
              <>
                <div className="p-2 w-full min-h-screen">
                    {/* Mobile spacer: nav is `fixed` on mobile so Hero doesn't slip under it */}
                    <div className="h-[65px] lg:hidden" aria-hidden="true" />

                    <Hero backgroundImage={homeHeroBg} />

                    {/* Nav in DOM after Hero: on desktop the nav appears below the hero */}
                    <Navigation showSpacer={false} />

                    <AboutUs />

                    <Statsection />

                    <HomeContactSection />

                    <FeaturesSection />

                    <ProductsSection />
                    <Suspense fallback={null}><CtaSection /></Suspense>

                    <Suspense fallback={null}><GalleryCard /></Suspense>

                    <Suspense fallback={null}><MonialsSection /></Suspense>

                    <InpusSection />
                </div>
                <Footer />
              </>
            }
          />

          {/* ABOUT */}
          <Route
            path="/about"
            element={
              <Suspense fallback={<AboutPageSkeleton />}>
                <>
                  <div className="p-2 w-full min-h-screen">
                    <Navigation />
                    <AboutPage />
                    <MonialsSection />
                    <InpusSection buttonLink="/contact-us" />
                  </div>
                  <FooterSecond />
                </>
              </Suspense>
            }
          />

          {/* PRODUCTS */}
          <Route
            path="/products"
            element={
              <Suspense fallback={<ProductsPageSkeleton />}>
                <>
                  <div className="p-2 w-full min-h-screen">
                    <div className="h-[65px] lg:hidden" aria-hidden="true" />
                    <ProductHero />
                    <Navigation showSpacer={false} />
                    <CatalogCtaSection />
                    <ProductGrid />
                    <MonialsSection />
                    <InpusSection buttonLink="/contact-us" />
                  </div>
                  <FooterSecond />
                </>
              </Suspense>
            }
          />

          {/* PRODUCT DETAIL */}
          <Route
            path="/products/:slug"
            element={
              <Suspense fallback={<ProductDetailSkeleton />}>
                <>
                  <div className="p-2 w-full min-h-screen">
                    <Navigation />
                    <ProductDetail />
                    <FeaturesSection/>
                    <ProductRelativeCard/>
                    <ContactSection/>
                  </div>
                  <FooterSecond />
                </>
              </Suspense>
            }
          />

          {/* SERVICE */}
          <Route
            path="/industries"
            element={
              <Suspense fallback={<Skeleton height="100vh" rounded="0" />}>
                <>
                  <div className="px-2 pt-2 w-full">
                    <div className="h-[65px] lg:hidden" aria-hidden="true" />
                    <ServiceHero/>
                    <Navigation showSpacer={false} />
                  </div>
                  <div className="px-6 w-full min-h-screen bg-[#FFF7F0]">
                    <ServiceCtaSection />
                    <Suspense fallback={<Skeleton height="400px" rounded="16px" />}><GalleryCard /></Suspense>
                  </div>
                  <FooterSecond />
                </>
              </Suspense>
            }
          />

          {/* CONTACT */}
          <Route
            path="/contact-us"
            element={
              <Suspense fallback={<Skeleton height="100vh" rounded="0" />}>
                <>
                  <div className="p-2 w-full min-h-screen">
                    <Navigation />
                    <ContactPage />
                    <ContactInfo/>
                  </div>
                  <FooterSecond />
                </>
              </Suspense>
            }
          />

          {/* PRIVACY POLICY */}
          <Route
            path="/privacy-policy"
            element={<Suspense fallback={<Skeleton height="100vh" rounded="0" />}><PrivacyPolicyPage /></Suspense>}
          />

          {/* TERMS OF USE */}
          <Route
            path="/terms-of-use"
            element={<Suspense fallback={<Skeleton height="100vh" rounded="0" />}><TermsOfUsePage /></Suspense>}
          />

          {/* 404 */}
          <Route
            path="*"
            element={
              <>
                <div className="p-2 w-full min-h-screen">
                  <Navigation />
                  <NotFoundPage />
                </div>
                <FooterSecond />
              </>
            }
          />
        </Routes>
      </div>
    </>
  );
}

export default App;
