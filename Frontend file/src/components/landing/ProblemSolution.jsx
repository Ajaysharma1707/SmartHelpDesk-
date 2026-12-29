import React from 'react';

export default function ProblemSolution() {
  return (
    <section className="py-28 md:py-44 flex justify-center">
      <div className="lp-container">
        <div className="grid md:grid-cols-2 gap-20 md:gap-28 items-center max-w-[1040px] mx-auto">
          
          {/* Left: Problem */}
          <div className="max-w-[500px]">
            <h2 className="text-[32px] md:text-[42px] font-bold text-[var(--lp-text)] mb-8 tracking-tight leading-[1.2] text-left">
              IT requests shouldn't disappear into inboxes.
            </h2>
            <p className="text-[16.5px] md:text-[18px] text-[var(--lp-text-secondary)] mb-8 leading-[1.8]">
              When support requests are scattered across emails, chat messages, and hallway conversations, things get lost. Employees don't know the status of their issues, and support teams spend too much time manually organizing requests instead of fixing them.
            </p>
            <p className="text-[16.5px] md:text-[18px] text-[var(--lp-text-secondary)] leading-[1.8]">
              Smart Helpdesk changes this by providing a single, clear path for every request.
            </p>
          </div>

          {/* Right: Solution */}
          <div className="lp-card p-10 md:p-14 flex flex-col gap-6">
            <div className="text-[12px] font-bold text-[var(--lp-text-muted)] mb-4 tracking-widest uppercase text-center">
              The Smart Helpdesk Approach
            </div>
            
            <div className="w-full flex flex-col gap-3.5">
              <div className="bg-[var(--lp-surface-subtle)] py-4 px-6 rounded-[8px] border border-[var(--lp-border)] text-center text-[var(--lp-text)] font-medium text-[15.5px]">
                Request
              </div>
              <div className="text-center text-[var(--lp-text-muted)] text-[14px]">↓</div>
              <div className="bg-[var(--lp-surface-subtle)] py-4 px-6 rounded-[8px] border border-[var(--lp-border)] text-center text-[var(--lp-text)] font-medium text-[15.5px]">
                Organize
              </div>
              <div className="text-center text-[var(--lp-text-muted)] text-[14px]">↓</div>
              <div className="bg-[var(--lp-surface-subtle)] py-4 px-6 rounded-[8px] border border-[var(--lp-border)] text-center text-[var(--lp-text)] font-medium text-[15.5px]">
                Assign
              </div>
              <div className="text-center text-[var(--lp-text-muted)] text-[14px]">↓</div>
              <div className="bg-[var(--lp-accent-subtle)] py-4 px-6 rounded-[8px] border border-[var(--lp-accent)] text-center text-[var(--lp-accent-text)] font-bold text-[15.5px]">
                Resolve
              </div>
              <div className="text-center text-[var(--lp-text-muted)] text-[14px]">↓</div>
              <div className="bg-[var(--lp-surface-subtle)] py-4 px-6 rounded-[8px] border border-[var(--lp-border)] text-center text-[var(--lp-text)] font-medium text-[15.5px]">
                Track
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
