import React from 'react';
import { useNavigate } from 'react-router';

export default function FinalCTA() {
  const navigate = useNavigate();

  return (
    <section className="py-36 md:py-52 flex justify-center">
      <div className="lp-container text-center flex flex-col items-center">
        <div className="max-w-[700px] mx-auto flex flex-col items-center">
          <h2 className="text-[34px] md:text-[46px] font-bold text-[var(--lp-text)] tracking-tight mb-7 leading-[1.18] text-center">
            Keep support moving.
          </h2>
          <p className="text-[17px] md:text-[20px] text-[var(--lp-text-secondary)] mb-12 max-w-[560px] mx-auto leading-[1.8] text-center">
            Sign in to Smart Helpdesk and get to the work that needs your attention.
          </p>
          
          <button 
            onClick={() => navigate('/login')}
            className="lp-btn-primary text-[16.5px] px-10 py-4 shadow-sm"
          >
            Sign In
          </button>
        </div>
      </div>
    </section>
  );
}
