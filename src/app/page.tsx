import OpeningFilm from "@/components/OpeningFilm";
import FloatingFilm from "@/components/FloatingFilm";
import AboutLine from "@/components/AboutLine";
import ShopThree from "@/components/ShopThree";
import NewFancy from "@/components/NewFancy";
import OneOfOne from "@/components/OneOfOne";
import ReelStrip from "@/components/ReelStrip";
import PressRow from "@/components/PressRow";
import Reviews from "@/components/Reviews";
import PrivateClients from "@/components/PrivateClients";
import { StageA, Hold, BlackRise } from "@/components/HomeStage";

export const metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <main className="home-page">
      {/* 2026-12-19: the opening and Shop by category freeze, a black screen rises over them and Ready to ship climbs onto it (see HomeStage.tsx).
          Ready to ship used to sit lower down, after One of One. */}
      <StageA>
        <Hold>
          <OpeningFilm />{/* the opening; the earlier opening (Intro, yellow curtain + Hero, Film) is kept in the code — see OpeningFilm.tsx */}
          {/* 2026-12-19: the line about us replaces Shop by category here; <Categories /> is still in the code */}<AboutLine />
          <ShopThree />{/* 2026-12-19: photo in the middle with Shop earrings / necklaces / bracelets */}
        </Hold>
        <BlackRise><ReelStrip /></BlackRise>
      </StageA>
      <FloatingFilm />
      {/* 2026-12-19: taken off the home page (the component is still in the code): <FeedStrip /> */}
      <NewFancy />
      <OneOfOne />
      {/* 2026-12-19: taken off the home page (the component is still in the code): <HouseCodes /> */}
      <PressRow />
      {/* 2026-12-19: taken off the home page (the component is still in the code): <BrandStories /> */}
      <Reviews />
      <PrivateClients />
    </main>
  );
}
