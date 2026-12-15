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
      <a href="#about" className="skip-link">Skip to content</a>
      <main className="portfolio-shell pb-8">
        <Navigation />
        <HeroSection />
        <ResearchInterestsSection />
        <ExperienceSection />
        <ResearchSection />
        <WritingSection />
        <NewsSection />
        <ReviewerSection />
        <ConferenceTravelsSection />
        <HobbiesSection />
        <ContactSection />
        <Footer />
      </main>
    </div>
  );
}
