import React from 'react';
import { Shield, Lock, FileCheck, Eye } from 'lucide-react';

const PlaceholderPage = ({ title, subtitle, icon: Icon, features }) => {
  return (
    <div className="min-h-screen font-sans" style={{ backgroundColor: '#F8FAFC' }}>

      {/* Page Hero */}
      <section className="bg-white border-b border-slate-200 py-16 px-6 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none opacity-[0.025]"
          style={{ backgroundImage: 'radial-gradient(#1E3A5F 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
        <div className="container mx-auto max-w-3xl text-center relative z-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-50 border border-blue-200 rounded-2xl mb-6 mx-auto">
            <Icon className="w-8 h-8 text-[#1E3A5F]" />
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-[#1E3A5F] mb-3 tracking-tight">
            {title}
          </h1>
          <div className="h-1 w-20 bg-gradient-to-r from-[#1E3A5F] to-[#1D4ED8] rounded-full mx-auto mb-5" />
          <p className="text-slate-500 text-lg max-w-xl mx-auto leading-relaxed">
            {subtitle}
          </p>
        </div>
      </section>

      <section className="py-16 px-6">
        <div className="container mx-auto max-w-4xl">
          <div className="grid md:grid-cols-2 gap-6 mb-10">
            {features.map((feature, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200 p-7 rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 group"
              >
                <h3 className="text-lg font-bold text-[#1E3A5F] mb-3 group-hover:text-[#2A5298] transition-colors">{feature.name}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-7 text-center">
            <p className="text-[#1E3A5F] font-medium text-sm italic">
              "This section is currently under development — we're working hard to bring you the best blockchain experience."
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export const SecurityPage = () => (
  <PlaceholderPage
    title="Security Features"
    subtitle="Our platform employs multi-layered security protocols to protect your assets and data."
    icon={Shield}
    features={[
      { name: "Smart Contract Audits",    desc: "Every line of code is audited by leading security firms." },
      { name: "Multi-Sig Wallets",        desc: "Funds are protected by multi-signature authorization." },
      { name: "End-to-End Encryption",   desc: "Your personal data is encrypted before it ever leaves your device." },
      { name: "Immutable Ledger",         desc: "Proprietary blockchain ensures records can never be altered or deleted." },
    ]}
  />
);

export const APIDocsPage = () => (
  <PlaceholderPage
    title="API Documentation"
    subtitle="Integrate LandChain directly into your existing real estate workflows."
    icon={FileCheck}
    features={[
      { name: "RESTful Endpoints", desc: "Standard JSON APIs for easy integration." },
      { name: "Webhooks",          desc: "Get real-time updates when property titles transfer." },
      { name: "SDKs",              desc: "Official libraries for Node.js, Python, and Go." },
      { name: "Sandbox",           desc: "Test your integration in a safe, cost-free environment." },
    ]}
  />
);

export const PrivacyPage = () => (
  <PlaceholderPage
    title="Privacy Policy"
    subtitle="We value your privacy and are committed to protecting your personal data."
    icon={Eye}
    features={[
      { name: "Data Sovereignty",        desc: "You own your data. We never sell your information to third parties." },
      { name: "GDPR Compliant",          desc: "Fully compliant with international data protection standards." },
      { name: "Zero-Knowledge Proofs",   desc: "Verifying your identity without revealing unnecessary personal details." },
      { name: "Transparency",            desc: "Clear logs of who accessed what data and when." },
    ]}
  />
);

export const TermsPage = () => (
  <PlaceholderPage
    title="Terms of Service"
    subtitle="Legal framework for using the LandChain platform."
    icon={Lock}
    features={[
      { name: "User Conduct",        desc: "Clear guidelines on acceptable use of the platform." },
      { name: "Liability",           desc: "Defined responsibility for transactions and data accuracy." },
      { name: "Dispute Resolution",  desc: "Automated and manual systems for settling property disputes." },
      { name: "Updates",             desc: "How we notify you of changes to our service terms." },
    ]}
  />
);
