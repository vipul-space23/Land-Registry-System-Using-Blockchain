import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Landmark, Shield, FileSignature, Scale, Briefcase, Building, 
  ScrollText, Lock, Key, FileDigit, ShieldCheck, ArrowRight, 
  UserCheck, ChevronRight, Download, X, FileText, CheckCircle2
} from 'lucide-react';

// =============================================
// STAT CARD — Enterprise Theme
// =============================================
const StatCard = ({ number, label, icon: Icon }) => {
  const [count, setCount] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (isVisible) {
      const target = parseInt(number.replace(/\D/g, ''));
      if (isNaN(target)) return;
      
      const duration = 2000;
      const steps = 60;
      const increment = target / steps;
      let current = 0;
      const timer = setInterval(() => {
        current += increment;
        if (current >= target) { setCount(target); clearInterval(timer); }
        else { setCount(Math.floor(current)); }
      }, duration / steps);
      return () => clearInterval(timer);
    }
  }, [isVisible, number]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setIsVisible(true); },
      { threshold: 0.5 }
    );
    const element = document.getElementById(`stat-${label}`);
    if (element) observer.observe(element);
    return () => observer.disconnect();
  }, [label]);

  return (
    <div
      id={`stat-${label}`}
      className="bg-white border border-slate-300 p-8 rounded-none shadow-sm text-center hover:bg-slate-50 transition-all duration-300 relative group"
    >
      <div className="flex justify-center mb-6 text-slate-800 transition-transform duration-300 group-hover:scale-105">
        <Icon className="w-8 h-8" strokeWidth={1.2} />
      </div>
      <div className="text-3xl lg:text-4xl font-normal text-slate-900 mb-2 tracking-tight">
        {number.includes('%') || number.includes('+')
          ? `${count}${number.replace(/\d/g, '')}`
          : count || number}
      </div>
      <div className="text-slate-500 text-[10px] font-bold tracking-widest uppercase">{label}</div>
    </div>
  );
};

// =============================================
// PROCESS STEP — Enterprise Theme
// =============================================
const ProcessStep = ({ step, title, description, icon: Icon, isLast }) => (
  <div className="relative flex flex-col items-center text-center p-6 group">
    {!isLast && (
      <div className="hidden md:block absolute top-[2.5rem] left-[60%] w-[80%] h-[1px] bg-slate-200 -z-10"></div>
    )}
    
    <div className="flex items-center justify-center w-16 h-16 rounded-full bg-white border border-slate-300 text-slate-800 mb-6 group-hover:bg-slate-900 group-hover:text-white transition-all duration-500 relative z-10">
      <Icon className="w-6 h-6" strokeWidth={1.5} />
      <span className="absolute -top-2 -right-2 w-6 h-6 bg-slate-900 text-white text-[10px] flex items-center justify-center rounded-full pointer-events-none">
        {step}
      </span>
    </div>
    <h3 className="text-sm font-bold text-slate-900 mb-2 uppercase tracking-wide">{title}</h3>
    <p className="text-slate-500 text-xs leading-relaxed">{description}</p>
  </div>
);

// =============================================
// FEATURE CARD — Enterprise Theme
// =============================================
const FeatureCard = ({ title, description, icon: Icon, additionalInfo }) => (
  <div className="bg-white border border-slate-200 p-8 shadow-sm flex flex-col items-start hover:border-slate-400 transition-all duration-300">
    <div className="flex items-center justify-center w-12 h-12 rounded-none bg-slate-100 text-slate-800 mb-6">
      <Icon className="w-6 h-6" strokeWidth={1.2} />
    </div>
    <h3 className="text-sm font-semibold text-slate-900 mb-3 uppercase tracking-wide">{title}</h3>
    <p className="text-slate-600 text-xs leading-relaxed mb-6 flex-grow">{description}</p>
    {additionalInfo && (
      <div className="flex items-center gap-2 mt-auto pt-4 border-t border-slate-100 w-full">
        <CheckCircle2 className="w-4 h-4 text-slate-800" />
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
          {additionalInfo}
        </span>
      </div>
    )}
  </div>
);

