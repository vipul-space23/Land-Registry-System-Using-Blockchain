import React, { useState } from 'react';
import { MapPin, Mail, Phone, Send, Clock, ShieldCheck, Loader2 } from 'lucide-react';

const ContactUsPage = () => {
  const [formData, setFormData] = useState({ name: '', lastName: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState({ loading: false, message: '', type: '' });

  const handleChange = (e) => setFormData({ ...formData, [e.target.id]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      setStatus({ loading: false, message: 'Please fill out all required fields.', type: 'error' });
      return;
    }
    try {
      setStatus({ loading: true, message: '', type: '' });
      const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const response = await fetch(`${backendUrl}/auth/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to send message');
      setStatus({ loading: false, message: 'Your message has been sent to the Land Department Registrar! They will reach out to you soon.', type: 'success' });
      setFormData({ name: '', lastName: '', email: '', subject: '', message: '' });
    } catch (error) {
      setStatus({ loading: false, message: error.message, type: 'error' });
    }
  };

  const contactInfo = [
    {
      icon: <MapPin className="w-5 h-5" />,
      color: "#1E3A5F",
      label: "Address",
      lines: ["Land Records Department", "Central Blockchain Authority", "404 Sector 12, Innovation Tech Park"],
    },
    {
      icon: <Mail className="w-5 h-5" />,
      color: "#1D4ED8",
      label: "Email Us",
      lines: ["support@landregistry.gov", "disputes@landregistry.gov"],
    },
    {
      icon: <Phone className="w-5 h-5" />,
      color: "#16A34A",
      label: "Helpline",
      lines: ["1-800-BLOCK-LND (Toll-Free)", "+1 (555) 123-4567"],
    },
    {
      icon: <Clock className="w-5 h-5" />,
      color: "#EA580C",
      label: "Operating Hours",
      lines: ["Mon–Fri: 9:00 AM – 6:00 PM (EST)", "Closed on standard banking holidays"],
    },
  ];

  const inputClass = "w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/30 focus:border-[#1E3A5F] transition-all text-sm";

  return (
    <div className="min-h-screen font-sans" style={{ backgroundColor: '#F8FAFC' }}>

      {/* Page Hero */}
      <section className="bg-white border-b border-slate-200 py-16 px-6 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none opacity-[0.025]"
          style={{ backgroundImage: 'radial-gradient(#1E3A5F 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
        <div className="container mx-auto max-w-4xl text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-blue-50 border border-blue-200 rounded-full text-[#1E3A5F] text-xs font-bold uppercase tracking-wider mb-5">
            <ShieldCheck className="w-3.5 h-3.5" /> Official Contact
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-[#1E3A5F] mb-3 tracking-tight">Get in Touch</h1>
          <div className="h-1 w-20 bg-gradient-to-r from-[#1E3A5F] to-[#1D4ED8] rounded-full mx-auto mb-5" />
          <p className="text-slate-500 text-lg max-w-2xl mx-auto leading-relaxed">
            Whether you have questions about verification, smart contracts, or your account —
            our dedicated government team is ready to help.
          </p>
        </div>
      </section>

      <section className="py-16 px-6">
        <div className="container mx-auto max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">

            {/* Contact Details */}
            <div className="space-y-5">
              <h2 className="text-xl font-bold text-[#1E3A5F] mb-6 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5" /> Official Headquarters
              </h2>
              {contactInfo.map((info) => (
                <div key={info.label} className="flex items-start gap-4 p-5 bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 group">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-200 group-hover:scale-110"
                    style={{ backgroundColor: info.color + '10', color: info.color }}
                  >
                    {info.icon}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-700 mb-1">{info.label}</h4>
                    {info.lines.map((line, i) => (
                      <p key={i} className="text-sm text-slate-500">{line}</p>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Contact Form */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
              <h2 className="text-xl font-bold text-[#1E3A5F] mb-6">Send a Message</h2>

              {status.message && (
                <div className={`p-4 mb-5 rounded-xl border text-sm font-medium ${
                  status.type === 'success'
                    ? 'bg-green-50 border-green-200 text-green-700'
                    : 'bg-red-50 border-red-200 text-red-700'
                }`}>
                  {status.message}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="name" className="block text-sm font-semibold text-slate-700 mb-1.5">First Name <span className="text-red-500">*</span></label>
                    <input type="text" id="name" value={formData.name} onChange={handleChange} placeholder="First name" className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="lastName" className="block text-sm font-semibold text-slate-700 mb-1.5">Last Name</label>
                    <input type="text" id="lastName" value={formData.lastName} onChange={handleChange} placeholder="Last name" className={inputClass} />
                  </div>
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-1.5">Email Address <span className="text-red-500">*</span></label>
                  <input type="email" id="email" value={formData.email} onChange={handleChange} placeholder="your@email.com" className={inputClass} />
                </div>

                <div>
                  <label htmlFor="subject" className="block text-sm font-semibold text-slate-700 mb-1.5">Subject</label>
                  <input type="text" id="subject" value={formData.subject} onChange={handleChange} placeholder="Regarding your inquiry" className={inputClass} />
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-semibold text-slate-700 mb-1.5">Message <span className="text-red-500">*</span></label>
                  <textarea id="message" rows="5" value={formData.message} onChange={handleChange} placeholder="Type your message here..." className={`${inputClass} resize-none`} />
                </div>

                <button
                  type="submit"
                  disabled={status.loading}
                  className="w-full bg-[#1E3A5F] hover:bg-[#2A5298] text-white font-bold py-3.5 px-6 rounded-xl transition-all duration-200 shadow-sm hover:shadow-md flex justify-center items-center gap-2 disabled:opacity-60"
                >
                  {status.loading ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Sending...</>
                  ) : (
                    <><Send className="w-4 h-4" /> Send Message</>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ContactUsPage;