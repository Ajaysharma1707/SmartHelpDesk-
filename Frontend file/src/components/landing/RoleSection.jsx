import React from 'react';

export default function RoleSection() {
  const roles = [
    {
      title: "Employee",
      desc: "Raise requests and track personal issues."
    },
    {
      title: "Support Agent",
      desc: "Manage assigned tickets and resolve support requests."
    },
    {
      title: "IT Manager",
      desc: "Monitor support activity and team workload."
    },
    {
      title: "Administrator",
      desc: "Manage users, access, and system-level operations."
    }
  ];

  return (
    <section className="py-32 md:py-48 bg-[var(--lp-surface)] border-y border-[var(--lp-border)] flex justify-center" id="roles">
      <div className="lp-container flex flex-col items-center">
        <div className="text-center max-w-[700px] mx-auto mb-24">
          <h2 className="text-[32px] md:text-[42px] font-bold text-[var(--lp-text)] mb-4 text-center">
            Everyone sees what they need.
          </h2>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-9 w-full max-w-[1120px] mx-auto">
          {roles.map((r, idx) => (
            <div 
              key={idx}
              className="lp-card p-8 md:p-9 flex flex-col items-start text-left"
            >
              <h3 className="text-[18px] font-bold text-[var(--lp-text)] mb-4">{r.title}</h3>
              <p className="text-[var(--lp-text-secondary)] text-[15px] leading-[1.75]">
                {r.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