// =============================================
// METAMASK MODAL — Enterprise Theme
// =============================================
const MetamaskModal = ({ onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
    <div className="bg-white border border-slate-300 p-8 max-w-md w-full relative rounded-sm shadow-2xl">
      <div className="flex justify-between items-start mb-8 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-3 mb-1 uppercase tracking-wider">
            <Lock className="w-5 h-5 text-slate-800" />
            Authentication Required
          </h3>
          <p className="text-xs text-slate-500 tracking-wide uppercase">Web3 Identity Verification</p>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-900 p-1.5 transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>
      
      <div className="bg-slate-50 border border-slate-200 p-4 mb-6">
        <p className="text-slate-700 text-xs leading-relaxed">
          To interface with the secure registry infrastructure, an active Web3 wallet object is mandatory. Authorized personnel must utilize standard cryptographic providers (e.g. MetaMask).
        </p>
      </div>

      <ul className="space-y-4 mb-8">
        {[
          "Cryptographically secure identity handling.", 
          "Direct integration with institutional nodes.", 
          "Zero-knowledge proof execution compliance."
        ].map((item, i) => (
          <li key={i} className="flex items-start gap-3 text-slate-600 text-xs font-medium">
            <CheckCircle2 className="w-4 h-4 text-slate-800 flex-shrink-0" />
            {item}
          </li>
        ))}
      </ul>
      <a
        href="https://metamask.io/download/"
        target="_blank"
        rel="noopener noreferrer"
        className="w-full flex items-center justify-center gap-3 py-4 px-6 bg-slate-900 hover:bg-black text-white text-xs font-bold uppercase tracking-widest transition-colors duration-200"
      >
        <Download className="w-4 h-4" />
        Install Provider
      </a>
    </div>
  </div>
);

// =============================================
// MAIN DASHBOARD — Professional Government Theme
// =============================================
const MainDashboard = () => {
  const navigate = useNavigate();
  const [showMetamaskModal, setShowMetamaskModal] = useState(false);

  const connectWallet = async () => {
    console.log('Initiating secure connection protocol...');
    await new Promise(resolve => setTimeout(resolve, 1000));
  };

  const handleLogin = async () => {
    if (!window.ethereum) { setShowMetamaskModal(true); return; }
    await connectWallet();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col font-sans antialiased overflow-x-hidden text-slate-900 bg-white selection:bg-slate-200 selection:text-black">

      {/* ── Enterprise News Ticker ── */}
      <section className="bg-slate-900 border-b border-slate-800 py-2 overflow-hidden relative">
        <div className="container mx-auto px-4 flex items-center">
          <div className="flex items-center gap-2 pr-4 border-r border-slate-700 relative z-10 bg-slate-900">
            <Shield className="w-3.5 h-3.5 text-slate-300" />
            <span className="text-white text-[10px] font-bold uppercase tracking-widest">System Log</span>
          </div>
          <div className="flex-1 overflow-hidden ml-4 relative">
            <div className="whitespace-nowrap animate-[marquee_40s_linear_infinite] flex gap-8 text-[11px] uppercase tracking-wide">
              {[
                "[UPDATE] Node synchronization complete across 5 regional federal sectors.",
                "[METRIC] Over 10,000 property hashes successfully verified via Tier-1 Ledgers.",
                "[PERFORMANCE] Smart contract execution time stabilized at <12s.",
                "[SECURITY] Routine departmental audit passed. Zero vulnerabilities detected.",
                "[COMPLIANCE] Regulatory frameworks updated to match 2026 standardized mandates."
              ].map((msg, i) => (
                <span key={i} className="text-slate-400 font-mono">
                  {msg}
                </span>
              ))}
            </div>
          </div>
        </div>
        <style>{`
          @keyframes marquee {
            0% { transform: translateX(0%); }
            100% { transform: translateX(-50%); }
          }
        `}</style>
      </section>

      {/* ── Hero Section ── */}
      <section className="relative bg-white pt-24 pb-32 px-4 md:px-8 border-b border-slate-200">
        <div 
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: `linear-gradient(to right, #f8fafc 1px, transparent 1px), linear-gradient(to bottom, #f8fafc 1px, transparent 1px)`,
            backgroundSize: '3rem 3rem',
            opacity: 0.6
          }}
        />

        <div className="container mx-auto max-w-6xl relative z-10">
          <div className="flex flex-col items-center text-center max-w-4xl mx-auto">
            
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white border border-slate-300 text-slate-800 text-[10px] font-bold uppercase tracking-[0.2em] mb-10 shadow-sm">
              <Landmark className="w-3.5 h-3.5 text-slate-800" />
              Verified Government Blockchain Node Active
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-normal text-slate-900 leading-[1.2] tracking-tighter mb-8 uppercase">
              National Digital <br />
              <span className="text-slate-600 block mt-2 text-3xl md:text-5xl">
                Land Registry Infrastructure
              </span>
            </h1>

            <p className="text-sm md:text-base text-slate-500 max-w-3xl mx-auto leading-relaxed mb-12 uppercase tracking-wide font-medium">
              A cryptographically secure, immutable ledger for the administration, recording, and transfer of property titles. Eliminating fraud and establishing uncompromisable trust for federal real estate assets.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center w-full sm:w-auto">
              <button
                onClick={() => navigate('/login')}
                className="group inline-flex items-center justify-center gap-3 px-8 py-4 bg-slate-900 text-white text-xs font-bold uppercase tracking-widest hover:bg-black transition-all duration-200 shadow-md"
              >
                Authorize Access
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={connectWallet}
                className="inline-flex items-center justify-center gap-3 px-8 py-4 bg-white border border-slate-300 text-slate-800 text-xs font-bold uppercase tracking-widest hover:border-slate-500 hover:bg-slate-50 transition-all duration-200 shadow-sm"
              >
                <Key className="w-4 h-4 text-slate-600" />
                Initialize Connection
              </button>
            </div>

            <div className="mt-20 pt-10 border-t border-slate-200 w-full flex flex-wrap justify-center gap-6 md:gap-16">
              {[
                { label: "Immutable Records", icon: Lock },
                { label: "Instant Verification", icon: ShieldCheck },
                { label: "Federal Standard", icon: Landmark },
                { label: "Smart Contracts", icon: FileSignature },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 text-slate-500 text-[10px] font-bold uppercase tracking-widest">
                  <item.icon className="w-5 h-5 text-slate-800" />
                  {item.label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section id="protocol-flow" className="bg-slate-50 py-32 px-4 border-b border-slate-200">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-20">
            <h2 className="text-2xl md:text-3xl font-normal text-slate-900 mb-4 tracking-tighter uppercase">Standardized Protocol Flow</h2>
            <p className="text-slate-500 max-w-2xl mx-auto text-xs font-semibold uppercase tracking-widest">
              Cryptographically secure lifecycle for digital property registration.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 lg:gap-8 relative z-10">
            <ProcessStep step="01" title="Identity Verification" description="Establish cryptographic KYC profile under federal guidelines." icon={UserCheck} />
            <ProcessStep step="02" title="Deed Digitization" description="Mint physical deeds as non-fungible institutional assets." icon={FileDigit} />
            <ProcessStep step="03" title="Legal Audit" description="Authority validation of legal standing and regulatory compliance." icon={Scale} />
            <ProcessStep step="04" title="Escrow Execution" description="Automated escrow via deterministic smart contracts." icon={Briefcase} />
            <ProcessStep step="05" title="Settlement Finality" description="On-chain finality and immutable title transfer." icon={Landmark} isLast />
          </div>
        </div>
      </section>

      {/* ── Key Features ── */}
      <section className="bg-white py-32 px-4 border-b border-slate-200">
        <div className="container mx-auto max-w-7xl">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
            <div>
              <h2 className="text-2xl md:text-3xl font-normal text-slate-900 mb-4 tracking-tighter uppercase">Infrastructure Features</h2>
              <p className="text-slate-500 max-w-xl text-xs font-semibold uppercase tracking-widest">
                Enterprise-grade blockchain architecture designed for national scale operations.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <FeatureCard title="Data Immutability" description="Cryptographic hashing guarantees historical data integrity, making unauthorized alterations mathematically impossible under any condition." additionalInfo="SHA-256 Secured" icon={Lock} />
            <FeatureCard title="Identity Verification" description="Multi-signature authorization workflows requiring certified authority consensus before state changes occur across the ledger." additionalInfo="Multi-Sig Required" icon={ShieldCheck} />
            <FeatureCard title="Distributed Storage" description="Document redundancy managed through secure distributed storage networks ensuring high availability and permanent record keeping." additionalInfo="Distributed Network" icon={ScrollText} />
            <FeatureCard title="Automated Escrow" description="Self-executing programmable parameters that handle treasury functions natively without third-party institutional intermediaries." additionalInfo="Deterministic Logic" icon={FileSignature} />
          </div>
        </div>
      </section>

      {/* ── Stats / Analytics ── */}
      <section className="bg-slate-50 py-24 px-4 border-b border-slate-200">
        <div className="container mx-auto max-w-7xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-0 border border-slate-200 bg-white">
            <StatCard number="3+" label="Integrated Nodes" icon={Building} />
            <StatCard number="50+" label="Hashes Recorded" icon={FileDigit} />
            <StatCard number="15+" label="Active Pilots" icon={Scale} />
            <StatCard number="100%" label="Uptime Guarantee" icon={ShieldCheck} />
          </div>
        </div>
      </section>

      {/* ── Authentication Gateway ── */}
      <section className="bg-slate-100 py-32 px-4 border-b border-slate-200">
        <div className="container mx-auto max-w-4xl">
          <div className="bg-white border border-slate-300 shadow-xl overflow-hidden flex flex-col md:flex-row">
            
            <div className="p-12 md:w-1/2 flex flex-col justify-center relative border-b md:border-b-0 md:border-r border-slate-200 bg-slate-50">
              <Shield className="w-10 h-10 text-slate-800 mb-8" />
              <h3 className="text-xl font-normal text-slate-900 mb-4 tracking-tight uppercase">Secure Gateway</h3>
              <p className="text-slate-600 text-xs leading-relaxed mb-8 font-medium">
                Access your cryptographic portfolio. Ensure you are operating on a secure network and your hardware component is connected before proceeding.
              </p>
              <ul className="space-y-5">
                {["End-to-end encryption", "Zero-knowledge proofs", "Multi-factor Web3 Auth"].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-slate-700 text-[10px] uppercase font-bold tracking-widest">
                    <CheckCircle2 className="w-3.5 h-3.5 text-slate-900" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white p-12 md:w-1/2 flex flex-col justify-center items-center text-center">
              <div className="w-16 h-16 bg-slate-50 border border-slate-200 rounded-full flex items-center justify-center mb-8">
                <Key className="w-6 h-6 text-slate-700" />
              </div>
              <h3 className="text-lg font-normal text-slate-900 mb-3 tracking-wide uppercase">Portal Authentication</h3>
              <p className="text-slate-500 text-[10px] mb-10 max-w-xs uppercase tracking-widest font-bold">
                Initialize secure handshake to access institutional dashboards.
              </p>
              <button
                onClick={handleLogin}
                className="w-full max-w-xs py-4 px-6 bg-slate-900 hover:bg-black text-white text-[10px] font-bold uppercase tracking-widest transition-colors shadow-sm flex items-center justify-center gap-3 mb-6"
              >
                Initialize Protocol
                <ArrowRight className="w-4 h-4" />
              </button>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                Operating on Mainnet Ledger ·{' '}
                <span className="text-slate-800 hover:text-black cursor-pointer underline" onClick={() => navigate('/register')}>
                  Request Access
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Minimal Footer ── */}
      <footer className="bg-white border-t border-slate-200 text-slate-500 py-16 px-6">
        <div className="container mx-auto max-w-7xl">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div className="col-span-1 md:col-span-1 md:border-r border-slate-100 pr-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-6 h-6 border-2 border-slate-900 flex items-center justify-center">
                  <Landmark className="w-3.5 h-3.5 text-slate-900" />
                </div>
                <span className="text-slate-900 text-xs font-bold tracking-widest uppercase">Registry Infrastructure</span>
              </div>
              <p className="text-[10px] leading-relaxed text-slate-500 uppercase tracking-widest font-bold">
                A highly available decentralized ledger interface for strict government and institutional asset management.
              </p>
            </div>
            
            {[
              { title: "Protocol Operations", links: ["Architecture Overview", "Smart Contracts", "Network Status", "Developer Node API"] },
              { title: "Federal Governance", links: ["Regulatory Compliance", "External Audit Reports", "Privacy Directives", "Terms of Use"] },
              { title: "Institutional Resources", links: ["Documentation", "Integration Manuals", "Support Portal", "Contact IT Team"] }
            ].map((section) => (
              <div key={section.title}>
                <h4 className="text-slate-900 font-bold tracking-widest uppercase mb-6 text-[10px] border-b border-slate-100 pb-2">{section.title}</h4>
                <ul className="space-y-4 text-[10px] font-bold uppercase tracking-wider">
                  {section.links.map((link) => (
                    <li key={link}>
                      <a href="#" className="text-slate-400 hover:text-slate-800 transition-colors">
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-200 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
              © {new Date().getFullYear()} Registry Infrastructure Protocol. All rights reserved. Secured by Cryptography.
            </p>
            <div className="flex gap-6 text-[9px] font-bold uppercase tracking-widest text-slate-400">
              <span>System Status: <span className="text-slate-800">100% Operational</span></span>
              <span>Network Node: v2.4.1-stable</span>
            </div>
          </div>
        </div>
      </footer>

      {showMetamaskModal && <MetamaskModal onClose={() => setShowMetamaskModal(false)} />}
    </div>
  );
};

export default MainDashboard;