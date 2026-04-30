import React, { useState } from "react";
import { FileCheck2, Loader2, ShieldCheck, ShieldX, MapPin, FileText, FileUp, Building2, Upload, Hexagon } from "lucide-react";
import { BrowserProvider } from "ethers";
import PropertyDrawMap from "./PropertyDrawMap";
import 'leaflet/dist/leaflet.css';

// ── Shared UI primitives ─────────────────────────────────────────────────────
const FormField = ({ label, icon: Icon, children, required }) => (
  <div className="space-y-2">
    <label className="flex items-center text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
      {Icon && <Icon className="w-3.5 h-3.5 mr-1.5" />}
      {label} {required && <span className="text-red-500 ml-1">*</span>}
    </label>
    {children}
  </div>
);

const SectionTitle = ({ icon: Icon, title, subtitle }) => (
  <div className="flex items-center gap-4 mb-6">
    <div className="w-10 h-10 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-center flex-shrink-0">
      <Icon className="w-5 h-5 text-[#1E3A5F]" />
    </div>
    <div>
      <h3 className="text-lg font-black text-[#1E3A5F] tracking-tight">{title}</h3>
      {subtitle && <p className="text-slate-500 text-xs font-medium">{subtitle}</p>}
    </div>
  </div>
);

export default function AddLandListingForm() {
  const [district, setDistrict] = useState("");
  const [surveyNumber, setSurveyNumber] = useState("");
  const [motherDeed, setMotherDeed] = useState(null);
  const [encumbranceCert, setEncumbranceCert] = useState(null);
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [landGeometry, setLandGeometry] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const handleLocationSelect = (lat, lng) => {
    setLatitude(lat);
    setLongitude(lng);
  };

  const handleGeometryChange = (geo) => {
    setLandGeometry(geo);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!district || !surveyNumber || !motherDeed || !encumbranceCert || !latitude || !longitude) {
      setFeedback({ type: "error", message: "Please fill all fields and mark location on map." });
      return;
    }
    setIsLoading(true);
    setFeedback({ type: "", message: "" });

    try {
      if (!window.ethereum) throw new Error("MetaMask is not installed.");

      const provider = new BrowserProvider(window.ethereum);
      await provider.send("eth_requestAccounts", []);
      const signer = await provider.getSigner();
      const walletAddress = await signer.getAddress();
      const messageToSign = `I am verifying the property with Survey Number: ${surveyNumber}.`;
      const signature = await signer.signMessage(messageToSign);

      const formData = new FormData();
      formData.append("district", district);
      formData.append("surveyNumber", surveyNumber);
      formData.append("motherDeed", motherDeed);
      formData.append("encumbranceCertificate", encumbranceCert);
      formData.append("walletAddress", walletAddress);
      formData.append("signature", signature);
      formData.append("signedMessage", messageToSign);
      formData.append("latitude", latitude);
      formData.append("longitude", longitude);
      if (landGeometry) formData.append("landGeometry", JSON.stringify(landGeometry));

      const response = await fetch("http://localhost:5000/api/properties/verify-documents", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Verification failed.");

      setFeedback({ type: "success", message: result.message });
      setDistrict(""); setSurveyNumber(""); setMotherDeed(null); setEncumbranceCert(null);
    } catch (error) {
      setFeedback({ type: "error", message: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass = "w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-800 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all";

  return (
    <div className="max-w-5xl mx-auto py-2">
      {/* Page Title Info */}
      <div className="flex items-start justify-between mb-8">
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-center flex-shrink-0">
            <Building2 className="w-5 h-5 text-[#1E3A5F]" />
          </div>
          <div>
            <h1 className="text-xl font-black text-[#1E3A5F] tracking-tight">Property Verification</h1>
            <p className="text-slate-500 text-sm mt-0.5">Initiate the verification process for your property to enable blockchain trading.</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 p-8 lg:p-10 shadow-sm relative overflow-hidden">
        {/* Decorative background */}
        <div 
          className="absolute inset-0 pointer-events-none opacity-[0.02]"
          style={{ backgroundImage: 'radial-gradient(#1E3A5F 1px, transparent 1px)', backgroundSize: '24px 24px' }}
        />

        <div className="relative z-10">
          <form onSubmit={handleSubmit} className="space-y-10">
            {feedback.message && (
              <div className={`p-5 rounded-2xl flex items-center gap-4 text-sm font-bold border animate-in fade-in slide-in-from-top-2 ${
                feedback.type === "success" ? "bg-green-50 border border-green-200 text-green-800" : "bg-red-50 border border-red-200 text-red-800"
              }`}>
                {feedback.type === "success" ? <ShieldCheck className="h-5 w-5 text-green-600" /> : <ShieldX className="h-5 w-5 text-red-600" />}
                <span>{feedback.message}</span>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              {/* Left Column: Details */}
              <div className="space-y-8">
                <div>
                  <SectionTitle icon={FileText} title="Document Details" subtitle="Enter official land record identifiers" />
                  <div className="space-y-5">
                    <FormField label="Administrative District" icon={MapPin} required>
                      <input
                        type="text"
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        placeholder="e.g. Pune City"
                        className={inputClass}
                        required
                      />
                    </FormField>
                    <FormField label="Survey Number" icon={FileText} required>
                      <input
                        type="text"
                        value={surveyNumber}
                        onChange={(e) => setSurveyNumber(e.target.value)}
                        placeholder="e.g. 45/B-10"
                        className={inputClass}
                        required
                      />
                    </FormField>
                  </div>
                </div>

                <div>
                  <SectionTitle icon={FileUp} title="Supporting Evidence" subtitle="High-quality PDF scans of legal deeds" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                     <FormField label="Mother Deed (PDF)" required>
                      <div className={`relative border-2 border-dashed rounded-2xl p-6 transition-all bg-slate-50 group hover:bg-blue-50/50 ${motherDeed ? 'border-blue-300' : 'border-slate-200 hover:border-blue-300'}`}>
                        <input type="file" id="mother-upload" accept=".pdf" className="hidden" onChange={(e) => setMotherDeed(e.target.files[0])} required />
                        <label htmlFor="mother-upload" className="flex flex-col items-center cursor-pointer text-center">
                          <Upload className="w-5 h-5 text-slate-400 group-hover:text-[#1E3A5F] mb-2" />
                          <span className="text-[10px] font-black text-[#1E3A5F] uppercase">Select File</span>
                          {motherDeed && <p className="text-[10px] text-blue-600 font-bold mt-1 truncate max-w-full">{motherDeed.name}</p>}
                        </label>
                      </div>
                    </FormField>

                    <FormField label="Encumbrance Certificate" required>
                      <div className={`relative border-2 border-dashed rounded-2xl p-6 transition-all bg-slate-50 group hover:bg-purple-50/50 ${encumbranceCert ? 'border-purple-300' : 'border-slate-200 hover:border-purple-300'}`}>
                        <input type="file" id="ec-upload" accept=".pdf" className="hidden" onChange={(e) => setEncumbranceCert(e.target.files[0])} required />
                        <label htmlFor="ec-upload" className="flex flex-col items-center cursor-pointer text-center">
                          <Upload className="w-5 h-5 text-slate-400 group-hover:text-[#1E3A5F] mb-2" />
                          <span className="text-[10px] font-black text-[#1E3A5F] uppercase">Select File</span>
                          {encumbranceCert && <p className="text-[10px] text-purple-600 font-bold mt-1 truncate max-w-full">{encumbranceCert.name}</p>}
                        </label>
                      </div>
                    </FormField>
                  </div>
                </div>
              </div>

              {/* Right Column: Map Selection */}
              <div className="space-y-6 flex flex-col h-full">
                <SectionTitle icon={MapPin} title="Precise Location" subtitle="Draw the exact land boundary polygon on the map" />
                
                <div className="flex-1 min-h-[340px] border-2 border-slate-100 rounded-3xl overflow-hidden shadow-sm relative z-0">
                  <PropertyDrawMap 
                    onLocationSelect={handleLocationSelect} 
                    onGeometryChange={handleGeometryChange}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4 bg-slate-50 p-5 rounded-2xl border border-slate-100">
                  <FormField label="Latitude">
                    <input type="text" value={latitude ? Number(latitude).toFixed(6) : ''} readOnly placeholder="Draw shape on map" className="w-full px-4 py-2 bg-white border border-slate-100 rounded-xl text-xs font-mono font-black text-slate-700 shadow-inner" />
                  </FormField>
                  <FormField label="Longitude">
                    <input type="text" value={longitude ? Number(longitude).toFixed(6) : ''} readOnly placeholder="Draw shape on map" className="w-full px-4 py-2 bg-white border border-slate-100 rounded-xl text-xs font-mono font-black text-slate-700 shadow-inner" />
                  </FormField>
                </div>
                {landGeometry && (
                  <div className="flex items-center gap-2 px-4 py-2 bg-[#1E3A5F]/5 border border-[#1E3A5F]/20 rounded-2xl">
                    <Hexagon className="w-4 h-4 text-[#1E3A5F]" />
                    <span className="text-[10px] font-black text-[#1E3A5F] uppercase tracking-widest">
                      Land boundary geometry captured ({landGeometry.geometry?.type})
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-8 border-t border-slate-100 mt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center items-center py-4 bg-[#1E3A5F] text-white text-lg font-black rounded-2xl hover:bg-[#1D4ED8] transition-all disabled:opacity-50 shadow-xl shadow-blue-500/20 transform hover:-translate-y-0.5"
              >
                {isLoading ? (
                  <><Loader2 className="animate-spin mr-3 h-5 w-5" /> Processing Digital Signature...</>
                ) : (
                  <><FileCheck2 className="mr-2 h-5 w-5" /> Submit Documents for Approval</>
                )}
              </button>
              <p className="text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-4 flex items-center justify-center gap-2">
                 <ShieldCheck className="w-3.5 h-3.5" />
                 Secure blockchain anchoring requires a digital signature via MetaMask.
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
