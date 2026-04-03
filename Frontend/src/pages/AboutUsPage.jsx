import React from 'react';
import { Link } from 'react-router-dom';

const TeamMemberCard = ({ name, role, imageUrl }) => (
  <div className="group relative flex flex-col items-center text-center p-8 bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl shadow-xl hover:-translate-y-2 transition-all duration-300">
    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"></div>
    <img src={imageUrl} alt={name} className="w-32 h-32 rounded-full mb-6 object-cover border-4 border-blue-500/30 group-hover:border-blue-500 transition-colors duration-300 shadow-lg relative z-10 bg-gray-800" />
    <h3 className="text-2xl font-bold text-gray-100 relative z-10 mb-1">{name}</h3>
    <p className="text-blue-400 font-medium relative z-10">{role}</p>
  </div>
);

const AboutUsPage = () => {
  const teamMembers = [
    { name: "Vipul Patil", role: "Co-Founder & CEO", imageUrl: "/vipul.png" },
    { name: "Athrava Rane", role: "Co-Founder & CTO", imageUrl: "/athrv.png" },
    { name: "Sahil Patil", role: "Lead Blockchain Dev", imageUrl: "/Sahil.png" },
    { name: "Srujan Boolewar", role: "Head of Marketing", imageUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80" },
  ];

  return (
    <div className="min-h-screen bg-[#0a0f1c] text-gray-200">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-24 pb-32">
        <div className="absolute top-0 inset-x-0 h-full bg-gradient-to-b from-blue-900/20 to-transparent pointer-events-none"></div>
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-blue-600/20 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute top-1/2 right-0 w-96 h-96 bg-purple-600/10 rounded-full blur-[100px] pointer-events-none"></div>
        
        <div className="container mx-auto px-6 max-w-7xl relative z-10 text-center">
          <h1 className="text-5xl md:text-7xl font-extrabold mb-8 tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
            A New Era of Land Ownership
          </h1>
          <p className="text-xl md:text-2xl text-gray-400 max-w-3xl mx-auto leading-relaxed">
            We are a team of innovators dedicated to building a transparent, secure, and efficient
            land registration ecosystem on the blockchain.
          </p>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-20 relative">
        <div className="container mx-auto px-6 max-w-7xl">
          <div className="flex flex-col lg:flex-row gap-16 items-center">
            <div className="w-full lg:w-1/2 space-y-8">
              <div className="inline-block px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 font-semibold text-sm tracking-wide uppercase">
                Our Mission
              </div>
              <h2 className="text-4xl md:text-5xl font-bold text-white leading-tight">
                Trust & Transparency Through Technology
              </h2>
              <p className="text-lg text-gray-400 leading-relaxed">
                Our mission is to eliminate fraud and bureaucracy in property transactions by leveraging the power of
                decentralized technology. We believe that every land record should be immutable,
                publicly verifiable, and accessible to everyone.
              </p>
              <p className="text-lg text-gray-400 leading-relaxed">
                We provide a modern, reliable system that ensures trust and fairness in every transaction,
                empowering both individuals and governments.
              </p>
              <div className="pt-4">
                <div className="flex items-center gap-4 text-gray-300">
                  <div className="flex items-center justify-center w-12 h-12 rounded-full bg-blue-500/20 text-blue-400">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                  </div>
                  <span className="font-medium text-lg">100% Immutable Records</span>
                </div>
              </div>
            </div>
            <div className="w-full lg:w-1/2 relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-blue-500 to-purple-500 rounded-2xl transform rotate-3 scale-105 opacity-20 blur-lg"></div>
              <img 
                src="https://images.unsplash.com/photo-1451187580459-43490279c0fa?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" 
                alt="Global network illustration" 
                className="relative w-full h-[500px] object-cover rounded-2xl shadow-2xl border border-white/10"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Our Team Section */}
      <section className="py-24 bg-black/40 relative">
        <div className="container mx-auto px-6 max-w-7xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">Meet The Innovators</h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              The passionate individuals driving the future of decentralized land registration.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {teamMembers.map((member, index) => (
              <TeamMemberCard key={index} {...member} />
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-blue-900/20"></div>
        <div className="container mx-auto px-6 max-w-5xl relative z-10 text-center">
          <div className="bg-gradient-to-br from-blue-600 to-purple-700 rounded-3xl p-12 md:p-16 shadow-2xl border border-white/20">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">Ready to Join the Future?</h2>
            <p className="text-xl text-blue-100 max-w-2xl mx-auto mb-10 leading-relaxed">
              Experience the future of land ownership today. Connect your wallet and become part of our secure platform.
            </p>
            <Link 
              to="/" 
              className="inline-block px-10 py-5 bg-white text-blue-900 font-bold text-lg rounded-full shadow-[0_0_40px_rgba(255,255,255,0.3)] hover:shadow-[0_0_60px_rgba(255,255,255,0.5)] hover:scale-105 transition-all duration-300"
            >
              Connect Wallet Now
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutUsPage;