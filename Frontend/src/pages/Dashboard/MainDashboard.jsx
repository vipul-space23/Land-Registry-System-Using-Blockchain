import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Fingerprint, Boxes, ShieldCheck, Handshake, Zap, ArrowRight, Tag, ShoppingCart, Hourglass, Search, Home } from 'lucide-react';

// =============================================
// STAT CARD — White/Navy Theme
// =============================================
const StatCard = ({ number, label, icon }) => {
  const [count, setCount] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (isVisible) {
      const target = parseInt(number.replace(/\D/g, ''));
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
      className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm text-center hover:shadow-md hover:-translate-y-1 transition-all duration-300 group"
    >
      <div className="flex justify-center mb-3 text-[#1E3A5F] transition-transform duration-300 group-hover:scale-110">
        {icon}
      </div>
      <div className="text-3xl font-black text-[#1E3A5F] mb-1">
        {number.includes('%') || number.includes('+')
          ? `${count}${number.replace(/\d/g, '')}`
          : count}
      </div>
      <div className="text-slate-500 text-sm font-semibold">{label}</div>
    </div>
  );
};

// =============================================
// PROCESS STEP — White/Navy Theme
// =============================================
const ProcessStep = ({ step, title, description, icon }) => (
  <div className="flex flex-col items-center text-center p-7 bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 group">
    <div className="flex items-center justify-center w-14 h-14 rounded-full bg-[#1E3A5F] text-white mb-5 text-lg font-black shadow-sm group-hover:scale-110 transition-transform duration-300">
      {step}
    </div>
    <div className="mb-4 text-[#1E3A5F] group-hover:scale-110 transition-transform duration-300">
      {icon}
    </div>
    <h3 className="text-lg font-bold text-slate-800 mb-2 group-hover:text-[#1E3A5F] transition-colors duration-200">{title}</h3>
    <p className="text-slate-500 text-sm leading-relaxed">{description}</p>
  </div>
);

