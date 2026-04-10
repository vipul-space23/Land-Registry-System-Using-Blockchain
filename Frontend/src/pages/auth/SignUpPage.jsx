import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserPlus } from 'lucide-react';
import { ethers } from "ethers";

export default function SignUpPage() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [aadhaarFile, setAadhaarFile] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    setAadhaarFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    if (!window.ethereum) {
      setMessage("❌ MetaMask not detected. Please install it.");
      setLoading(false);
      return;
    }

    try {
      await window.ethereum.request({
        method: "wallet_requestPermissions",
        params: [{ eth_accounts: {} }],
      });

      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send("eth_requestAccounts", []);
      const walletAddress = accounts[0];

      if (!walletAddress) {
        setMessage("❌ Wallet connection failed.");
        setLoading(false);
        return;
      }

      // Use FormData for file + text fields
      const formData = new FormData();
      formData.append("name", form.name);
      formData.append("email", form.email);
      formData.append("phone", form.phone);
      formData.append("password", form.password);
      formData.append("walletAddress", walletAddress);
      if (aadhaarFile) formData.append("aadhaar", aadhaarFile);

      const response = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        body: formData, // no Content-Type header — browser sets it automatically
      });

      const data = await response.json();

      if (response.ok) {
        setMessage("✅ " + data.message);
        setTimeout(() => navigate("/login"), 2000);
      } else {
        setMessage("❌ " + data.message);
      }

    } catch (err) {
      console.error("Registration error:", err);
      if (err.message && err.message.includes("fetch")) {
        setMessage("❌ Network error: Could not connect to the backend server.");
      } else {
        setMessage("❌ Wallet connection cancelled or failed: " + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex flex-col justify-center items-center p-4 overflow-hidden py-12" style={{ backgroundColor: '#F8FAFC' }}>
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-blue-50 blur-3xl"></div>
      <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-blue-50 blur-3xl"></div>

      {/* Government branding */}
      <div className="flex items-center gap-2.5 mb-8 relative z-10">
        <div className="w-9 h-9 bg-[#1E3A5F] rounded-lg flex items-center justify-center shadow-sm">
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
        </div>
        <div>
          <div className="text-[#1E3A5F] font-black text-base tracking-tight leading-none">Land Registry</div>
          <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-widest">Government Portal</div>
        </div>
      </div>

      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm p-8 sm:p-10 relative z-10 flex flex-col items-center">
        <div className="w-14 h-14 bg-blue-50 border border-blue-200 rounded-2xl flex items-center justify-center mb-5 shadow-sm">
          <UserPlus className="w-7 h-7 text-[#1E3A5F]" />
        </div>
        
        <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight mb-2">
          Create an Account
        </h2>
        <p className="text-gray-500 text-sm mb-8 font-medium">Join the Land Registry Platform</p>


        <form onSubmit={handleSubmit} className="w-full space-y-4" encType="multipart/form-data">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name</label>
            <input name="name" type="text" required value={form.name} onChange={handleChange} className="block w-full px-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium" placeholder="Enter your name" />
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email</label>
            <input name="email" type="email" required value={form.email} onChange={handleChange} className="block w-full px-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium" placeholder="Enter your email" />
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone</label>
            <input name="phone" type="tel" required value={form.phone} onChange={handleChange} className="block w-full px-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium" placeholder="+1 234 567 890" />
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
            <input name="password" type="password" required value={form.password} onChange={handleChange} className="block w-full px-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium" placeholder="••••••••" />
          </div>

          <div className="pt-2">
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Upload Aadhaar Card (PDF/JPG/PNG)</label>
            <input type="file" name="aadhaar" accept=".pdf,.jpg,.jpeg,.png" required onChange={handleFileChange} className="block w-full px-4 py-2 border border-gray-200 rounded-xl text-gray-600 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
          </div>

          <div className="pt-4">
            <button
              type="submit"
              disabled={loading}
            className="w-full py-3.5 bg-[#1E3A5F] border border-transparent text-white hover:bg-[#2A5298] font-bold rounded-xl transition-all shadow-sm flex items-center justify-center disabled:opacity-60 disabled:cursor-not-allowed group"
            >
              <span className="flex items-center text-sm sm:text-base">
                <img src="https://upload.wikimedia.org/wikipedia/commons/3/36/MetaMask_Fox.svg" alt="MetaMask" className="w-5 h-5 mr-3 group-hover:scale-110 transition-transform bg-white rounded-full" />
                {loading ? "Connecting..." : "Register with MetaMask"}
              </span>
            </button>
          </div>
        </form>

        {message && (
          <div className={`w-full mt-6 p-4 rounded-xl text-center text-sm font-semibold border ${
            message.toLowerCase().includes('success') || message.startsWith('✅') 
              ? 'bg-green-50 border-green-200 text-green-700' 
              : 'bg-red-50 border-red-200 text-red-700'
          }`}>
            {message.replace(/^[✅❌]\s*/, '')}
          </div>
        )}

        <div className="w-full mt-8 pt-6 border-t border-gray-100 text-center">
          <p className="text-sm text-gray-500 font-medium">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-blue-600 hover:text-blue-700 transition-colors">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
