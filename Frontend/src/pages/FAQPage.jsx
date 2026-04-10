import React, { useState } from 'react';
import { ChevronDown, ChevronUp, FileText, ShieldCheck, Wallet, Globe, Database } from 'lucide-react';
import { Link } from 'react-router-dom';

const faqData = [
  {
    icon: <Database className="w-5 h-5 text-[#1E3A5F]" />,
    question: "What is a blockchain-based land registry?",
    answer: "Our system utilizes blockchain technology to store land ownership records across a decentralized network. This ensures that records are permanent, highly secure, and transparent — they cannot be altered or deleted without consensus from the entire network."
  },
  {
    icon: <ShieldCheck className="w-5 h-5 text-[#16A34A]" />,
    question: "How does this platform prevent real estate fraud?",
    answer: "Every land transaction and ownership transfer is recorded as an immutable, cryptographically secure block on the chain. Once a record is minted as a Title NFT, it is virtually impossible to change, forge, or tamper with — eliminating common fraud like double-selling or fake deed creation."
  },
  {
    icon: <FileText className="w-5 h-5 text-[#7C3AED]" />,
    question: "Where are my physical documents stored?",
    answer: "Sensitive documents like your Mother Deed and Encumbrance Certificate are securely stored on a decentralized file system called IPFS (InterPlanetary File System). Only the cryptographic hash of your document is stored on the blockchain, guaranteeing document integrity without bloating the network."
  },
  {
    icon: <ShieldCheck className="w-5 h-5 text-[#EA580C]" />,
    question: "What is the role of the Land Department Registrar (LDR)?",
    answer: "The LDR or Land Inspector is an authorized government official who manually reviews your KYC, verifies physical documents against local government records, and officially approves the property data before it gets permanently minted onto the blockchain."
  },
  {
    icon: <Wallet className="w-5 h-5 text-[#0891B2]" />,
    question: "Why do I need a MetaMask wallet to register?",
    answer: "Your MetaMask wallet acts as your unique digital identity and signature on the blockchain. Without it, you cannot authorize transactions, prove ownership, or legally transfer properties. Your wallet address is tied directly to your KYC records."
  },
  {
    icon: <Globe className="w-5 h-5 text-[#0D9488]" />,
    question: "Can I sell my property directly through the platform?",
    answer: "Yes! Once your property is verified and minted as an NFT, you can easily list it on our decentralized marketplace. Buyers can make offers via smart contracts, and ownership transfers instantly upon the Land Inspector's confirmation."
  }
];

const FAQPage = () => {
  const [openIndex, setOpenIndex] = useState(null);
  const toggle = (i) => setOpenIndex(openIndex === i ? null : i);

  return (
    <div className="min-h-screen font-sans" style={{ backgroundColor: '#F8FAFC' }}>

      {/* Page Hero */}
      <section className="bg-white border-b border-slate-200 py-16 px-6 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none opacity-[0.025]"
          style={{ backgroundImage: 'radial-gradient(#1E3A5F 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
        <div className="container mx-auto max-w-4xl text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-blue-50 border border-blue-200 rounded-full text-[#1E3A5F] text-xs font-bold uppercase tracking-wider mb-5">
            <div className="w-1.5 h-1.5 bg-[#1E3A5F] rounded-full" /> Help Center
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-[#1E3A5F] mb-3 tracking-tight">
            Frequently Asked Questions
          </h1>
          <div className="h-1 w-20 bg-gradient-to-r from-[#1E3A5F] to-[#1D4ED8] rounded-full mx-auto mb-5" />
          <p className="text-slate-500 text-lg max-w-2xl mx-auto leading-relaxed">
            Everything you need to know about decentralized land registration and secure property management.
          </p>
        </div>
      </section>

      {/* FAQ List */}
      <section className="py-16 px-6">
        <div className="container mx-auto max-w-3xl">
          <div className="space-y-3">
            {faqData.map((item, index) => (
              <div
                key={index}
                className={`bg-white border rounded-2xl overflow-hidden shadow-sm transition-all duration-200 ${
                  openIndex === index ? 'border-[#1E3A5F]/30 shadow-md' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <button
                  onClick={() => toggle(index)}
                  className="w-full px-6 py-5 flex items-center justify-between focus:outline-none text-left group"
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-xl transition-colors duration-200 ${openIndex === index ? 'bg-blue-50' : 'bg-slate-50'}`}>
                      {item.icon}
                    </div>
                    <h3 className={`text-base font-bold transition-colors duration-200 ${openIndex === index ? 'text-[#1E3A5F]' : 'text-slate-700 group-hover:text-[#1E3A5F]'}`}>
                      {item.question}
                    </h3>
                  </div>
                  <div className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center ml-4 transition-colors duration-200 ${openIndex === index ? 'bg-[#1E3A5F] text-white' : 'bg-slate-100 text-slate-400'}`}>
                    {openIndex === index
                      ? <ChevronUp className="w-4 h-4" />
                      : <ChevronDown className="w-4 h-4" />}
                  </div>
                </button>

                <div className={`transition-all duration-300 ease-in-out overflow-hidden ${openIndex === index ? 'max-h-80 pb-6 opacity-100' : 'max-h-0 opacity-0'}`}>
                  <div className="px-6 pl-[3.75rem] border-t border-slate-100 pt-4 text-slate-600 text-sm leading-relaxed">
                    {item.answer}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Bottom CTA */}
          <div className="mt-14 bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-sm">
            <h3 className="text-lg font-bold text-[#1E3A5F] mb-2">Still have questions?</h3>
            <p className="text-slate-500 text-sm mb-5">Our support team is ready to help you every step of the way.</p>
            <Link
              to="/contact-us"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#1E3A5F] text-white font-bold rounded-xl hover:bg-[#2A5298] transition-all duration-200 shadow-sm text-sm"
            >
              Contact Our Support Team →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default FAQPage;