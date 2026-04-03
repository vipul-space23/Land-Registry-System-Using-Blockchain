import React, { useState } from "react";
import { FileCheck2, Loader2, ShieldCheck, ShieldX, MapPin, Map, FileText, FileUp } from "lucide-react";
import { BrowserProvider } from "ethers";
import PropertyMapDisplay from "./PropertyMapDisplay";
import 'leaflet/dist/leaflet.css';

export default function AddLandListingForm() {
  const [district, setDistrict] = useState("");
  const [surveyNumber, setSurveyNumber] = useState("");
  const [motherDeed, setMotherDeed] = useState(null);
  const [encumbranceCert, setEncumbranceCert] = useState(null);
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const handleLocationSelect = (lat, lng) => {
    setLatitude(lat);
    setLongitude(lng);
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

      const response = await fetch("http://localhost:5000/api/properties/verify-documents", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Verification failed.");

      setFeedback({ type: "success", message: result.message });
      // Reset form on success
      setDistrict(""); setSurveyNumber(""); setMotherDeed(null); setEncumbranceCert(null);
    } catch (error) {
      setFeedback({ type: "error", message: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden mb-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-[#123962] to-[#101828] p-8 md:p-10 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-40 h-40 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
        <div className="absolute bottom-0 left-0 -mb-8 -ml-8 w-40 h-40 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
        <div className="relative z-10 flex items-center space-x-4">
          <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-sm border border-white/20">
            <ShieldCheck className="h-8 w-8 text-blue-300" />
          </div>
          <div>
            <h2 className="text-3xl font-extrabold text-white tracking-tight">Verify Property</h2>
            <p className="text-blue-200/80 mt-1 text-sm max-w-md">
              Securely register your land on the blockchain. Inspector approval is required.
            </p>
          </div>
        </div>
      </div>

      <div className="p-8 md:p-10">
        <form onSubmit={handleSubmit} className="space-y-8">
          {feedback.message && (
            <div className={`p-4 rounded-xl flex items-center space-x-3 text-sm font-semibold animate-in fade-in slide-in-from-top-2 ${
              feedback.type === "success" ? "bg-green-50 border border-green-200 text-green-800" : "bg-red-50 border border-red-200 text-red-800"
            }`}>
              {feedback.type === "success" ? <ShieldCheck className="h-5 w-5 text-green-600" /> : <ShieldX className="h-5 w-5 text-red-600" />}
              <span>{feedback.message}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Left Column: Form Details */}
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-gray-900 border-b pb-2 flex items-center">
                <FileText className="w-5 h-5 mr-2 text-blue-600" /> Basic Details
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">District</label>
                  <input
                    type="text"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="e.g. Bangalore Urban"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all font-medium"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Survey Number</label>
                  <input
                    type="text"
                    value={surveyNumber}
                    onChange={(e) => setSurveyNumber(e.target.value)}
                    placeholder="e.g. 124/B"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all font-medium"
                    required
                  />
                </div>
              </div>

              <h3 className="text-lg font-bold text-gray-900 border-b pb-2 pt-4 flex items-center">
                <FileUp className="w-5 h-5 mr-2 text-purple-600" /> Document Uploads
              </h3>

              <div className="space-y-4">
                <div className="relative group">
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Mother Deed (PDF)</label>
                  <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-xl group-hover:border-blue-500 group-hover:bg-blue-50/50 transition-colors bg-gray-50 cursor-pointer relative overflow-hidden">
                    <div className="space-y-1 text-center relative z-10 w-full">
                      <FileUp className="mx-auto h-8 w-8 text-gray-400 group-hover:text-blue-500 transition-colors" />
                      <div className="flex text-sm text-gray-600 justify-center">
                        <label className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500 px-2 py-0.5">
                          <span>Upload a file</span>
                          <input type="file" accept=".pdf" className="sr-only" onChange={(e) => setMotherDeed(e.target.files[0])} required />
                        </label>
                      </div>
                      <p className="text-xs text-gray-500 mt-2 truncate w-full px-4">
                        {motherDeed ? <span className="font-semibold text-blue-600">{motherDeed.name}</span> : "PDF files up to 10MB"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="relative group">
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Encumbrance Certificate (PDF)</label>
                  <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-xl group-hover:border-purple-500 group-hover:bg-purple-50/50 transition-colors bg-gray-50 cursor-pointer relative overflow-hidden">
                    <div className="space-y-1 text-center relative z-10 w-full">
                      <FileUp className="mx-auto h-8 w-8 text-gray-400 group-hover:text-purple-500 transition-colors" />
                      <div className="flex text-sm text-gray-600 justify-center">
                        <label className="relative cursor-pointer bg-white rounded-md font-medium text-purple-600 hover:text-purple-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-purple-500 px-2 py-0.5">
                          <span>Upload a file</span>
                          <input type="file" accept=".pdf" className="sr-only" onChange={(e) => setEncumbranceCert(e.target.files[0])} required />
                        </label>
                      </div>
                      <p className="text-xs text-gray-500 mt-2 truncate w-full px-4">
                        {encumbranceCert ? <span className="font-semibold text-purple-600">{encumbranceCert.name}</span> : "PDF files up to 10MB"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Map Selection */}
            <div className="space-y-6 flex flex-col h-full">
              <h3 className="text-lg font-bold text-gray-900 border-b pb-2 flex items-center">
                <MapPin className="w-5 h-5 mr-2 text-green-600" /> Select Location
              </h3>
              
              <div className="flex-1 min-h-[300px] border-2 border-gray-200 rounded-2xl overflow-hidden focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent transition-all shadow-sm">
                <PropertyMapDisplay onLocationSelect={handleLocationSelect} />
              </div>

              <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-xl border border-gray-100">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Latitude</label>
                  <input
                    type="text"
                    value={latitude}
                    readOnly
                    placeholder="Click on map"
                    className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 font-mono shadow-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Longitude</label>
                  <input
                    type="text"
                    value={longitude}
                    readOnly
                    placeholder="Click on map"
                    className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 font-mono shadow-sm"
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-6 border-t border-gray-100 mt-8">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center items-center py-4 px-8 rounded-xl shadow-lg shadow-blue-500/30 text-lg font-extrabold text-white bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 focus:outline-none focus:ring-4 focus:ring-blue-500/50 transition-all disabled:opacity-70 disabled:cursor-not-allowed transform hover:-translate-y-0.5 active:translate-y-0"
            >
              {isLoading ? (
                <><Loader2 className="animate-spin mr-3 h-5 w-5" /> Processing Transaction...</>
              ) : (
                <><FileCheck2 className="mr-2 h-5 w-5" /> Submit for Verification</>
              )}
            </button>
            <p className="text-center text-xs text-gray-500 mt-3 flex justify-center items-center">
               <ShieldCheck className="w-3 h-3 mr-1" />
               A MetaMask signature is required to securely anchor your submission.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
