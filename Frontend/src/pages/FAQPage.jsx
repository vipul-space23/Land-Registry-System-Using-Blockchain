import React, { useState } from 'react';
import { ChevronDown, ChevronUp, FileText, ShieldCheck, Wallet, Globe, Database } from 'lucide-react';

const faqData = [
  {
    icon: <Database className="w-5 h-5 text-blue-400" />,
    question: "What is a blockchain-based land registry?",
    answer: "Our system utilizes blockchain technology to store land ownership records across a decentralized network. This ensures that records are permanent, highly secure, and transparent, as they cannot be altered or deleted without consensus from the entire network."
  },
  {
    icon: <ShieldCheck className="w-5 h-5 text-emerald-400" />,
    question: "How does this platform prevent real estate fraud?",
    answer: "Every land transaction and ownership transfer is recorded as an immutable cryptographically secure block on the chain. Once a record is minted as a Title NFT, it is virtually impossible to change, forge, or tamper with, eliminating common fraud like double-selling or fake deed creation."
  },
  {
    icon: <FileText className="w-5 h-5 text-purple-400" />,
    question: "Where are my physical documents stored?",
    answer: "Sensitive documents like your Mother Deed and Encumbrance Certificate are securely stored on a decentralized file system network called IPFS (InterPlanetary File System). Only the unique cryptographic hash (CID) of your document is stored on the actual blockchain, guaranteeing document integrity without bloating the network."
  },
  {
    icon: <ShieldCheck className="w-5 h-5 text-amber-400" />,
    question: "What is the role of the Land Department Registrar (LDR)?",
    answer: "The LDR or Land Inspector is an authorized government official who manually reviews your KYC, verifies the physical documents against local government records, and officially approves the property data before it gets permanently minted onto the blockchain."
  },
  {
    icon: <Wallet className="w-5 h-5 text-pink-400" />,
    question: "Why do I need a MetaMask wallet to register?",
    answer: "Your MetaMask wallet acts as your unique digital identity and signature on the blockchain. Without it, you cannot authorize transactions, prove ownership, or legally transfer properties. Your wallet address is tied directly to your KYC records."
  },
  {
    icon: <Globe className="w-5 h-5 text-teal-400" />,
    question: "Can I sell my property directly through the platform?",
    answer: "Yes! Once your property is verified and minted as an NFT, you can easily list it on our decentralized marketplace. Buyers can make offers via smart contracts, and ownership transfers instantly upon the Land Inspector's confirmation."
  }
];

const FAQPage = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-[#0a1128] to-slate-900 py-20 px-6 font-sans text-gray-200">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16 space-y-4">
          <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
            Frequently Asked Questions
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Everything you need to know about the future of decentralized land registration and secure property management.
          </p>
        </div>

        <div className="space-y-4">
          {faqData.map((item, index) => (
            <div 
              key={index} 
              className={`bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl overflow-hidden transform transition-all duration-500 hover:scale-[1.02] hover:-translate-y-1 hover:shadow-[0_0_30px_rgba(59,130,246,0.15)] group ${openIndex === index ? 'shadow-[0_0_20px_rgba(59,130,246,0.15)] bg-white/10 border-white/20' : 'hover:bg-white/10 hover:border-white/20'}`}
            >
              <button
                onClick={() => toggleFAQ(index)}
                className="w-full px-6 py-5 flex items-center justify-between focus:outline-none"
              >
                <div className="flex items-center space-x-4">
                  <div className="p-2 bg-white/5 rounded-lg shadow-inner">
                    {item.icon}
                  </div>
                  <h3 className="text-lg font-semibold text-gray-100 text-left">
                    {item.question}
                  </h3>
                </div>
                {openIndex === index ? (
                  <ChevronUp className="w-6 h-6 text-blue-400 flex-shrink-0" />
                ) : (
                  <ChevronDown className="w-6 h-6 text-slate-400 flex-shrink-0" />
                )}
              </button>
              
              <div 
                className={`transition-all duration-300 ease-in-out px-6 text-slate-300 overflow-hidden ${openIndex === index ? 'max-h-96 pb-6 opacity-100' : 'max-h-0 opacity-0'}`}
              >
                <div className="pl-14 border-l-2 border-white/10 mb-2">
                  <p className="text-base leading-relaxed">
                    {item.answer}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-16 text-center">
          <p className="text-slate-400">Still have questions?</p>
          <a href="/contact-us" className="inline-block mt-2 text-blue-400 hover:text-blue-300 font-medium transition-colors">
            Contact our support team &rarr;
          </a>
        </div>
      </div>
    </div>
  );
};

export default FAQPage;