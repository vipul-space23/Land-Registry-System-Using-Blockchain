import React from 'react';
import { Shield, Lock, FileCheck, Eye } from 'lucide-react';

const PlaceholderPage = ({ title, subtitle, icon: Icon, features }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-[#0a1128] to-slate-900 py-24 px-6 text-gray-200">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center p-4 bg-blue-500/10 rounded-2xl mb-6 border border-blue-500/20">
            <Icon className="w-12 h-12 text-blue-400" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4 text-white uppercase tracking-tight">
            {title}
          </h1>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto">
            {subtitle}
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {features.map((feature, idx) => (
            <div 
              key={idx} 
              className="bg-white/5 border border-white/10 backdrop-blur-md p-8 rounded-2xl transform transition-all duration-500 hover:scale-105 hover:shadow-[0_0_30px_rgba(59,130,246,0.2)] hover:-translate-y-2 hover:bg-white/10 group cursor-default"
            >
              <h3 className="text-xl font-bold text-white mb-3 group-hover:text-blue-400 transition-colors duration-300">{feature.name}</h3>
              <p className="text-slate-400 leading-relaxed group-hover:text-gray-300 transition-colors duration-300">{feature.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 p-8 bg-blue-600/10 border border-blue-500/20 rounded-2xl text-center">
          <p className="text-blue-300 font-medium italic">
            "This section is currently under development to bring you the best blockchain experience."
          </p>
        </div>
      </div>
    </div>
  );
};

export const SecurityPage = () => (
  <PlaceholderPage 
    title="Security Features" 
    subtitle="Our platform employs multi-layered security protocols to protect your assets and data."
    icon={Shield}
    features={[
      { name: "Smart Contract Audits", desc: "Every line of code is audited by leading security firms." },
      { name: "Multi-Sig Wallets", desc: "Funds are protected by multi-signature authorization." },
      { name: "End-to-End Encryption", desc: "Your personal data is encrypted before it ever leaves your device." },
      { name: "Immutable Ledger", desc: "Proprietary blockchain ensures records can never be altered or deleted." }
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
      { name: "Webhooks", desc: "Get real-time updates when property titles transfer." },
      { name: "SDKs", desc: "Official libraries for Node.js, Python, and Go." },
      { name: "Sanitized Sandbox", desc: "Test your integration in a safe, cost-free environment." }
    ]}
  />
);

export const PrivacyPage = () => (
  <PlaceholderPage 
    title="Privacy Policy" 
    subtitle="We value your privacy and are committed to protecting your personal data."
    icon={Eye}
    features={[
      { name: "Data Sovereignty", desc: "You own your data. We never sell your information to third parties." },
      { name: "GDPR Compliant", desc: "Fully compliant with international data protection standards." },
      { name: "Zero-Knowledge Proofs", desc: "Verifying your identity without revealing unnecessary personal details." },
      { name: "Transparency", desc: "Clear logs of who accessed what data and when." }
    ]}
  />
);

export const TermsPage = () => (
  <PlaceholderPage 
    title="Terms of Service" 
    subtitle="Legal framework for using the LandChain platform."
    icon={Lock}
    features={[
      { name: "User Conduct", desc: "Clear guidelines on acceptable use of the platform." },
      { name: "Liability", desc: "Defined responsibility for transactions and data accuracy." },
      { name: "Dispute Resolution", desc: "Automated and manual systems for settling property disputes." },
      { name: "Updates", desc: "How we notify you of changes to our service terms." }
    ]}
  />
);
