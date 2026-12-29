import React from 'react';

export default function HumanNote() {
  return (
    <section className="py-32 md:py-48 flex justify-center">
      <div className="lp-container flex flex-col items-center">
        <div className="max-w-[760px] mx-auto text-center">
          <h2 className="text-[26px] md:text-[34px] font-bold text-[var(--lp-text)] mb-12 text-center">
            Built around the way support teams actually work.
          </h2>
          <div className="relative p-10 md:p-14 rounded-[14px] bg-[var(--lp-surface-subtle)] border border-[var(--lp-border)] shadow-[var(--lp-shadow-sm)] mx-auto max-w-[680px]">
            <span className="absolute -top-4 left-8 text-[36px] text-[var(--lp-text-muted)] font-serif leading-none opacity-40">“</span>
            <p className="text-[18px] md:text-[21px] text-[var(--lp-text-secondary)] leading-[1.8] italic relative z-10 text-center">
              A good helpdesk shouldn't add another layer of work. It should make the work already happening easier to organize, follow, and finish.
            </p>
            <span className="absolute -bottom-8 right-8 text-[36px] text-[var(--lp-text-muted)] font-serif leading-none opacity-40">”</span>
          </div>
        </div>
      </div>
    </section>
  );
}
