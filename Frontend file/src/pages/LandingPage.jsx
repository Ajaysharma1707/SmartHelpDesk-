import React, { useState } from 'react';
import '../styles/landing.css';
import Navbar from '../components/landing/Navbar';
import HeroSection from '../components/landing/HeroSection';
import TrustContext from '../components/landing/TrustContext';
import ProblemSolution from '../components/landing/ProblemSolution';
import FeatureGrid from '../components/landing/FeatureGrid';
import WorkflowSection from '../components/landing/WorkflowSection';
import RoleSection from '../components/landing/RoleSection';
import TicketWorkflow from '../components/landing/TicketWorkflow';
import SocialProof from '../components/landing/SocialProof';
import HumanNote from '../components/landing/HumanNote';
import FAQ from '../components/landing/FAQ';
import FinalCTA from '../components/landing/FinalCTA';
import Footer from '../components/landing/Footer';

export default function LandingPage() {
  const [theme, setTheme] = useState('warm-light'); // 'warm-light' | 'dark' | 'accessible'

  return (
    <div className={`landing-page theme-${theme}`}>
      <Navbar currentTheme={theme} onThemeChange={setTheme} />
      <main>
        <HeroSection />
        <TrustContext />
        <ProblemSolution />
        <FeatureGrid />
        <WorkflowSection />
        <RoleSection />
        <TicketWorkflow />
        <SocialProof />
        <HumanNote />
        <FAQ />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
