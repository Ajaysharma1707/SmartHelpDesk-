import React from 'react';

export default function TicketWorkflow() {
  const statuses = [
    { label: 'New', badgeClass: 'bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700' },
    { label: 'Assigned', badgeClass: 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-300 dark:border-blue-800' },
    { label: 'In Progress', badgeClass: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-300 dark:border-indigo-800' },
    { label: 'Resolved', badgeClass: 'bg-teal-500/10 text-teal-700 dark:text-teal-400 border-teal-300 dark:border-teal-800' },
    { label: 'Closed', badgeClass: 'bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700' }
  ];

  return (
    <section className="py-32 md:py-48 flex justify-center" id="ticket-workflow">
      <div className="lp-container flex flex-col items-center">
        <div className="text-center max-w-[720px] mx-auto mb-20">
          <h2 className="text-[32px] md:text-[42px] font-bold text-[var(--lp-text)] mb-6 text-center">
            Support / Ticket Workflow
          </h2>
          <p className="text-[16.5px] md:text-[18.5px] text-[var(--lp-text-secondary)] leading-[1.75] text-center mx-auto">
            Every request has a clear status so employees and support teams can understand where an issue stands and what needs attention next.
          </p>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-center gap-5 w-full max-w-[940px] mx-auto">
          {statuses.map((status, idx) => (
            <React.Fragment key={idx}>
              <div className={`px-7 py-3.5 rounded-[8px] border ${status.badgeClass} font-semibold text-[15px] shadow-[var(--lp-shadow-sm)] text-center w-full md:w-auto`}>
                {status.label}
              </div>
              {idx < statuses.length - 1 && (
                <div className="text-[var(--lp-text-muted)] hidden md:block text-[17px] px-1.5">
                  →
                </div>
              )}
              {idx < statuses.length - 1 && (
                <div className="text-[var(--lp-text-muted)] block md:hidden py-1.5 text-[17px]">
                  ↓
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </section>
  );
}
