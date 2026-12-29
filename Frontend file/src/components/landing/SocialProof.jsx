import React from 'react';
import { CheckCircle2 } from 'lucide-react';

export default function SocialProof() {
  const principles = [
    "Clear ownership",
    "Visible progress",
    "Role-aware access",
    "Organized requests"
  ];

  return (
    <section className="py-28 md:py-40 bg-[var(--lp-surface)] border-y border-[var(--lp-border)] flex justify-center">
      <div className="lp-container flex flex-col items-center text-center">
        <h2 className="text-[26px] md:text-[34px] font-bold text-[var(--lp-text)] mb-14 max-w-[680px] mx-auto text-center leading-[1.3]">
          Designed around the day-to-day work of IT support teams.
        </h2>
        
        <div className="flex flex-wrap justify-center gap-8 md:gap-16 mx-auto">
          {principles.map((p, i) => (
            <div key={i} className="flex items-center gap-3 text-[16.5px] md:text-[17.5px] font-medium text-[var(--lp-text-secondary)]">
              <CheckCircle2 size={21} className="text-[var(--lp-accent)]" />
              <span>{p}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
