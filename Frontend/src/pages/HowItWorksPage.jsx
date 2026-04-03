import React from 'react';
import { CheckCircle2, Search, Lock, ShieldCheck, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const HowItWorksPage = () => {
  const steps = [
    {
      id: 1,
      title: "Identity Verification",
      description: "Users undergo a secure KYC (Know Your Customer) process verified by certified Land Department Registrars to ensure 100% platform trust.",
      icon: <ShieldCheck className="w-10 h-10 text-blue-400" />,
      details: ["Aadhaar verification", "Wallet connection", "Background checks"]
    },
    {
      id: 2,
      title: "Property Listing & Search",
      description: "Browse a marketplace of fully verified land parcels, each with its own tamper-proof digital twin recorded on the blockchain.",
      icon: <Search className="w-10 h-10 text-emerald-400" />,
      details: ["Verified documents", "Location mapping", "Price transparency"]
    },
    {
      id: 3,
      title: "Smart Contract Escrow",
      description: "Transactions are handled through automated smart contracts. Funds are held in escrow and only released when all title conditions are met.",
      icon: <Lock className="w-10 h-10 text-indigo-400" />,
      details: ["Automated payments", "Legal compliance", "Zero fraud risk"]
    },
    {
      id: 4,
      title: "Instant Title Transfer",
      description: "Upon completion, the land title is instantly transferred to your digital wallet as an NFT, providing immutable proof of ownership.",
      icon: <CheckCircle2 className="w-10 h-10 text-amber-400" />,
      details: ["NFT Certificates", "Government stamped", "Global accessibility"]
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-[#0a1128] to-slate-900 py-24 px-6 text-gray-200">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-20">
          <h1 className="text-5xl md:text-6xl font-extrabold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
            How Land Registry Works
          </h1>
          <p className="text-xl text-slate-400 max-w-3xl mx-auto leading-relaxed">
            We've replaced weeks of paperwork with seconds of code. Our blockchain-powered 
            ecosystem ensures that property ownership is transparent, secure, and instant.
          </p>
        </div>

        {/* Steps Timeline */}
        <div className="space-y-16 relative">
          {/* Vertical Line for Desktop */}
          <div className="hidden lg:block absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-blue-500/20 via-emerald-500/20 to-blue-500/20 -translate-x-1/2"></div>

          {steps.map((step, index) => (
            <div key={step.id} className={`flex flex-col lg:flex-row items-center gap-12 ${index % 2 !== 0 ? 'lg:flex-row-reverse' : ''}`}>
              {/* Content Card */}
              <div className="flex-1 w-full lg:w-1/2">
                <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl p-8 transform transition-all duration-500 hover:scale-[1.05] hover:-translate-y-2 hover:shadow-[0_0_50px_rgba(59,130,246,0.25)] hover:bg-white/10 group shadow-2xl">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="p-4 bg-slate-800/50 rounded-2xl group-hover:scale-110 transition-transform duration-500">
                      {step.icon}
                    </div>
                    <span className="text-6xl font-black text-blue-500/20 group-hover:text-blue-500/40 transition-colors duration-500">{step.id}</span>
                  </div>
                  <h3 className="text-3xl font-bold text-white mb-4 group-hover:text-blue-400 transition-colors duration-300">{step.title}</h3>
                  <p className="text-slate-400 text-lg leading-relaxed mb-6 group-hover:text-gray-300 transition-colors duration-300">
                    {step.description}
                  </p>
                  <ul className="space-y-3">
                    {step.details.map((detail, dIndex) => (
                      <li key={dIndex} className="flex items-center text-slate-300">
                        <CheckCircle2 className="w-5 h-5 mr-3 text-emerald-500" />
                        {detail}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Connector Dot */}
              <div className="hidden lg:flex w-12 h-12 bg-slate-900 border-4 border-blue-500 rounded-full items-center justify-center relative z-10 shadow-[0_0_20px_rgba(59,130,246,0.5)]">
                 <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
              </div>

              {/* Spacer for Empty Side */}
              <div className="flex-1 hidden lg:block"></div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-32 text-center bg-white/5 border border-white/10 rounded-3xl p-12 backdrop-blur-md relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-500"></div>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Ready to Experience the Future?</h2>
          <p className="text-slate-400 mb-10 max-w-2xl mx-auto text-lg leading-relaxed">
            Join thousands of users who have already secured their property rights on the immutable ledger.
          </p>
          <Link 
            to="/register" 
            className="inline-flex items-center px-10 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl shadow-[0_0_20px_rgba(59,130,246,0.4)] hover:shadow-[0_0_35px_rgba(59,130,246,0.6)] transition-all transform hover:-translate-y-1"
          >
            Get Started Now
            <ArrowRight className="ml-3 w-6 h-6" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default HowItWorksPage;
