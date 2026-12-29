import React from 'react';
import { useNavigate } from 'react-router';
import { MonitorCheck } from 'lucide-react';

export default function Footer() {
  const navigate = useNavigate();

  return (
    <footer className="bg-[var(--lp-surface)] border-t border-[var(--lp-border)] py-12">
      <div className="lp-container flex flex-col md:flex-row justify-between items-start md:items-center gap-10 md:gap-6">
        
        {/* Brand */}
        <div className="flex flex-col items-start max-w-[320px]">
          <div className="flex items-center gap-2.5 mb-2.5">
            <div className="w-6 h-6 rounded-[6px] bg-[var(--lp-primary)] flex items-center justify-center">
              <MonitorCheck size={14} className="text-[var(--lp-primary-text)]" />
            </div>
            <span className="text-[17px] font-bold text-[var(--lp-text)] tracking-tight">Smart Helpdesk</span>
          </div>
          <p className="text-[13px] text-[var(--lp-text-muted)] leading-relaxed">
            Organized IT support for employees and teams.
          </p>
        </div>

        {/* Links Grid */}
        <div className="flex flex-col sm:flex-row gap-10 sm:gap-16">
          <div className="flex flex-col gap-2.5">
            <div className="text-[12px] font-bold text-[var(--lp-text)] uppercase tracking-wider mb-1">Product</div>
            <a href="#features" className="text-[14px] text-[var(--lp-text-secondary)] hover:text-[var(--lp-text)] transition-colors focus-visible:outline-none focus-visible:underline">Features</a>
            <a href="#workflow" className="text-[14px] text-[var(--lp-text-secondary)] hover:text-[var(--lp-text)] transition-colors focus-visible:outline-none focus-visible:underline">How It Works</a>
            <a href="#roles" className="text-[14px] text-[var(--lp-text-secondary)] hover:text-[var(--lp-text)] transition-colors focus-visible:outline-none focus-visible:underline">Roles</a>
            <a href="#faq" className="text-[14px] text-[var(--lp-text-secondary)] hover:text-[var(--lp-text)] transition-colors focus-visible:outline-none focus-visible:underline">FAQ</a>
          </div>

          <div className="flex flex-col gap-2.5">
            <div className="text-[12px] font-bold text-[var(--lp-text)] uppercase tracking-wider mb-1">Access</div>
            <button onClick={() => navigate('/login')} className="text-[14px] text-[var(--lp-text-secondary)] hover:text-[var(--lp-text)] text-left transition-colors focus-visible:outline-none focus-visible:underline">Sign In</button>
          </div>
        </div>

      </div>
      
      <div className="lp-container mt-10 pt-6 border-t border-[var(--lp-border-subtle)]">
        {/* Copyright */}
        <div className="text-[13px] text-[var(--lp-text-muted)]">
          &copy; 2026 Smart Helpdesk. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