// =============================================
// FEATURE CARD — White/Navy Theme
// =============================================
const FeatureCard = ({ title, description, icon, additionalInfo }) => (
  <div className="bg-white border border-slate-200 p-7 rounded-2xl shadow-sm flex flex-col items-center text-center hover:shadow-md hover:-translate-y-1 transition-all duration-300 group">
    <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-50 text-[#1E3A5F] mb-5 group-hover:bg-[#1E3A5F] group-hover:text-white transition-all duration-300 shadow-sm">
      {icon}
    </div>
    <h3 className="text-lg font-bold text-slate-800 mb-3 group-hover:text-[#1E3A5F] transition-colors duration-200">{title}</h3>
    <p className="text-slate-500 text-sm leading-relaxed mb-4">{description}</p>
    {additionalInfo && (
      <span className="text-xs text-[#1E3A5F] font-bold bg-blue-50 border border-blue-200 px-3 py-1 rounded-full">
        {additionalInfo}
      </span>
    )}
  </div>
);

// =============================================
// METAMASK MODAL — Clean White
// =============================================
const MetamaskModal = ({ onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
    <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 p-8 max-w-md w-full">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-slate-800 flex items-center gap-3">
          <span className="w-9 h-9 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-center">
            <svg className="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </span>
          Prerequisite Required
        </h3>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      <p className="text-slate-600 mb-5 text-sm leading-relaxed">
        To use our blockchain platform, you need a Web3 wallet. Please download and install <strong className="text-slate-800">MetaMask</strong> to continue.
      </p>
      <ul className="space-y-2 mb-7">
        {["MetaMask is a secure wallet for your digital assets.", "It allows this website to interact with the blockchain.", "You maintain full control over your funds and data."].map((item, i) => (
          <li key={i} className="flex items-start gap-2 text-slate-600 text-sm">
            <span className="w-5 h-5 bg-green-50 border border-green-200 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg className="w-2.5 h-2.5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            </span>
            {item}
          </li>
        ))}
      </ul>
      <a
        href="https://metamask.io/download/"
        target="_blank"
        rel="noopener noreferrer"
        className="w-full flex items-center justify-center gap-2 py-3 px-6 bg-[#1E3A5F] hover:bg-[#2A5298] text-white font-bold rounded-xl transition-colors duration-200 shadow-sm"
      >
        Download MetaMask
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
        </svg>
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
    console.log('Connecting wallet...');
    await new Promise(resolve => setTimeout(resolve, 1000));
  };

  const handleLogin = async () => {
    if (!window.ethereum) { setShowMetamaskModal(true); return; }
    await connectWallet();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col font-sans antialiased overflow-x-hidden" style={{ backgroundColor: '#F8FAFC' }}>

      {/* ── Hero Section ── */}
      <section className="relative bg-white py-20 px-4 md:px-8 overflow-hidden border-b border-slate-200">
        {/* Subtle dot pattern */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(#1E3A5F 1px, transparent 1px)',
            backgroundSize: '32px 32px',
            opacity: 0.025,
          }}
        />
        {/* Soft blue blob top-right */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-50 rounded-full -translate-y-1/2 translate-x-1/3 pointer-events-none" />

        <div className="container mx-auto max-w-7xl relative z-10">
          <div className="flex flex-col items-center text-center max-w-4xl mx-auto py-10">

            {/* Content Container */}
            <div className="space-y-10 w-full">
              {/* Government badge */}
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-200 rounded-full text-[#1E3A5F] text-xs font-black uppercase tracking-widest mx-auto shadow-sm">
                <div className="w-2 h-2 bg-[#1E3A5F] rounded-full animate-pulse" />
                Verified Government Blockchain Infrastructure
              </div>

              {/* Headline */}
              <div className="space-y-4">
                <h1 className="text-6xl md:text-7xl lg:text-8xl font-black text-[#1E3A5F] leading-tight tracking-tighter uppercase italic">
                  Registry
                  <span className="text-blue-600 block not-italic">Authority</span>
                </h1>
                <div className="h-1.5 w-32 bg-gradient-to-r from-[#1E3A5F] to-blue-600 rounded-full mx-auto" />
              </div>

              {/* Description */}
              <p className="text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed font-semibold">
                Universal property ownership decentralized on Ethereum. 
                <span className="text-[#1E3A5F] block mt-2">Zero-fraud. Instant verification. Public trust.</span>
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-5 justify-center pt-4">
                <Link
                  to="/login"
                  className="group inline-flex items-center justify-center gap-3 px-10 py-5 bg-[#1E3A5F] text-white font-black rounded-2xl hover:bg-blue-700 transition-all duration-300 shadow-xl shadow-blue-900/10 uppercase tracking-widest text-sm"
                >
                  Enter Portal
                  <svg className="w-5 h-5 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
                <button
                  onClick={connectWallet}
                  className="inline-flex items-center justify-center gap-3 px-10 py-5 border-2 border-slate-200 text-slate-600 font-black rounded-2xl hover:border-[#1E3A5F] hover:text-[#1E3A5F] hover:bg-slate-50 transition-all duration-300 uppercase tracking-widest text-sm"
                >
                  Sync Wallet
                </button>
              </div>

              {/* Dashboard Stats */}
              <div className="flex flex-wrap justify-center gap-12 pt-12 border-t border-slate-100">
                {[["50K+","Records"],["100%","Secure"],["< 1h","Settlement"]].map(([num, lbl]) => (
                  <div key={lbl} className="text-center group">
                    <div className="text-3xl font-black text-[#1E3A5F] mb-1 group-hover:text-blue-600 transition-colors uppercase italic">{num}</div>
                    <div className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em]">{lbl}</div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Feature Pills */}
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              ["#1E3A5F","Immutable Records"],
              ["#16A34A","Instant Verification"],
              ["#1D4ED8","Global Access"],
              ["#7C3AED","Smart Contracts"],
            ].map(([color, label]) => (
              <div
                key={label}
                className="flex items-center gap-3 px-4 py-3 bg-white border border-slate-200 rounded-xl hover:border-slate-300 hover:shadow-sm transition-all duration-200"
              >
                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
                <span className="text-slate-700 text-xs uppercase tracking-wider font-semibold">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── News Ticker ── */}
      <section className="bg-[#1E3A5F] py-3 border-b border-[#2A5298]">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-white/15 rounded-lg flex-shrink-0">
              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
              </svg>
              <span className="text-white font-bold text-xs uppercase tracking-wide">Live Updates</span>
            </div>
            <div className="flex-1 news-ticker-container">
              <div className="news-ticker-track">
                {[
                  { tag: "Update", text: "Government launches national blockchain land registry pilot in 5 major cities" },
                  { tag: "Notice", text: "Over 10,000 properties now registered on blockchain with zero fraud incidents" },
                  { tag: "News",   text: "Smart contracts reduce property transfer time from 30 days to 24 hours" },
                  { tag: "Report", text: "Blockchain technology eliminates 95% of land disputes in pilot regions" },
                  { tag: "Alert",  text: "New regulations mandate digital land records for all commercial properties by 2026" },
                  { tag: "Update", text: "Government launches national blockchain land registry pilot in 5 major cities" },
                  { tag: "Notice", text: "Over 10,000 properties now registered on blockchain with zero fraud incidents" },
                  { tag: "News",   text: "Smart contracts reduce property transfer time from 30 days to 24 hours" },
                ].map((item, i) => (
                  <span key={i} className="news-item text-blue-100">
                    <span className="font-bold text-white mr-1">{item.tag}:</span>
                    {item.text}
                    <span className="news-separator" />
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Access Dashboard Section ── */}
      <section className="bg-slate-50 py-24 px-4 border-b border-slate-200">
        <div className="container mx-auto max-w-5xl">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-extrabold text-[#1E3A5F] mb-3">Access Your Dashboard</h2>
            <div className="section-divider" />
            <p className="text-slate-500 max-w-xl mx-auto">
              Everything you need to buy, register, and manage land — secured by blockchain.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden flex flex-col md:flex-row">
            {/* Left info panel — navy */}
            <div className="bg-[#1E3A5F] text-white p-10 md:w-1/2 flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 bg-white/15 rounded-xl flex items-center justify-center mb-6">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold mb-3">User Portal</h3>
                <p className="text-blue-100 text-sm leading-relaxed mb-8">
                  One login for everything — browse verified properties, register land, complete purchases, and track all transactions on the blockchain.
                </p>
                <div className="space-y-3">
                  {["Browse & buy verified properties","Register & manage land ownership","Blockchain-secured transactions","IPFS document storage"].map((item, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-5 h-5 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <span className="text-sm text-blue-100">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-10 flex flex-wrap gap-2">
                {["KYC Verified","Smart Contracts","NFT Titles"].map(tag => (
                  <span key={tag} className="px-3 py-1 bg-white/15 text-white text-xs font-bold rounded-full border border-white/20">{tag}</span>
                ))}
              </div>
            </div>
            {/* Right CTA */}
            <div className="p-10 md:w-1/2 flex flex-col justify-center items-center text-center">
              <div className="w-20 h-20 bg-blue-50 border border-blue-200 rounded-2xl flex items-center justify-center mb-6">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-[#1E3A5F]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-2">Welcome Back</h3>
              <p className="text-slate-500 text-sm mb-8 max-w-xs">
                Sign in to your account to access your personalised land registry dashboard.
              </p>
              <button
                onClick={handleLogin}
                className="group w-full max-w-xs py-4 px-6 bg-[#1E3A5F] hover:bg-[#2A5298] text-white font-bold rounded-xl transition-all duration-200 shadow-sm hover:shadow-md flex items-center justify-center gap-2"
              >
                Access Dashboard
                <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </button>
              <p className="text-xs text-slate-400 mt-4">
                Secured by Ethereum ·{' '}
                <span className="text-[#1D4ED8] cursor-pointer hover:underline font-semibold" onClick={() => navigate('/register')}>
                  No account? Sign up
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section id="how-it-works" className="bg-white py-24 px-4 border-b border-slate-200">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-extrabold text-[#1E3A5F] mb-3">How It Works</h2>
            <div className="section-divider" />
            <p className="text-slate-500 text-lg max-w-2xl mx-auto">
              Our streamlined process makes land registration simple, secure, and transparent.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            <ProcessStep 
              step="01" 
              title="Identity" 
              description="Connect wallet and establish high-trust KYC profile." 
              icon={<Fingerprint className="w-8 h-8" />} 
            />
            <ProcessStep 
              step="02" 
              title="Digitize" 
              description="Transform physical deeds into blockchain NFT assets." 
              icon={<Boxes className="w-8 h-8" />} 
            />
            <ProcessStep 
              step="03" 
              title="Audit" 
              description="Official LDR verification of property legal standing." 
              icon={<ShieldCheck className="w-8 h-8" />} 
            />
            <ProcessStep 
              step="04" 
              title="Negotiate" 
              description="Secure price discovery through smart offer systems." 
              icon={<Handshake className="w-8 h-8" />} 
            />
            <ProcessStep 
              step="05" 
              title="Settle" 
              description="Instant title transfer with automated legal finality." 
              icon={<Zap className="w-8 h-8" />} 
            />
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="bg-slate-50 py-16 px-4 border-b border-slate-200">
        <div className="container mx-auto max-w-5xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            <StatCard number="3+" label="Integrated Registries" icon={<svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>} />
            <StatCard number="50+" label="Registered Properties" icon={<svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} />
            <StatCard number="15+" label="Active Demos" icon={<svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>} />
            <StatCard number="100%" label="Secure Transactions" icon={<svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>} />
          </div>
        </div>
      </section>

      {/* ── Key Features ── */}
      <section className="bg-white py-24 px-4 border-b border-slate-200">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-extrabold text-[#1E3A5F] mb-3">Key Features</h2>
            <div className="section-divider" />
            <p className="text-slate-500 text-lg max-w-2xl mx-auto">
              Advanced blockchain technology meets user-friendly design.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <FeatureCard title="Secure & Transparent" description="Immutable records on blockchain guarantee data integrity, eliminating fraud and ensuring complete trust." additionalInfo="256-bit Encryption" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>} />
            <FeatureCard title="Verified Buyers" description="All buyers undergo verification by certified land inspectors, ensuring trustworthy transactions." additionalInfo="Inspector Verified" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} />
            <FeatureCard title="Digital Documentation" description="Securely store and manage all land documents using decentralized IPFS network with global accessibility." additionalInfo="IPFS Powered" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6-6h.01M9 18h6m-3-6h.01M9 6h6m-6 12h.01" /></svg>} />
            <FeatureCard title="Smart Contracts" description="Automated escrow and ownership transfer through smart contracts ensure secure, instant, and transparent transactions." additionalInfo="Automated Escrow" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>} />
          </div>
        </div>
      </section>

      {/* ── Why Choose Us ── */}
      <section className="bg-slate-50 py-24 px-4 border-b border-slate-200">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-extrabold text-[#1E3A5F] mb-3">Why Choose Our Platform?</h2>
            <div className="section-divider" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
            {/* Left */}
            <div className="space-y-6">
              <h3 className="text-2xl font-bold text-slate-800">Built for the Future</h3>
              {[
                { title: "Zero Fraud Risk",        desc: "Blockchain technology makes property fraud mathematically impossible with cryptographic security.", color: "#1D4ED8" },
                { title: "Verified Participants",   desc: "All buyers and sellers undergo rigorous verification by certified land inspectors.", color: "#16A34A" },
                { title: "Instant Transactions",    desc: "Smart contracts enable instant, secure property transfers with automated escrow.", color: "#7C3AED" },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-5 group">
                  <div
                    className="flex-shrink-0 w-11 h-11 rounded-xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform duration-200"
                    style={{ backgroundColor: item.color + '15', border: `1px solid ${item.color}30` }}
                  >
                    <svg className="w-5 h-5" style={{ color: item.color }} fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-slate-800 mb-1">{item.title}</h4>
                    <p className="text-slate-500 text-sm leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            {/* Right */}
            <div className="bg-white border border-slate-200 p-8 rounded-2xl shadow-sm">
              <h3 className="text-xl font-bold text-[#1E3A5F] mb-7">Platform Benefits</h3>
              <div className="space-y-4">
                {[
                  { color: "#1E3A5F", text: "Permanent immutable records" },
                  { color: "#16A34A", text: "Inspector-verified participants" },
                  { color: "#1D4ED8", text: "Real-time transaction tracking" },
                  { color: "#7C3AED", text: "Global accessibility 24/7" },
                  { color: "#DC2626", text: "Automated escrow protection" },
                  { color: "#EA580C", text: "Instant ownership verification" },
                ].map((benefit, index) => (
                  <div key={index} className="flex items-center gap-4 group">
                    <div className="w-3 h-3 rounded-full flex-shrink-0 group-hover:scale-125 transition-transform duration-200" style={{ backgroundColor: benefit.color }} />
                    <span className="text-slate-700 text-sm font-medium">{benefit.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="bg-[#1E3A5F] text-white py-24 px-4 relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ backgroundImage: 'radial-gradient(white 1px, transparent 1px)', backgroundSize: '30px 30px', opacity: 0.04 }}
        />
        <div className="container mx-auto max-w-4xl text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-black mb-5 leading-tight">
            Ready to Transform<br />
            <span className="text-blue-300">Property Management?</span>
          </h2>
          <p className="text-blue-100 text-lg mb-10 max-w-2xl mx-auto leading-relaxed">
            Join the future of land registry with unmatched security, transparency, and efficiency.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <button
              onClick={() => navigate('/login')}
              className="px-10 py-4 bg-white text-[#1E3A5F] font-bold rounded-xl hover:bg-blue-50 transition-all duration-200 shadow-sm hover:shadow-md"
            >
              Get Started
            </button>
            <button
              onClick={() => navigate('/contact-us')}
              className="px-10 py-4 border-2 border-white/40 text-white font-bold rounded-xl hover:bg-white/10 transition-all duration-200"
            >
              Contact Us
            </button>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-white border-t border-slate-200 text-slate-500 py-16 px-6">
        <div className="container mx-auto max-w-7xl">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 bg-[#1E3A5F] rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <span className="text-[#1E3A5F] font-black text-lg tracking-tight">Land Registry</span>
              </div>
              <p className="text-sm leading-relaxed text-slate-500">
                Revolutionizing property management through secure, transparent blockchain technology.
              </p>
              <div className="flex gap-2">
                {['F', 'T', 'in'].map((s) => (
                  <div key={s} className="w-9 h-9 bg-slate-100 border border-slate-200 rounded-lg flex items-center justify-center text-slate-600 text-sm font-bold cursor-pointer hover:bg-[#1E3A5F] hover:text-white hover:border-[#1E3A5F] transition-all duration-200">
                    {s}
                  </div>
                ))}
              </div>
            </div>

            {[
              { title: "Platform", links: [{ name: "How It Works", path: "/how-it-works" }, { name: "Security Features", path: "/security" }, { name: "API Documentation", path: "/api-docs" }, { name: "Integration Guide", path: "/how-it-works" }] },
              { title: "Support",  links: [{ name: "Help Center", path: "/faq" }, { name: "Contact Support", path: "/contact-us" }, { name: "System Status", path: "/how-it-works" }, { name: "User Community", path: "/how-it-works" }] },
              { title: "Legal & Compliance", links: [{ name: "Privacy Policy", path: "/privacy" }, { name: "Terms of Service", path: "/terms" }, { name: "Regulatory Compliance", path: "/privacy" }, { name: "Security Audits", path: "/security" }] },
            ].map((section) => (
              <div key={section.title}>
                <h4 className="text-[#1E3A5F] font-bold mb-5 text-sm uppercase tracking-wider">{section.title}</h4>
                <ul className="space-y-3 text-sm">
                  {section.links.map((link) => (
                    <li key={link.name}>
                      <Link to={link.path} className="text-slate-500 hover:text-[#1E3A5F] transition-colors duration-150 hover:font-medium">
                        {link.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-200 pt-8 text-center text-xs text-slate-400">
            <p>© 2024 Land Registry — Official Blockchain Government Platform. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* MetaMask Modal */}
      {showMetamaskModal && <MetamaskModal onClose={() => setShowMetamaskModal(false)} />}
    </div>
  );
};

export default MainDashboard;