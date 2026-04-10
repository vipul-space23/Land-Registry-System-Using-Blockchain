import React from 'react';
import { Fingerprint, Boxes, ShieldCheck, Handshake, Zap, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const HowItWorksPage = () => {
  const steps = [
    {
      id: "01",
      title: "Sovereign Identity",
      description: "Establish a high-trust digital profile. Connect your sovereign Web3 wallet and undergo government-authorized verification to enter the registry.",
      icon: <Fingerprint className="w-10 h-10" />,
      color: "#1E3A5F",
      accent: "rgba(30, 58, 95, 0.08)",
      details: ["Biometric Protocol", "MetaMask Auth", "Identity Sovereignty"],
    },
    {
      id: "02",
      title: "Asset Digitization",
      description: "Transform physical documentation into immutable blockchain assets. Submit records to be minted as a unique NFT Title Deed.",
      icon: <Boxes className="w-10 h-10" />,
      color: "#16A34A",
      accent: "rgba(22, 163, 74, 0.08)",
      details: ["On-chain Minting", "Digital Metadata", "IPFS Storage"],
    },
    {
      id: "03",
      title: "Registrar Audit",
      description: "The LDR (Land Department Registrar) performs an authoritative audit, certifying the legal standing and accuracy of your digital entry.",
      icon: <ShieldCheck className="w-10 h-10" />,
      color: "#1D4ED8",
      accent: "rgba(29, 78, 216, 0.08)",
      details: ["Official LDR Seal", "State Verification", "Title Finality"],
    },
    {
      id: "04",
      title: "Smart Negotiation",
      description: "Direct price discovery via secure smart contracts. Buyers and sellers negotiate directly within a transparent, immutable transaction log.",
      icon: <Handshake className="w-10 h-10" />,
      color: "#F59E0B",
      accent: "rgba(245, 158, 11, 0.08)",
      details: ["Real-time Offers", "Contract Escrow", "Bid Transparency"],
    },
    {
      id: "05",
      title: "Atomic Settlement",
      description: "Legal ownership transfers instantly upon payment. Smart contracts automate the title update with zero dependency on third parties.",
      icon: <Zap className="w-10 h-10" />,
      color: "#7C3AED",
      accent: "rgba(124, 58, 237, 0.08)",
      details: ["Instant Finality", "Direct P2P Swap", "Public Ledger Sync"],
    },
  ];

  return (
    <div className="min-h-screen font-sans selection:bg-blue-100 selection:text-[#1E3A5F] relative overflow-x-hidden bg-white">
      
      {/* ── LUX MESH BACKGROUND ── */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#1E3A5F]/5 rounded-full blur-[120px] mix-blend-multiply animate-pulse" style={{ animationDuration: '8s' }} />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-100/30 rounded-full blur-[120px] mix-blend-screen" />
        <div className="absolute top-[40%] right-[-5%] w-[30%] h-[40%] bg-emerald-50/40 rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10">
        
        {/* ── ARCHITECTURAL HERO ── */}
        <section className="pt-40 pb-32 px-6">
          <div className="container mx-auto max-w-7xl">
            <div className="max-w-4xl">
              <div className="inline-flex items-center gap-3 mb-10 group cursor-default">
                 <div className="w-12 h-px bg-[#1E3A5F] group-hover:w-20 transition-all duration-700" />
                 <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[#1E3A5F]/50">Protocol Lifecycle</span>
              </div>
              
              <h1 className="text-7xl md:text-9xl font-black text-[#1E3A5F] leading-[0.8] tracking-tighter uppercase italic mb-8">
                How It<br />
                <span className="text-blue-600 not-italic">Functions</span>
              </h1>
              
              <div className="grid md:grid-cols-2 gap-12 items-end">
                <p className="text-xl text-slate-400 font-bold uppercase tracking-tight leading-relaxed">
                  Universal property ownership decentralized on Ethereum. 
                  Built for <span className="text-[#1E3A5F]">unmitigated trust</span> and 
                  absolute transparency.
                </p>
                <div className="text-[10px] font-black text-slate-300 uppercase tracking-widest text-right leading-loose">
                  Registry v2.0 // Sovereign Infrastructure<br />
                  Sovereign ID Verified // Smart Contract Active
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── VOLUMETRIC TIMELINE ── */}
        <section className="pb-40 px-6">
          <div className="container mx-auto max-w-6xl relative">
            
            {/* Minimalist Axis */}
            <div className="hidden lg:block absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-slate-200 via-slate-100 to-transparent -translate-x-1/2" />

            <div className="space-y-40 lg:space-y-64">
              {steps.map((step, index) => (
                <div 
                  key={step.id} 
                  className={`flex flex-col lg:flex-row items-center gap-20 lg:gap-0 ${index % 2 !== 0 ? 'lg:flex-row-reverse' : ''}`}
                >
                  {/* Floating Content Card */}
                  <div className="w-full lg:w-[45%]">
                    <div className="group relative">
                      
                      {/* Architectural Number Background */}
                      <div className="absolute -top-24 -left-12 lg:-left-20 text-[18rem] font-black text-slate-50 group-hover:text-blue-50/40 transition-all duration-700 pointer-events-none select-none italic tracking-tighter mix-blend-multiply opacity-50">
                        {step.id}
                      </div>

                      <div className="relative z-10 bg-white/40 backdrop-blur-3xl rounded-[3rem] p-12 lg:p-16 shadow-[0_80px_100px_-30px_rgba(30,58,95,0.06)] border border-white/60 hover:shadow-[0_100px_140px_-40px_rgba(30,58,95,0.12)] hover:-translate-y-3 transition-all duration-700 group/card">
                        
                        {/* Status Icon */}
                        <div 
                          className="w-24 h-24 rounded-3xl flex items-center justify-center mb-12 shadow-sm transform transition-transform duration-700 group-hover/card:scale-110"
                          style={{ backgroundColor: step.accent, color: step.color }}
                        >
                          {step.icon}
                        </div>

                        <h3 className="text-4xl font-black text-[#1E3A5F] uppercase tracking-tighter italic mb-8 leading-none">
                          {step.title}
                        </h3>
                        
                        <p className="text-lg text-slate-400 leading-relaxed font-bold uppercase tracking-tight mb-12">
                          {step.description}
                        </p>

                        <div className="space-y-4">
                          {step.details.map((detail, dIndex) => (
                            <div key={dIndex} className="flex items-center gap-6 group/detail">
                              <div className="w-8 h-px bg-slate-200 group-hover/detail:w-12 group-hover/detail:bg-[#1E3A5F] transition-all duration-500" />
                              <span className="text-xs font-black text-slate-300 group-hover/detail:text-[#1E3A5F] transition-colors duration-300 uppercase tracking-[0.2em]">{detail}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Protocol Node */}
                  <div className="hidden lg:flex w-16 h-16 bg-white border border-white rounded-full items-center justify-center relative z-20 shadow-[0_20px_40px_rgba(30,58,95,0.05)] mx-auto border-slate-50">
                     <div className="w-4 h-4 rounded-full animate-pulse shadow-[0_0_20px_rgba(0,0,0,0.1)]" style={{ backgroundColor: step.color }} />
                  </div>

                  {/* Balanced Spacer */}
                  <div className="w-full lg:w-[45%] hidden lg:block" />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── LUXURY FINAL CTA ── */}
        <section className="py-40 px-6">
          <div className="container mx-auto max-w-5xl">
            <div className="relative bg-[#1E3A5F] rounded-[4rem] p-20 md:p-32 text-center overflow-hidden shadow-[0_100px_150px_-40px_rgba(30,58,95,0.4)] group">
              
              {/* Animated Accents */}
              <div className="absolute top-0 left-0 w-full h-[200%] bg-gradient-to-b from-blue-400/20 via-transparent to-transparent -translate-y-1/2 pointer-events-none transition-transform duration-1000 group-hover:translate-y-[-40%]" />
              
              <div className="relative z-10 space-y-12">
                <div className="space-y-6">
                  <span className="text-[10px] font-black uppercase tracking-[0.5em] text-blue-300/60 block mb-4">Node Authorization Required</span>
                  <h2 className="text-5xl md:text-7xl font-black text-white uppercase italic tracking-tighter leading-[0.85]">
                    Initiate Your <br />
                    <span className="text-blue-400 not-italic">Onboarding</span>
                  </h2>
                </div>

                <p className="text-xl text-blue-100/40 max-w-xl mx-auto font-black uppercase tracking-widest leading-relaxed">
                  Join the sovereign registry. <br />
                  Blockchain title finality awaits yours signature.
                </p>

                <div className="pt-10">
                  <Link 
                    to="/register" 
                    className="group inline-flex items-center gap-6 px-16 py-7 bg-white text-[#1E3A5F] font-black rounded-3xl hover:bg-blue-50 transition-all duration-500 shadow-2xl uppercase tracking-widest text-sm"
                  >
                    Enter Registry
                    <ArrowRight className="w-6 h-6 transition-transform group-hover:translate-x-3 text-blue-600" />
                  </Link>
                </div>
              </div>

              {/* Protocol Footers */}
              <div className="absolute bottom-8 left-0 w-full px-12 flex justify-between items-center opacity-20 pointer-events-none">
                <span className="text-[8px] font-black text-white uppercase tracking-[0.4em]">Auth // SVRGN_REG_V2</span>
                <span className="text-[8px] font-black text-white uppercase tracking-[0.4em]">ETHEREUM // LAYER_01</span>
              </div>
            </div>
          </div>
        </section>

        {/* ── AUTH AUTHORITY FOOTER ── */}
        <footer className="py-20 bg-white">
           <div className="container mx-auto max-w-7xl px-6">
              <div className="flex flex-col md:flex-row justify-between items-end gap-12 border-t border-slate-100 pt-12">
                <div className="space-y-4">
                  <div className="text-2xl font-black text-[#1E3A5F] italic uppercase tracking-tighter">Sovereign Registry</div>
                  <div className="max-w-sm text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
                    A decentralized public infrastructure project for the secure, transparent, and immutable registration of land assets.
                  </div>
                </div>
                <div className="flex gap-16">
                  <div className="space-y-4">
                    <div className="text-[10px] font-black text-[#1E3A5F] uppercase tracking-[0.3em]">Foundation</div>
                    <ul className="space-y-2">
                       {['Protocol', 'History', 'Legal'].map(l => (
                         <li key={l} className="text-[10px] font-bold text-slate-300 uppercase tracking-[0.2em] cursor-pointer hover:text-[#1E3A5F] transition-colors">{l}</li>
                       ))}
                    </ul>
                  </div>
                  <div className="space-y-4">
                    <div className="text-[10px] font-black text-[#1E3A5F] uppercase tracking-[0.3em]">Network</div>
                    <ul className="space-y-2 text-[10px] font-bold text-slate-300 uppercase tracking-[0.2em]">
                       <li>Status: Active</li>
                       <li>Block: 18,245,012</li>
                       <li>Nodes: 1,240</li>
                    </ul>
                  </div>
                </div>
              </div>
           </div>
        </footer>

      </div>
    </div>
  );
};

export default HowItWorksPage;
