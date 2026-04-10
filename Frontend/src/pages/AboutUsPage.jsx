import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Users, Award, CheckCircle } from 'lucide-react';

const TeamMemberCard = ({ name, role, imageUrl, initials }) => (
  <div className="group flex flex-col items-center text-center p-8 bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300">
    <div className="w-24 h-24 rounded-full mb-5 overflow-hidden border-4 border-blue-100 group-hover:border-[#1E3A5F] transition-colors duration-300 shadow-sm flex-shrink-0 bg-[#EFF6FF] flex items-center justify-center">
      {imageUrl ? (
        <img src={imageUrl} alt={name} className="w-full h-full object-cover" />
      ) : (
        <span className="text-3xl font-black text-[#1E3A5F]">{initials}</span>
      )}
    </div>
    <h3 className="text-xl font-bold text-[#1E3A5F] mb-1">{name}</h3>
    <p className="text-slate-500 text-sm font-semibold">{role}</p>
  </div>
);

const AboutUsPage = () => {
  const teamMembers = [
    { name: "Vipul Patil",     role: "Co-Founder & CEO",       imageUrl: "/vipul.png",   initials: "VP" },
    { name: "Athrava Rane",    role: "Co-Founder & CTO",       imageUrl: "/athrv.png",   initials: "AR" },
    { name: "Sahil Patil",     role: "Lead Blockchain Dev",    imageUrl: "/Sahil.png",   initials: "SP" },
    { name: "Srujan Boolewar", role: "Head of Marketing",      imageUrl: "",             initials: "SB" },
  ];

  const values = [
    { icon: <Shield className="w-6 h-6" />, title: "Security First", desc: "Every transaction is protected by cryptographic security and blockchain immutability." },
    { icon: <Users className="w-6 h-6" />, title: "Public Trust",    desc: "Government-verified, citizen-friendly — designed for everyone, not just tech experts." },
    { icon: <Award className="w-6 h-6" />,  title: "Zero Fraud",     desc: "Immutable records on blockchain make property fraud mathematically impossible." },
  ];

  return (
    <div className="min-h-screen font-sans" style={{ backgroundColor: '#F8FAFC' }}>

      {/* ── Page Hero ── */}
      <section className="bg-white border-b border-slate-200 py-16 px-6 relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.025]"
          style={{ backgroundImage: 'radial-gradient(#1E3A5F 1px, transparent 1px)', backgroundSize: '28px 28px' }}
        />
        <div className="container mx-auto max-w-5xl text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-blue-50 border border-blue-200 rounded-full text-[#1E3A5F] text-xs font-bold uppercase tracking-wider mb-5">
            <div className="w-1.5 h-1.5 bg-[#1E3A5F] rounded-full" />
            About The Initiative
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-[#1E3A5F] mb-4 leading-tight tracking-tight">
            A New Era of Land Ownership
          </h1>
          <div className="h-1 w-20 bg-gradient-to-r from-[#1E3A5F] to-[#1D4ED8] rounded-full mx-auto mb-6" />
          <p className="text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed">
            We are a team of innovators dedicated to building a transparent, secure, and efficient
            land registration ecosystem on the blockchain — trusted by citizens and government alike.
          </p>
        </div>
      </section>

      {/* ── Mission Section ── */}
      <section className="py-20 px-6 bg-slate-50 border-b border-slate-200">
        <div className="container mx-auto max-w-6xl">
          <div className="grid lg:grid-cols-2 gap-14 items-center">
            {/* Text */}
            <div className="space-y-7">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 border border-blue-200 rounded-full text-[#1E3A5F] text-xs font-bold uppercase tracking-wider">
                Our Mission
              </div>
              <h2 className="text-3xl md:text-4xl font-extrabold text-[#1E3A5F] leading-tight">
                Trust & Transparency Through Technology
              </h2>
              <p className="text-base text-slate-500 leading-relaxed">
                Our mission is to eliminate fraud and bureaucracy in property transactions by leveraging
                decentralized technology. Every land record should be immutable, publicly verifiable, and accessible.
              </p>
              <p className="text-base text-slate-500 leading-relaxed">
                We provide a modern, reliable system that ensures trust and fairness in every transaction,
                empowering both individuals and governments.
              </p>
              <div className="flex items-center gap-3 text-[#1E3A5F] font-semibold">
                <div className="w-9 h-9 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-center">
                  <CheckCircle className="w-5 h-5" />
                </div>
                100% Immutable Records on Blockchain
              </div>
            </div>

            {/* Image */}
            <div className="relative">
              <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-lg">
                <img
                  src="/modern-building.png"
                  alt="Modern Land Registry Infrastructure"
                  className="w-full h-80 object-cover"
                />
              </div>
              {/* Floating stat badges */}
              <div className="absolute -bottom-5 -left-5 bg-white border border-slate-200 rounded-xl shadow-md px-5 py-3">
                <div className="text-2xl font-black text-[#1E3A5F]">10K+</div>
                <div className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Properties Registered</div>
              </div>
              <div className="absolute -top-5 -right-5 bg-white border border-slate-200 rounded-xl shadow-md px-5 py-3">
                <div className="text-2xl font-black text-green-600">0%</div>
                <div className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Fraud Rate</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Values ── */}
      <section className="py-20 px-6 bg-white border-b border-slate-200">
        <div className="container mx-auto max-w-5xl text-center">
          <h2 className="text-3xl font-extrabold text-[#1E3A5F] mb-3">Our Core Values</h2>
          <div className="section-divider mb-12" />
          <div className="grid md:grid-cols-3 gap-6">
            {values.map((v) => (
              <div key={v.title} className="p-7 bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 group text-left">
                <div className="w-12 h-12 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-center text-[#1E3A5F] mb-5 group-hover:bg-[#1E3A5F] group-hover:text-white transition-all duration-300">
                  {v.icon}
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-2">{v.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Team ── */}
      <section className="py-20 px-6 bg-slate-50 border-b border-slate-200">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-[#1E3A5F] mb-3">Meet The Team</h2>
            <div className="section-divider" />
            <p className="text-slate-500 max-w-xl mx-auto">
              The passionate individuals driving the future of decentralized land registration.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {teamMembers.map((member, index) => (
              <TeamMemberCard key={index} {...member} />
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-20 px-6 bg-[#1E3A5F] relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.04]"
          style={{ backgroundImage: 'radial-gradient(white 1px, transparent 1px)', backgroundSize: '28px 28px' }}
        />
        <div className="container mx-auto max-w-3xl text-center relative z-10">
          <h2 className="text-3xl md:text-4xl font-black text-white mb-4">
            Ready to Join the Future?
          </h2>
          <p className="text-blue-100 mb-8 leading-relaxed">
            Experience secure blockchain-powered land registration today. Connect your wallet and become part of our trusted platform.
          </p>
          <Link
            to="/login"
            className="inline-flex items-center px-10 py-4 bg-white text-[#1E3A5F] font-bold rounded-xl hover:bg-blue-50 transition-all duration-200 shadow-sm hover:shadow-md"
          >
            Get Started Today
          </Link>
        </div>
      </section>
    </div>
  );
};

export default AboutUsPage;