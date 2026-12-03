import { Navigation } from "@/components/Navigation";
import { HeroSection } from "@/components/HeroSection";
import { ResearchInterestsSection } from "@/components/ResearchInterestsSection";
import { ExperienceSection } from "@/components/ExperienceSection";
import { ResearchSection } from "@/components/ResearchSection";
import { WritingSection } from "@/components/WritingSection";
import { ConferenceTravelsSection } from "@/components/ConferenceTravelsSection";
import { NewsSection } from "@/components/NewsSection";
import { ReviewerSection } from "@/components/ReviewerSection";
import { HobbiesSection } from "@/components/HobbiesSection";
import { ContactSection } from "@/components/ContactSection";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <div className="min-h-screen">
      <main className="column pt-10 pb-16">
        <Navigation />
        <HeroSection />
        <hr className="rule" />
        <ResearchInterestsSection />
        <hr className="rule" />
        <ExperienceSection />
        <hr className="rule" />
        <ResearchSection />
        <hr className="rule" />
        <WritingSection />
        <hr className="rule" />
        <NewsSection />
        <hr className="rule" />
        <ConferenceTravelsSection />
        <hr className="rule" />
        <ReviewerSection />
        <hr className="rule" />
        <HobbiesSection />
        <hr className="rule" />
        <ContactSection />
        <Footer />
      </main>
    </div>
  );
}
