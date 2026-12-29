import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(null);

  const faqs = [
    {
      q: "Who can use Smart Helpdesk?",
      a: "Smart Helpdesk is designed for your entire organization. Employees use it to submit requests, Support Agents handle the tickets, IT Managers monitor overall performance, and Administrators manage system access."
    },
    {
      q: "Do employees need to create an account?",
      a: "No. Access is provided directly through your organization-managed credentials. There is no separate signup process required."
    },
    {
      q: "Can employees track their requests?",
      a: "Yes. Employees can log in at any time to view the real-time status of their submitted tickets, see who is working on them, and review any updates."
    },
    {
      q: "Who manages tickets?",
      a: "Tickets are managed by assigned Support Agents who are responsible for resolving the issues. IT Managers oversee this workflow to ensure requests are handled efficiently."
    },
    {
      q: "Is access role-based?",
      a: "Yes. The interface adapts based on your role. Employees only see their own requests, while agents and managers have access to the broader ticket management and reporting tools."
    },
    {
      q: "How do I sign in?",
      a: "Simply click the 'Sign In' button and use your standard organization-provided credentials to access your workspace."
    }
  ];

  return (
    <section className="py-32 md:py-48 bg-[var(--lp-surface)] border-y border-[var(--lp-border)] flex justify-center" id="faq">
      <div className="lp-container max-w-[840px] flex flex-col items-center">
        <div className="text-center mb-20 mx-auto">
          <h2 className="text-[32px] md:text-[42px] font-bold text-[var(--lp-text)] mb-4 text-center">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="flex flex-col gap-5 w-full max-w-[760px] mx-auto">
          {faqs.map((faq, idx) => (
            <div 
              key={idx} 
              className="border border-[var(--lp-border)] rounded-[12px] bg-[var(--lp-surface-subtle)] overflow-hidden transition-colors"
            >
              <button 
                onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
                className="w-full text-left px-7 py-5 flex items-center justify-between focus-visible:outline-none transition-colors"
                aria-expanded={openIndex === idx}
              >
                <span className="font-semibold text-[var(--lp-text)] text-[16px] pr-4">{faq.q}</span>
                <ChevronDown 
                  size={20} 
                  className={`text-[var(--lp-text-muted)] transition-transform flex-shrink-0 ${openIndex === idx ? 'rotate-180' : ''}`} 
                />
              </button>
              
              <div 
                className={`px-7 overflow-hidden transition-all duration-200 ease-in-out ${
                  openIndex === idx ? 'max-h-[240px] py-6 border-t border-[var(--lp-border)] bg-[var(--lp-surface)]' : 'max-h-0 py-0'
                }`}
              >
                <p className="text-[15px] text-[var(--lp-text-secondary)] leading-[1.8]">
                  {faq.a}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
