import "@/app/biz-solutions.css";
import "@/app/biz-specialist.css";
import "@/app/biz-industry.css";
import "@/app/biz-home.css";
import ShellV2BIZ from "@/components/elements/ShellV2BIZ";
import HeroV2BIZ from "@/components/heroes/HeroV2BIZ";
import ScrollLeadModalBIZ from "@/components/modals/ScrollLeadModalBIZ";
import RevealOnScroll from "@/components/motion/RevealOnScroll";
import CompaniesHomeBIZ from "@/components/static-sections/CompaniesHomeBIZ";
import HomeCloseBIZ from "@/components/static-sections/HomeCloseBIZ";
import HomeDivisionsBIZ from "@/components/static-sections/HomeDivisionsBIZ";
import HomeFactsBIZ from "@/components/static-sections/HomeFactsBIZ";
import HomeFAQBIZ from "@/components/static-sections/HomeFAQBIZ";
import HomeIndustriesBIZ from "@/components/static-sections/HomeIndustriesBIZ";
import HomeLmsBIZ from "@/components/static-sections/HomeLmsBIZ";
import HomeProgramsBIZ from "@/components/static-sections/HomeProgramsBIZ";
import HomeRaporBIZ from "@/components/static-sections/HomeRaporBIZ";
import HomeServicesBIZ from "@/components/static-sections/HomeServicesBIZ";
import HomeStatementBIZ from "@/components/static-sections/HomeStatementBIZ";
import HomeTrustBIZ from "@/components/static-sections/HomeTrustBIZ";
import LeadFormV2BIZ from "@/components/static-sections/LeadFormV2BIZ";
import { hostGrotesk } from "@/lib/biz-fonts";

// The live BIZ home ("Make AI stick."); HomePageBIZ is retained for reference.
export default function HomePageV2BIZ() {
  return (
    <ShellV2BIZ page="home">
      <HeroV2BIZ />
      <CompaniesHomeBIZ />
      <HomeStatementBIZ />
      <div className={`biz-theme-specialist ${hostGrotesk.variable}`}>
        <div className="biz-solutions">
          <RevealOnScroll viewBlock="outcomes">
            <HomeFactsBIZ />
          </RevealOnScroll>
          <RevealOnScroll viewBlock="curriculum">
            <HomeRaporBIZ />
          </RevealOnScroll>
          <RevealOnScroll viewBlock="solution">
            <HomeServicesBIZ />
          </RevealOnScroll>
          <RevealOnScroll>
            <HomeDivisionsBIZ />
          </RevealOnScroll>
          <RevealOnScroll>
            <HomeIndustriesBIZ />
          </RevealOnScroll>
          <RevealOnScroll viewBlock="lms">
            <HomeLmsBIZ />
          </RevealOnScroll>
          <RevealOnScroll viewBlock="programs">
            <HomeProgramsBIZ />
          </RevealOnScroll>
          <RevealOnScroll viewBlock="companies">
            <HomeTrustBIZ />
          </RevealOnScroll>
          <HomeFAQBIZ />
          <RevealOnScroll viewBlock="final_cta">
            <HomeCloseBIZ />
          </RevealOnScroll>
        </div>
        <RevealOnScroll viewBlock="lead_form">
          <LeadFormV2BIZ />
        </RevealOnScroll>
      </div>
      <ScrollLeadModalBIZ triggerId="academy" />
    </ShellV2BIZ>
  );
}
