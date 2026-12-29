import React from 'react';

export default function TrustContext() {
  const items = [
    'Ticket Management',
    'Role-Based Access',
    'Support Workflows',
    'Operational Visibility'
  ];

  return (
    <section className="py-24 md:py-36 bg-[var(--lp-surface)] border-y border-[var(--lp-border)] flex justify-center" id="overview">
      <div className="lp-container text-center flex flex-col items-center">
        <h2 className="text-[13px] font-bold text-[var(--lp-text-muted)] uppercase tracking-wider mb-12 text-center">
          Built for everyday IT support teams
        </h2>
        
        <div className="flex flex-wrap justify-center gap-10 md:gap-20 items-center">
          {items.map((item, i) => (
            <div key={i} className="text-[17px] md:text-[19px] font-semibold text-[var(--lp-text)]">
              {item}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
