import React from 'react';

export default function WorkflowSection() {
  const steps = [
    { num: '01', title: 'Raise', desc: 'Tell the support team what you need.' },
    { num: '02', title: 'Assign', desc: 'The request reaches the appropriate support workflow.' },
    { num: '03', title: 'Resolve', desc: 'The support team works on the issue and updates the ticket.' },
    { num: '04', title: 'Track', desc: 'Everyone with access can see the current status.' }
  ];

  return (
    <section className="py-32 md:py-48 flex justify-center" id="workflow">
      <div className="lp-container flex flex-col items-center">
        <div className="text-center max-w-[700px] mx-auto mb-28">
          <h2 className="text-[32px] md:text-[42px] font-bold text-[var(--lp-text)] mb-4 text-center">
            How It Works
          </h2>
        </div>

        <div className="flex flex-col md:flex-row items-start justify-center gap-10 md:gap-12 relative w-full max-w-[1080px] mx-auto">
          {/* Connecting line (desktop only) */}
          <div className="hidden md:block absolute top-[36px] left-[8%] right-[8%] h-[1px] bg-[var(--lp-border)] z-0" />

          {steps.map((step, idx) => (
            <div key={idx} className="flex-1 flex flex-col md:items-center relative z-10 w-full text-center group">
              <div className="flex items-center justify-center mb-8 mx-auto">
                {/* Mobile line connecting steps vertically */}
                <div className="md:hidden w-px h-full absolute left-[36px] top-[72px] -bottom-[40px] bg-[var(--lp-border)] z-0 group-last:hidden" />
                
                <div className="w-18 h-18 bg-[var(--lp-surface)] border border-[var(--lp-border)] rounded-full flex items-center justify-center text-[var(--lp-text)] font-bold text-[19px] relative z-10 shadow-[var(--lp-shadow-sm)] p-5">
                  {step.num}
                </div>
              </div>
              <div className="w-full">
                <h3 className="font-bold text-[var(--lp-text)] mb-3 text-[17.5px] text-center">{step.title}</h3>
                <p className="text-[15px] text-[var(--lp-text-secondary)] leading-[1.75] max-w-[220px] mx-auto text-center">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
