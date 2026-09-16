export const revalidate = 60; // Revalidate every 60 seconds

import HeroSection from "@/app/(root)/components/HeroSection";
import LeaguesSection from "@/app/(root)/components/LeaguesSection";
import TopConversationsSection from "@/app/(root)/components/TopConversationsSection";
import HomeTourRunner from "@/app/(root)/components/HomeTourRunner";
import HomeCreatePostButton from "@/app/(root)/components/HomeCreatePostButton";
import AdvertisementsDisplay from "@/app/components/ui/AdvertisementsDisplay";
import {
  AD_TYPE_HOMEPAGE_LARGE_HORIZONTAL,
  AD_TYPE_HERO_MOBILE,
  AD_TYPE_HOMEPAGE_SMALL_RECTANGLE,
} from "@/lib/ads/constants";

export default function Home() {
  return (
    <main>
      <HeroSection />

      {/* Hero ads before Fanszone: desktop large horizontal, mobile hero mobile */}
      <section className="w-full pt-4">
        <div className="mx-auto max-w-300 px-4">
          {/* Desktop/tablet: large horizontal */}
          <div className="hidden sm:block">
            <AdvertisementsDisplay adType={AD_TYPE_HOMEPAGE_LARGE_HORIZONTAL} className="mx-auto" />
          </div>
          {/* Mobile: hero mobile */}
          <div className="block sm:hidden">
            <AdvertisementsDisplay adType={AD_TYPE_HERO_MOBILE} className="mx-auto" />
          </div>
        </div>
      </section>

      <LeaguesSection />

      {/* Three small rectangles before Top Conversations (1 on mobile) */}
      <section className="w-full">
        <div className="mx-auto max-w-300 px-4">
          <div className="hidden md:grid grid-cols-3 gap-4 place-items-stretch">
            <AdvertisementsDisplay adType={AD_TYPE_HOMEPAGE_SMALL_RECTANGLE} />
            <AdvertisementsDisplay adType={AD_TYPE_HOMEPAGE_SMALL_RECTANGLE} />
            <AdvertisementsDisplay adType={AD_TYPE_HOMEPAGE_SMALL_RECTANGLE} />
          </div>
          <div className="md:hidden">
            <AdvertisementsDisplay adType={AD_TYPE_HOMEPAGE_SMALL_RECTANGLE} />
          </div>
        </div>
      </section>

      <TopConversationsSection />

      {/* Three small rectangles before footer (1 on mobile) */}
      <section className="w-full py-10">
        <div className="mx-auto max-w-300 px-4">
          <div className="hidden md:grid grid-cols-3 gap-4 place-items-stretch">
            <AdvertisementsDisplay adType={AD_TYPE_HOMEPAGE_SMALL_RECTANGLE} />
            <AdvertisementsDisplay adType={AD_TYPE_HOMEPAGE_SMALL_RECTANGLE} />
            <AdvertisementsDisplay adType={AD_TYPE_HOMEPAGE_SMALL_RECTANGLE} />
          </div>
          <div className="md:hidden">
            <AdvertisementsDisplay adType={AD_TYPE_HOMEPAGE_SMALL_RECTANGLE} />
          </div>
        </div>
      </section>

      <HomeTourRunner />
      <HomeCreatePostButton />
    </main>
  );
}
