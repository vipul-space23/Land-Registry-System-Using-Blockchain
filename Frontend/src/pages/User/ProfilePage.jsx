import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  User, Mail, Phone, Wallet, CheckCircle, Save, Shield, Edit2, X, Building2
} from "lucide-react";

// ── Shared UI primitives ─────────────────────────────────────────────────────
const InfoField = ({ icon: Icon, label, value, mono }) => (
  <div className="bg-slate-50 border border-slate-100 p-5 rounded-2xl hover:bg-blue-50 hover:border-blue-100 transition-all duration-300">
    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 flex items-center">
      <Icon className="w-3.5 h-3.5 mr-1.5" /> {label}
    </p>
    <p className={`font-bold text-slate-800 ${mono ? 'font-mono text-sm tracking-tight break-all' : 'text-lg'}`}>
      {value || "—"}
    </p>
  </div>
);

const ProfilePage = () => {
  const { user: authUser, updateUser, token } = useAuth();
  const [isEditMode, setIsEditMode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errors, setErrors] = useState({});
  const [editData, setEditData] = useState({
    name: authUser?.name || "",
    email: authUser?.email || "",
    phone: authUser?.phone || "",
  });

  const validateForm = () => {
    const newErrors = {};
    if (!editData.name.trim()) newErrors.name = "Name is required";
    if (!editData.email.trim()) newErrors.email = "Email is required";
    if (editData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editData.email)) {
      newErrors.email = "Invalid email format";
    }
    if (editData.phone && !/^[0-9]{10}$/.test(editData.phone.replace(/\D/g, ""))) {
      newErrors.phone = "Phone must be 10 digits (if provided)";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSave = async () => {
    if (!validateForm()) return;
    if (!token) {
      setErrors({ form: "Authentication error. Please log in again." });
      return;
    }
    setIsSaving(true);
    setSaveSuccess(false);
    setErrors({});
    try {
      const response = await fetch("http://localhost:5000/api/auth/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editData),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to update profile");
      
      if (updateUser) updateUser({ ...authUser, ...data });
      setSaveSuccess(true);
      setTimeout(() => {
        setSaveSuccess(false);
        setIsEditMode(false);
      }, 2000);
    } catch (error) {
      setErrors({ form: error.message || "Failed to update profile." });
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setEditData({
      name: authUser?.name || "",
      email: authUser?.email || "",
      phone: authUser?.phone || "",
    });
    setErrors({});
    setIsEditMode(false);
  };

  if (!authUser) return <div className="text-center py-12 text-slate-500">Please log in to view your profile.</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Page Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-center flex-shrink-0">
            <Building2 className="w-5 h-5 text-[#1E3A5F]" />
          </div>
          <div>
            <h1 className="text-xl font-black text-[#1E3A5F] tracking-tight">Account Settings</h1>
            <p className="text-slate-500 text-sm mt-0.5">Manage your personal information and preferences.</p>
          </div>
        </div>
        {!isEditMode && (
          <button
            onClick={() => setIsEditMode(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1E3A5F] text-white text-sm font-bold rounded-xl hover:bg-[#1D4ED8] transition-all shadow-md shadow-blue-500/10"
          >
            <Edit2 className="w-4 h-4" /> Edit Profile
          </button>
        )}
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 p-8 lg:p-10 shadow-sm relative overflow-hidden">
        {/* Decorative background */}
        <div 
          className="absolute inset-0 pointer-events-none opacity-[0.02]"
          style={{ backgroundImage: 'radial-gradient(#1E3A5F 1px, transparent 1px)', backgroundSize: '24px 24px' }}
        />

        <div className="relative z-10">
          {/* KYC Status Banner */}
          <div className="flex items-center justify-between mb-8 pb-8 border-b border-slate-100">
            <div>
              <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-1">Identity Status</h2>
              <div className="flex items-center gap-2">
                {authUser.kycStatus === "verified" ? (
                  <div className="inline-flex items-center bg-green-50 text-green-700 px-3 py-1.5 rounded-full text-xs font-bold border border-green-200">
                    <Shield className="w-3.5 h-3.5 mr-1.5" /> Identity Verified
                  </div>
                ) : (
                  <div className="inline-flex items-center bg-yellow-50 text-yellow-700 px-3 py-1.5 rounded-full text-xs font-bold border border-yellow-200">
                    <Shield className="w-3.5 h-3.5 mr-1.5" /> Verification Pending
                  </div>
                )}
              </div>
            </div>
          </div>

          {saveSuccess && (
            <div className="mb-8 p-4 bg-green-50 border border-green-200 rounded-2xl flex items-center text-green-800 text-sm font-bold animate-in fade-in slide-in-from-top-2">
              <CheckCircle className="w-5 h-5 mr-3 text-green-600" />
              Your profile has been successfully updated.
            </div>
          )}

          {errors.form && (
            <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-2xl text-red-800 text-sm font-bold animate-in fade-in">
              {errors.form}
            </div>
          )}

          {!isEditMode ? (
            /* ── READ ONLY VIEW ── */
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <InfoField icon={User} label="Full Name" value={authUser.name} />
                <InfoField icon={Phone} label="Phone Number" value={authUser.phone} />
              </div>
              <InfoField icon={Mail} label="Email Address" value={authUser.email} />
              <InfoField icon={Wallet} label="Connected Blockchain Wallet" value={authUser.walletAddress} mono />
            </div>
          ) : (
            /* ── EDIT MODE VIEW ── */
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="flex items-center text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                    <User className="w-3.5 h-3.5 mr-1.5" /> Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={editData.name}
                    onChange={handleEditChange}
                    className={`w-full px-5 py-3.5 bg-slate-50 border rounded-2xl font-bold text-slate-800 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all ${errors.name ? "border-red-300" : "border-slate-200"}`}
                  />
                  {errors.name && <p className="text-red-500 text-[10px] sm:text-xs mt-2 font-bold uppercase tracking-tight ml-1">{errors.name}</p>}
                </div>

                <div>
                  <label className="flex items-center text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                    <Phone className="w-3.5 h-3.5 mr-1.5" /> Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={editData.phone}
                    onChange={handleEditChange}
                    maxLength="10"
                    placeholder="10-digit number"
                    className={`w-full px-5 py-3.5 bg-slate-50 border rounded-2xl font-bold text-slate-800 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all ${errors.phone ? "border-red-300" : "border-slate-200"}`}
                  />
                  {errors.phone && <p className="text-red-500 text-[10px] sm:text-xs mt-2 font-bold uppercase tracking-tight ml-1">{errors.phone}</p>}
                </div>
              </div>

              <div>
                <label className="flex items-center text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                  <Mail className="w-3.5 h-3.5 mr-1.5" /> Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  value={editData.email}
                  onChange={handleEditChange}
                  className={`w-full px-5 py-3.5 bg-slate-50 border rounded-2xl font-bold text-slate-800 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all ${errors.email ? "border-red-300" : "border-slate-200"}`}
                />
                {errors.email && <p className="text-red-500 text-[10px] sm:text-xs mt-2 font-bold uppercase tracking-tight ml-1">{errors.email}</p>}
              </div>

              <div>
                <label className="flex items-center text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 italic">
                  <Wallet className="w-3.5 h-3.5 mr-1.5" /> Wallet Address (Verification Required to Change)
                </label>
                <input
                  type="text"
                  readOnly
                  value={authUser.walletAddress || "No wallet connected"}
                  className="w-full px-5 py-3.5 bg-slate-100 border border-slate-200 rounded-2xl text-slate-400 font-mono text-sm cursor-not-allowed shadow-inner"
                />
              </div>

              <div className="pt-8 flex flex-col sm:flex-row justify-end gap-3">
                <button
                  onClick={handleCancel}
                  disabled={isSaving}
                  className="w-full sm:w-auto flex items-center justify-center px-6 py-3.5 bg-slate-50 border border-slate-200 text-slate-600 rounded-xl font-bold hover:bg-slate-100 transition-all disabled:opacity-50"
                >
                  <X className="w-4 h-4 mr-2" /> Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="w-full sm:w-auto flex items-center justify-center px-10 py-3.5 bg-[#1E3A5F] text-white rounded-xl font-black hover:bg-[#1D4ED8] transition-all disabled:opacity-50 shadow-md shadow-blue-500/20"
                >
                  {isSaving ? (
                    <span className="flex items-center"><Loader2 className="animate-spin mr-2 h-4 w-4" /> Processing...</span>
                  ) : (
                    <><Save className="w-4 h-4 mr-2" /> Save Profile</>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;