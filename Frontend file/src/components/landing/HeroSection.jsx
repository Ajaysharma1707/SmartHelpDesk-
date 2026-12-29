import React from 'react';
import { useNavigate } from 'react-router';

export default function HeroSection() {
  const navigate = useNavigate();

  return (
    <section className="relative pt-44 pb-32 md:pt-56 md:pb-44 flex items-center justify-center">
      <div className="lp-container relative z-10 flex flex-col items-center">
        <div className="text-center max-w-[760px] mx-auto flex flex-col items-center">
          
          {/* Eyebrow */}
          <div className="inline-flex items-center px-4 py-1.5 rounded-full text-[12px] font-semibold tracking-wider uppercase mb-10 bg-[var(--lp-badge-bg)] text-[var(--lp-badge-text)] border border-[var(--lp-badge-border)]">
            IT SUPPORT, WITHOUT THE CHAOS
          </div>
          
          {/* Main Headline */}
          <h1 className="text-[40px] md:text-[56px] lg:text-[64px] font-extrabold text-[var(--lp-text)] leading-[1.15] tracking-tight mb-8 text-center">
            IT support that keeps work moving.
          </h1>
          
          {/* Subheadline */}
          <p className="text-[17px] md:text-[20px] text-[var(--lp-text-secondary)] leading-relaxed mb-14 max-w-[640px] text-center mx-auto">
            Smart Helpdesk gives employees and IT teams one place to raise requests, manage tickets, track progress, and resolve issues.
          </p>
          
          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-5 w-full sm:w-auto justify-center">
            <button 
              onClick={() => navigate('/login')}
              className="lp-btn-primary text-[16px] px-9 py-4"
            >
              Sign In
            </button>
            <a 
              href="#workflow"
              className="lp-btn-secondary text-[16px] px-9 py-4"
            >
              See How It Works
            </a>
          </div>

          {/* Secondary helper link */}
          <div className="mt-5 text-[14px] text-[var(--lp-text-secondary)]">
            New employee?{' '}
            <button 
              onClick={() => navigate('/signup')} 
              className="text-[var(--lp-primary)] font-semibold hover:underline"
            >
              Create an account
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
