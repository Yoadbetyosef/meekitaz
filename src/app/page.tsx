import LabSwitch from "@/components/LabSwitch";
import OpeningFilm from "@/components/OpeningFilm";
import FloatingFilm from "@/components/FloatingFilm";
import AboutLine from "@/components/AboutLine";
import ShopThree from "@/components/ShopThree";
import NewFancy from "@/components/NewFancy";
import RtsPhone from "@/components/RtsPhone";
import OneOfOne from "@/components/OneOfOne";
import ReelStrip from "@/components/ReelStrip";
import Reviews from "@/components/Reviews";
import { Doubts } from "@/components/TrustBits";
import PrivateClients from "@/components/PrivateClients";
import { StageA, Hold, BlackRise } from "@/components/HomeStage";

export const metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <main className="home-page">
      <LabSwitch />
      {/* 2026-12-19: the opening and Shop by category freeze, a black screen rises over them and Ready to ship climbs onto it (see HomeStage.tsx).
          Ready to ship used to sit lower down, after One of One. */}
      <StageA>
        <Hold>
          <OpeningFilm />{/* the opening; the earlier opening (Intro, yellow curtain + Hero, Film) is kept in the code — see OpeningFilm.tsx */}
          {/* 2026-12-19: the line about us replaces Shop by category here; <Categories /> is still in the code */}<AboutLine />
          <ShopThree />{/* 2026-12-19: photo in the middle with Shop earrings / necklaces / bracelets */}
          {/* 2026-12-19 evening: Fancy colors and the black Ready to ship screen swapped places. Before: Hold ended after <ShopThree />,
              then the black screen, then <FloatingFilm />, then <NewFancy />. Now Fancy colors comes where the black screen was,
              and the black screen rises where Fancy colors was (after the Floating collection). */}
          {/* 2026-12-24 night, phones only: One of One sits here, between the jewelry photo and Fancy colors ("A · Title, photo, small pieces", /lab/one-of-one-phone.html,
              with her photo almost a full screen high). Computers keep it lower down, after the Floating collection. To undo: remove this line and the oo1-pc wrapper below. */}
          <div className="oo1-ph"><OneOfOne /></div>
          <NewFancy />
          <FloatingFilm />
          <RtsPhone />{/* phones only, 2026-12-25: stands in for the black Ready to ship screen below (see RtsPhone.tsx) */}
          {/* 2026-12-19: taken off the home page (the component is still in the code): <FeedStrip /> */}
          {/* 2026-12-19 evening, later: One of One and the black screen swapped places too (before: black screen, then <OneOfOne />) */}
          <div className="oo1-pc"><OneOfOne /></div>
        </Hold>
        <BlackRise><ReelStrip /></BlackRise>
      </StageA>
      {/* 2026-12-19: taken off the home page (the component is still in the code): <HouseCodes /> */}
      {/* 2026-12-19: "As seen in" taken off the home page (the component is still in the code): <PressRow /> */}
      {/* 2026-12-19: taken off the home page (the component is still in the code): <BrandStories /> */}
      <Doubts />
      <Reviews />
      <PrivateClients />
    </main>
  );
}
