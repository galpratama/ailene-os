import ShellV2BIZ from "../elements/ShellV2BIZ";
import HeroV2BIZ from "../heroes/HeroV2BIZ";
import ScrollLeadModalBIZ from "../modals/ScrollLeadModalBIZ";
import RevealOnScroll from "../motion/RevealOnScroll";
import AcademyV2BIZ from "../static-sections/AcademyV2BIZ";
import CloseV2BIZ from "../static-sections/CloseV2BIZ";
import CompaniesHomeBIZ from "../static-sections/CompaniesHomeBIZ";
import CompareProgramsV2BIZ from "../static-sections/CompareProgramsV2BIZ";
import DifferenceV2BIZ from "../static-sections/DifferenceV2BIZ";
import FactsV2BIZ from "../static-sections/FactsV2BIZ";
import FAQV2BIZ from "../static-sections/FAQV2BIZ";
import LeadFormV2BIZ from "../static-sections/LeadFormV2BIZ";
import ProblemV2BIZ from "../static-sections/ProblemV2BIZ";
import RaporBoardV2BIZ from "../static-sections/RaporBoardV2BIZ";
import RaporV2BIZ from "../static-sections/RaporV2BIZ";
import ServicesV2BIZ from "../static-sections/ServicesV2BIZ";
import SpecialistCardsV2BIZ from "../static-sections/SpecialistCardsV2BIZ";
import SprintV2BIZ from "../static-sections/SprintV2BIZ";
import StatementV2BIZ from "../static-sections/StatementV2BIZ";
import TrustV2BIZ from "../static-sections/TrustV2BIZ";
import TwoCompaniesV2BIZ from "../static-sections/TwoCompaniesV2BIZ";
import WhyFailsV2BIZ from "../static-sections/WhyFailsV2BIZ";

// The live BIZ home ("Make AI stick."); HomePageBIZ is retained for reference.
export default function HomePageV2BIZ() {
  return (
    <ShellV2BIZ page="home">
        <HeroV2BIZ />
        <StatementV2BIZ />
        <CompaniesHomeBIZ />
        <RaporBoardV2BIZ />
        <ProblemV2BIZ />
        <FactsV2BIZ />
        <RevealOnScroll viewBlock="outcomes">
          <TwoCompaniesV2BIZ />
        </RevealOnScroll>
        <RevealOnScroll>
          <WhyFailsV2BIZ />
        </RevealOnScroll>
        <RevealOnScroll viewBlock="solution">
          <DifferenceV2BIZ />
        </RevealOnScroll>
        <ServicesV2BIZ />
        <RevealOnScroll>
          <SpecialistCardsV2BIZ />
        </RevealOnScroll>
        <RevealOnScroll viewBlock="lms">
          <AcademyV2BIZ />
        </RevealOnScroll>
        <RevealOnScroll viewBlock="programs">
          <SprintV2BIZ />
        </RevealOnScroll>
        <CompareProgramsV2BIZ />
        <RevealOnScroll viewBlock="curriculum">
          <RaporV2BIZ />
        </RevealOnScroll>
        <RevealOnScroll viewBlock="companies">
          <TrustV2BIZ />
        </RevealOnScroll>
        <FAQV2BIZ />
        <RevealOnScroll viewBlock="final_cta">
          <CloseV2BIZ />
        </RevealOnScroll>
        <RevealOnScroll viewBlock="lead_form">
          <LeadFormV2BIZ />
        </RevealOnScroll>
        <ScrollLeadModalBIZ triggerId="academy" />
    </ShellV2BIZ>
  );
}
