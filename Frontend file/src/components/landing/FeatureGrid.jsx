import React from 'react';
import { FolderKanban, UserCheck, ShieldCheck, Activity, BookOpen, BarChart3 } from 'lucide-react';

export default function FeatureGrid() {
  const features = [
    {
      icon: FolderKanban,
      title: "Centralized Tickets",
      desc: "Keep employee requests in one place instead of scattered across conversations.",
    },
    {
      icon: UserCheck,
      title: "Clear Assignment",
      desc: "Make ownership visible so requests don't sit without an owner.",
    },
    {
      icon: ShieldCheck,
      title: "Role-Based Access",
      desc: "Give employees, agents, managers, and administrators the tools relevant to their responsibilities.",
    },
    {
      icon: Activity,
      title: "Ticket Status",
      desc: "See whether a request is new, assigned, in progress, resolved, or closed.",
    },
    {
      icon: BookOpen,
      title: "Knowledge Support",
      desc: "Make useful troubleshooting information easier to find.",
    },
    {
      icon: BarChart3,
      title: "Reporting",
      desc: "Give authorized teams visibility into support activity.",
    }
  ];

  return (
    <section className="py-28 md:py-44 bg-[var(--lp-surface)] border-y border-[var(--lp-border)] flex justify-center" id="features">
      <div className="lp-container flex flex-col items-center">
        <div className="text-center max-w-[700px] mx-auto mb-24">
          <h2 className="text-[32px] md:text-[42px] font-bold text-[var(--lp-text)] mb-4 text-center">
            Feature Highlights
          </h2>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10 md:gap-12 w-full max-w-[1100px] mx-auto">
          {features.map((f, idx) => {
            const Icon = f.icon;
            return (
              <div key={idx} className="lp-card p-9 md:p-10 flex flex-col items-start text-left">
                <div className="w-13 h-13 p-3 rounded-[10px] bg-[var(--lp-surface-subtle)] border border-[var(--lp-border)] text-[var(--lp-primary)] flex items-center justify-center mb-7 shadow-sm">
                  <Icon size={24} strokeWidth={2} />
                </div>
                <h3 className="text-[18.5px] font-bold text-[var(--lp-text)] mb-3.5">{f.title}</h3>
                <p className="text-[var(--lp-text-secondary)] leading-[1.75] text-[15px]">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
