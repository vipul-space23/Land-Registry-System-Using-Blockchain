import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  User, Mail, Phone, Wallet, CheckCircle, Save, Shield, Edit2, X
} from "lucide-react";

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

  if (!authUser) return <div className="text-center py-12 text-gray-500">Please log in to view your profile.</div>;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 sm:p-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-gray-100 pb-6 mb-8 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Account Settings</h1>
            <p className="text-gray-500 text-sm mt-1">Manage your personal information and preferences.</p>
          </div>
          <div className="flex items-center gap-3">
            {!isEditMode && (
              <button
                onClick={() => setIsEditMode(true)}
                className="inline-flex items-center text-blue-600 bg-blue-50 px-4 py-2 rounded-full text-sm font-bold hover:bg-blue-100 transition-colors w-fit"
              >
                <Edit2 className="w-4 h-4 mr-2" /> Edit Profile
              </button>
            )}
            {authUser.kycStatus === "verified" ? (
              <div className="inline-flex items-center bg-green-50 text-green-700 px-4 py-2 rounded-full text-sm font-bold border border-green-200 w-fit">
                <Shield className="w-4 h-4 mr-2" /> KYC Verified
              </div>
            ) : (
              <div className="inline-flex items-center bg-yellow-50 text-yellow-700 px-4 py-2 rounded-full text-sm font-bold border border-yellow-200 w-fit">
                <Shield className="w-4 h-4 mr-2" /> KYC Pending
              </div>
            )}
          </div>
        </div>

        {saveSuccess && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center text-green-800 text-sm font-medium animate-in fade-in slide-in-from-top-2">
            <CheckCircle className="w-5 h-5 mr-3 text-green-600" />
            Your profile has been successfully updated!
          </div>
        )}

        {errors.form && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-800 text-sm font-medium animate-in fade-in">
            {errors.form}
          </div>
        )}

        {!isEditMode ? (
          /* READ ONLY VIEW */
          <div className="space-y-6 animate-in fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 flex items-center"><User className="w-3.5 h-3.5 mr-1" /> Full Name</p>
                <p className="font-semibold text-gray-900 text-lg">{authUser.name || "—"}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 flex items-center"><Phone className="w-3.5 h-3.5 mr-1" /> Phone Number</p>
                <p className="font-semibold text-gray-900 text-lg">{authUser.phone || "—"}</p>
              </div>
            </div>
            
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 flex items-center"><Mail className="w-3.5 h-3.5 mr-1" /> Email Address</p>
              <p className="font-semibold text-gray-900 text-lg break-all">{authUser.email || "—"}</p>
            </div>

            <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 flex items-center"><Wallet className="w-3.5 h-3.5 mr-1" /> Connected Wallet</p>
              <p className="font-mono text-gray-700 font-medium break-all text-sm">{authUser.walletAddress || "No wallet connected"}</p>
            </div>
          </div>
        ) : (
          /* EDIT MODE VIEW */
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                  <User className="w-4 h-4 mr-2 text-blue-500" /> Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={editData.name}
                  onChange={handleEditChange}
                  className={`w-full px-4 py-3 bg-gray-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${errors.name ? "border-red-400 focus:ring-red-500" : "border-gray-200"}`}
                />
                {errors.name && <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.name}</p>}
              </div>

              <div>
                <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                  <Phone className="w-4 h-4 mr-2 text-purple-500" /> Phone Number
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={editData.phone}
                  onChange={handleEditChange}
                  maxLength="10"
                  className={`w-full px-4 py-3 bg-gray-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${errors.phone ? "border-red-400 focus:ring-red-500" : "border-gray-200"}`}
                />
                {errors.phone && <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.phone}</p>}
              </div>
            </div>

            <div>
              <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                <Mail className="w-4 h-4 mr-2 text-blue-500" /> Email Address
              </label>
              <input
                type="email"
                name="email"
                value={editData.email}
                onChange={handleEditChange}
                className={`w-full px-4 py-3 bg-gray-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${errors.email ? "border-red-400 focus:ring-red-500" : "border-gray-200"}`}
              />
              {errors.email && <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.email}</p>}
            </div>

            <div>
              <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                <Wallet className="w-4 h-4 mr-2 text-green-500" /> Connected Wallet (Read-only)
              </label>
              <input
                type="text"
                readOnly
                value={authUser.walletAddress || "No wallet connected"}
                className="w-full px-4 py-3 bg-gray-100/70 border border-gray-200 rounded-xl text-gray-500 font-mono text-sm cursor-not-allowed shadow-inner"
              />
            </div>

            <div className="pt-8 flex flex-col sm:flex-row justify-end gap-3">
              <button
                onClick={handleCancel}
                disabled={isSaving}
                className="w-full sm:w-auto flex items-center justify-center px-6 py-3.5 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
              >
                <X className="w-5 h-5 mr-2" /> Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="w-full sm:w-auto flex items-center justify-center px-8 py-3.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-bold hover:from-blue-700 hover:to-blue-800 transition-all disabled:opacity-70 disabled:cursor-not-allowed shadow-md hover:shadow-lg transform hover:-translate-y-0.5 duration-200"
              >
                {isSaving ? (
                  <span className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    Saving...
                  </span>
                ) : (
                  <><Save className="w-5 h-5 mr-2" /> Save Changes</>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;