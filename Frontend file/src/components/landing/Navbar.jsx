import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router';
import { Menu, X, MonitorCheck, Sun, Moon, Eye } from 'lucide-react';

export default function Navbar({ currentTheme = 'warm-light', onThemeChange }) {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Overview', href: '#overview' },
    { label: 'Features', href: '#features' },
    { label: 'How It Works', href: '#workflow' },
    { label: 'Roles', href: '#roles' },
    { label: 'FAQ', href: '#faq' },
  ];

  return (
    <nav 
      className={`fixed top-0 w-full z-50 transition-all duration-200 ${
        scrolled 
          ? 'bg-[var(--lp-nav-bg)] backdrop-blur-md border-b border-[var(--lp-border)] py-3 shadow-[var(--lp-shadow-sm)]' 
          : 'bg-transparent py-5'
      }`}
    >
      <div className="lp-container flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <div className="w-8 h-8 rounded-[7px] bg-[var(--lp-primary)] flex items-center justify-center shadow-sm">
            <MonitorCheck size={18} className="text-[var(--lp-primary-text)]" />
          </div>
          <span className="text-[18px] font-bold text-[var(--lp-text)] tracking-tight">Smart Helpdesk</span>
        </div>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-7">
          {navLinks.map((link) => (
            <a 
              key={link.label} 
              href={link.href}
              className="text-[14px] font-medium text-[var(--lp-text-secondary)] hover:text-[var(--lp-text)] transition-colors focus-visible:outline-none focus-visible:underline"
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Action Button & Theme Selector */}
        <div className="hidden md:flex items-center gap-4">
          {/* Subtle Theme Selector */}
          {onThemeChange && (
            <div className="flex items-center p-1 bg-[var(--lp-surface-subtle)] border border-[var(--lp-border)] rounded-[8px] text-[12px]">
              <button 
                onClick={() => onThemeChange('warm-light')}
                title="Option A: Warm Light"
                className={`px-2.5 py-1 rounded-[5px] font-medium transition-colors flex items-center gap-1.5 ${
                  currentTheme === 'warm-light' 
                    ? 'bg-[var(--lp-surface)] text-[var(--lp-text)] shadow-sm border border-[var(--lp-border)]' 
                    : 'text-[var(--lp-text-muted)] hover:text-[var(--lp-text)]'
                }`}
              >
                <Sun size={13} />
                <span>Light</span>
              </button>
              <button 
                onClick={() => onThemeChange('dark')}
                title="Option B: Professional Dark"
                className={`px-2.5 py-1 rounded-[5px] font-medium transition-colors flex items-center gap-1.5 ${
                  currentTheme === 'dark' 
                    ? 'bg-[var(--lp-surface)] text-[var(--lp-text)] shadow-sm border border-[var(--lp-border)]' 
                    : 'text-[var(--lp-text-muted)] hover:text-[var(--lp-text)]'
                }`}
              >
                <Moon size={13} />
                <span>Dark</span>
              </button>
              <button 
                onClick={() => onThemeChange('accessible')}
                title="Option C: Accessible High-Contrast"
                className={`px-2.5 py-1 rounded-[5px] font-medium transition-colors flex items-center gap-1.5 ${
                  currentTheme === 'accessible' 
                    ? 'bg-[var(--lp-surface)] text-[var(--lp-text)] shadow-sm border border-[var(--lp-border)]' 
                    : 'text-[var(--lp-text-muted)] hover:text-[var(--lp-text)]'
                }`}
              >
                <Eye size={13} />
                <span>Contrast</span>
              </button>
            </div>
          )}

          <button 
            onClick={() => navigate('/login')}
            className="text-[14px] font-semibold text-[var(--lp-text)] hover:text-[var(--lp-primary)] px-3 py-1.5 transition-colors"
          >
            Sign In
          </button>

          <button 
            onClick={() => navigate('/signup')}
            className="lp-btn-primary text-[13.5px] px-4 py-2"
          >
            Sign Up
          </button>
        </div>

        {/* Mobile Menu Toggle */}
        <button 
          className="md:hidden text-[var(--lp-text)] p-2 focus-visible:outline-none"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle Menu"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-[var(--lp-surface)] border-t border-[var(--lp-border)] overflow-hidden shadow-lg absolute w-full"
          >
            <div className="px-6 py-4 flex flex-col gap-4">
              {navLinks.map((link) => (
                <a 
                  key={link.label} 
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-[15px] font-medium text-[var(--lp-text)] py-2 border-b border-[var(--lp-border-subtle)]"
                >
                  {link.label}
                </a>
              ))}

              {onThemeChange && (
                <div className="flex items-center justify-between pt-2">
                  <span className="text-[13px] font-medium text-[var(--lp-text-muted)]">Theme</span>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => onThemeChange('warm-light')}
                      className={`px-3 py-1 text-xs rounded font-medium border ${currentTheme === 'warm-light' ? 'bg-[var(--lp-primary)] text-white border-transparent' : 'border-[var(--lp-border)] text-[var(--lp-text)]'}`}
                    >
                      Light
                    </button>
                    <button 
                      onClick={() => onThemeChange('dark')}
                      className={`px-3 py-1 text-xs rounded font-medium border ${currentTheme === 'dark' ? 'bg-[var(--lp-primary)] text-white border-transparent' : 'border-[var(--lp-border)] text-[var(--lp-text)]'}`}
                    >
                      Dark
                    </button>
                    <button 
                      onClick={() => onThemeChange('accessible')}
                      className={`px-3 py-1 text-xs rounded font-medium border ${currentTheme === 'accessible' ? 'bg-[var(--lp-primary)] text-white border-transparent' : 'border-[var(--lp-border)] text-[var(--lp-text)]'}`}
                    >
                      Contrast
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-2 mt-2">
                <button 
                  onClick={() => { setMobileMenuOpen(false); navigate('/login'); }}
                  className="lp-btn-secondary w-full justify-center text-center"
                >
                  Sign In
                </button>
                <button 
                  onClick={() => { setMobileMenuOpen(false); navigate('/signup'); }}
                  className="lp-btn-primary w-full justify-center text-center"
                >
                  Create Account
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
