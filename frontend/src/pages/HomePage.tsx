
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import HeroSection from "../features/home/HeroSection";
import FeaturesSection from "../features/home/FeaturesSection";
import ServicesSection from "../features/home/ServicesSection";
import CTASection from "../features/home/CTASection";
import type { DashboardLayoutRole } from "../types/dashboard";

interface HomePageProps {
  onOpenDashboard?: (role?: DashboardLayoutRole) => void;
}

export default function HomePage({ onOpenDashboard }: HomePageProps) {
  return (
    <div className="min-h-screen" style={{ background: "var(--bg-base)", color: "var(--text-primary)" }}>
      <Header onOpenDashboard={onOpenDashboard} />

      <main>
        <HeroSection />
        <FeaturesSection />
        <ServicesSection />
        <CTASection />
      </main>

      <Footer />
    </div>
  );
}
