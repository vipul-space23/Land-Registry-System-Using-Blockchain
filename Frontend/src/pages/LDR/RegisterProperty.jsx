import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { Upload, FileText, MapPin, User, AlertCircle, CheckCircle, Loader2, Search, Wallet, ShieldCheck } from 'lucide-react';

// ── Shared UI primitives ─────────────────────────────────────────────────────
const FormField = ({ label, icon: Icon, error, children, required }) => (
  <div className="space-y-2">
    <label className="flex items-center text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
      {Icon && <Icon className="w-3.5 h-3.5 mr-1.5" />}
      {label} {required && <span className="text-red-500 ml-1">*</span>}
    </label>
    {children}
    {error && <p className="text-red-500 text-[10px] sm:text-xs mt-1.5 font-bold uppercase tracking-tight ml-1">{error}</p>}
  </div>
);

const SectionTitle = ({ icon: Icon, title, subtitle }) => (
  <div className="flex items-center gap-4 mb-6 pt-4 border-t border-slate-100 first:border-t-0 first:pt-0">
    <div className="w-10 h-10 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-center flex-shrink-0">
      <Icon className="w-5 h-5 text-[#1E3A5F]" />
    </div>
    <div>
      <h3 className="text-lg font-black text-[#1E3A5F] tracking-tight">{title}</h3>
      {subtitle && <p className="text-slate-500 text-xs font-medium">{subtitle}</p>}
    </div>
  </div>
);

export default function RegisterProperty() {
  const [formData, setFormData] = useState({
    ownerWalletAddress: '',
    ownerName: '',
    surveyNumber: '',
    propertyId: '',
    propertyAddress: '',
    district: '',
    area: '',
  });
  const [selectedFiles, setSelectedFiles] = useState({ motherDeed: null, encumbranceCertificate: null });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });
  const [errors, setErrors] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [verifierWalletAddress, setVerifierWalletAddress] = useState('');
  const [isConnectingWallet, setIsConnectingWallet] = useState(false);

  useEffect(() => {
    const checkWallet = async () => {
      if (typeof window.ethereum !== 'undefined') {
        try {
          const accounts = await window.ethereum.request({ method: 'eth_accounts' });
          if (accounts.length > 0) setVerifierWalletAddress(accounts[0]);
        } catch (error) { console.error('Error checking wallet:', error); }
      }
    };
    checkWallet();
  }, []);

  const connectWallet = async () => {
    if (typeof window.ethereum === 'undefined') {
      setFeedback({ type: 'error', message: 'MetaMask is not installed.' });
      return;
    }
    setIsConnectingWallet(true);
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      if (accounts.length > 0) {
        setVerifierWalletAddress(accounts[0]);
        setFeedback({ type: 'success', message: 'Verifier wallet connected successfully.' });
      }
    } catch (error) {
      setFeedback({ type: 'error', message: 'Failed to connect wallet.' });
    } finally { setIsConnectingWallet(false); }
  };

  const fetchVerifiedUsers = async (email = '') => {
    setIsSearching(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Authentication token not found');
      const res = await fetch(`http://localhost:5000/api/verifier/verified-users?email=${encodeURIComponent(email)}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const { success, data } = await res.json();
      if (success) setSearchResults(data);
    } catch (err) { console.error(err); } 
    finally { setIsSearching(false); }
  };

  const handleSearchChange = (e) => {
    const query = e.target.value.toLowerCase();
    setSearchQuery(query);
    if (query.length >= 3) fetchVerifiedUsers(query);
    else setSearchResults([]);
  };

  const handleUserSelect = (user) => {
    setFormData(prev => ({ ...prev, ownerWalletAddress: user.walletAddress || '', ownerName: user.name || '' }));
    setSearchQuery(user.email || '');
    setSearchResults([]);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleFileChange = (e, documentType) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      setErrors(prev => ({ ...prev, [documentType]: 'Please upload a PDF file.' }));
      return;
    }
    setSelectedFiles(prev => ({ ...prev, [documentType]: file }));
    setErrors(prev => ({ ...prev, [documentType]: '' }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.ownerWalletAddress.trim()) newErrors.ownerWalletAddress = 'Owner required (search & select above).';
    if (!formData.surveyNumber.trim()) newErrors.surveyNumber = 'Survey number is required.';
    if (!formData.propertyId.trim()) newErrors.propertyId = 'Property ID (PID) is required.';
    if (!formData.propertyAddress.trim()) newErrors.propertyAddress = 'Address is required.';
    if (!formData.district.trim()) newErrors.district = 'District is required.';
    if (!formData.area.trim()) newErrors.area = 'Property area is required.';
    if (!selectedFiles.motherDeed) newErrors.motherDeed = 'Mother Deed is required.';
    if (!selectedFiles.encumbranceCertificate) newErrors.encumbranceCertificate = 'Certificate is required.';
    if (!verifierWalletAddress) newErrors.verifierWallet = 'Please connect your verifier wallet.';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      setFeedback({ type: 'error', message: 'Please complete all required fields.' });
      return;
    }
    
    setIsSubmitting(true);
    setFeedback({ type: 'info', message: 'Uploading documents & preparing blockchain transaction...' });

    try {
      const prepareData = new FormData();
      Object.entries(formData).forEach(([key, value]) => prepareData.append(key, value.trim()));
      prepareData.append('motherDeed', selectedFiles.motherDeed);
      prepareData.append('encumbranceCertificate', selectedFiles.encumbranceCertificate);
      
      const token = localStorage.getItem('token');
      const prepareRes = await fetch('http://localhost:5000/api/properties/prepare', {
        method: 'POST',
        body: prepareData,
        headers: { Authorization: `Bearer ${token}` },
      });

      const prepareResult = await prepareRes.json();
      if (!prepareRes.ok) throw new Error(prepareResult.message || `Server error: ${prepareRes.status}`);

      const { transactionData, propertyData } = prepareResult;

      setFeedback({ type: 'info', message: 'Action Required: Please sign the transaction in MetaMask.' });

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();

      const tx = await signer.sendTransaction({
        to: transactionData.to,
        data: transactionData.data,
      });

      setFeedback({ type: 'info', message: 'Mining transaction on blockchain. Please wait...' });
      await tx.wait();

      const finalizeRes = await fetch('http://localhost:5000/api/properties/finalize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ transactionHash: tx.hash, propertyData }),
      });

      if (!finalizeRes.ok) throw new Error('Failed to finalize property in database.');

      setFeedback({ type: 'success', message: 'Property successfully anchored to blockchain and registered.' });
      resetForm();

    } catch (error) {
      setFeedback({ type: 'error', message: error.code === 'ACTION_REJECTED' ? 'Transaction rejected.' : (error.message || 'System error.') });
    } finally { setIsSubmitting(false); }
  };

  const resetForm = () => {
    setFormData({ ownerWalletAddress: '', ownerName: '', surveyNumber: '', propertyId: '', propertyAddress: '', district: '', area: '' });
    setSelectedFiles({ motherDeed: null, encumbranceCertificate: null });
    setSearchQuery('');
    setErrors({});
  };

  const inputClass = (err) => `w-full px-5 py-3.5 bg-slate-50 border rounded-2xl font-bold text-slate-800 focus:bg-white focus:outline-none focus:ring-4 transition-all ${err ? 'border-red-300 focus:ring-red-500/10' : 'border-slate-200 focus:ring-blue-500/10'}`;

  return (
    <div className="max-w-4xl mx-auto py-4">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-center flex-shrink-0">
            <ShieldCheck className="w-5 h-5 text-[#1E3A5F]" />
          </div>
          <div>
            <h1 className="text-xl font-black text-[#1E3A5F] tracking-tight">On-Chain Registration</h1>
            <p className="text-slate-500 text-sm mt-0.5">Anchoring legal property records to the immutable blockchain.</p>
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
          {/* Wallet Status Area */}
          <div className={`mb-8 p-5 rounded-2xl border flex items-center justify-between transition-colors ${verifierWalletAddress ? 'bg-green-50 border-green-200' : 'bg-yellow-50 border-yellow-200'}`}>
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-xl ${verifierWalletAddress ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                <Wallet className="w-5 h-5" />
              </div>
              <div>
                <p className={`text-[10px] font-black uppercase tracking-widest ${verifierWalletAddress ? 'text-green-600' : 'text-yellow-600'}`}>Verifier Wallet</p>
                <p className="font-mono text-xs font-bold text-slate-700">
                  {verifierWalletAddress ? `System Connected: ${verifierWalletAddress.slice(0, 10)}...${verifierWalletAddress.slice(-6)}` : 'Blockchain Connection Required'}
                </p>
              </div>
            </div>
            {!verifierWalletAddress && (
              <button 
                onClick={connectWallet} 
                disabled={isConnectingWallet}
                className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white text-xs font-black rounded-xl transition-all shadow-sm"
              >
                {isConnectingWallet ? 'Connecting...' : 'Link Wallet'}
              </button>
            )}
          </div>

          {/* Feedback Area */}
          {feedback.message && (
            <div className={`mb-8 p-5 rounded-2xl flex items-center gap-4 text-sm font-bold border animate-in fade-in slide-in-from-top-2 ${
                feedback.type === 'success' ? 'bg-green-50 border-green-200 text-green-800' : 
                feedback.type === 'info' ? 'bg-blue-50 border-blue-200 text-blue-800' :
                'bg-red-50 border-red-200 text-red-800'
            }`}>
              {feedback.type === 'success' ? <CheckCircle className="w-5 h-5 flex-shrink-0" /> : 
               feedback.type === 'info' ? <Loader2 className="w-5 h-5 animate-spin flex-shrink-0" /> :
               <AlertCircle className="w-5 h-5 flex-shrink-0" />}
              <p>{feedback.message}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* ── Section 1: Ownership ── */}
            <div className="space-y-6">
              <SectionTitle icon={Search} title="Stakeholder Verification" subtitle="Verify and select the legal property owner from our records" />
              
              <FormField label="Search Verified User" icon={Search} required>
                <div className="relative">
                  <input 
                    value={searchQuery} 
                    onChange={handleSearchChange} 
                    placeholder="Search by registered email address..." 
                    className={`${inputClass()} lowercase`}
                    disabled={isSubmitting} 
                  />
                  {isSearching && <Loader2 className="absolute right-4 top-4 h-5 w-5 animate-spin text-slate-400" />}
                  {searchResults.length > 0 && (
                    <div className="absolute z-20 w-full mt-2 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2">
                       {searchResults.map(user => (
                        <div 
                          key={user._id} 
                          onClick={() => handleUserSelect(user)} 
                          className="px-5 py-3 hover:bg-blue-50 cursor-pointer border-b border-slate-50 last:border-0 transition-colors"
                        >
                          <p className="text-sm font-bold text-slate-800 lowercase">{user.email}</p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">{user.name}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </FormField>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField label="Legal Owner Name" icon={User} error={errors.ownerName}>
                  <input name="ownerName" value={formData.ownerName} readOnly className={`${inputClass()} bg-slate-100 text-slate-500 cursor-not-allowed`} />
                </FormField>
                <FormField label="Owner Wallet" icon={Wallet} error={errors.ownerWalletAddress}>
                  <input name="ownerWalletAddress" value={formData.ownerWalletAddress} readOnly className={`${inputClass()} bg-slate-100 text-slate-500 cursor-not-allowed font-mono text-xs`} />
                </FormField>
              </div>
            </div>

            {/* ── Section 2: Property Records ── */}
            <div className="space-y-6">
              <SectionTitle icon={FileText} title="Land Identification" subtitle="Official survey numbers and property identifiers" />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField label="Survey / Plot Number" icon={FileText} error={errors.surveyNumber} required>
                  <input name="surveyNumber" value={formData.surveyNumber} onChange={handleInputChange} placeholder="e.g. S-190/A2" className={inputClass(errors.surveyNumber)} disabled={isSubmitting} />
                </FormField>
                <FormField label="Property ID (PID)" icon={ShieldCheck} error={errors.propertyId} required>
                  <input name="propertyId" value={formData.propertyId} onChange={handleInputChange} placeholder="e.g. PID-BNG-9980" className={inputClass(errors.propertyId)} disabled={isSubmitting} />
                </FormField>
              </div>

              <FormField label="Full Official Address" icon={MapPin} error={errors.propertyAddress} required>
                <input name="propertyAddress" value={formData.propertyAddress} onChange={handleInputChange} placeholder="Door No, Street name, Landmark..." className={inputClass(errors.propertyAddress)} disabled={isSubmitting} />
              </FormField>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField label="Administrative District" icon={MapPin} error={errors.district} required>
                  <input name="district" value={formData.district} onChange={handleInputChange} placeholder="e.g. Mumbai Suburban" className={inputClass(errors.district)} disabled={isSubmitting} />
                </FormField>
                <FormField label="Total Area (Sq Ft)" icon={ShieldCheck} error={errors.area} required>
                  <input name="area" type="number" value={formData.area} onChange={handleInputChange} placeholder="e.g. 1250" className={inputClass(errors.area)} disabled={isSubmitting} />
                </FormField>
              </div>
            </div>

            {/* ── Section 3: Document Verification ── */}
            <div className="space-y-6">
              <SectionTitle icon={Upload} title="Verified Documentation" subtitle="Upload legal PDF proof for blockchain anchoring" />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField label="Mother Deed (PDF)" error={errors.motherDeed} required>
                   <div className={`relative border-2 border-dashed rounded-3xl p-6 transition-all bg-slate-50 group hover:bg-blue-50/50 ${errors.motherDeed ? 'border-red-300' : 'border-slate-200 hover:border-blue-300'}`}>
                    <input type="file" id="motherDeed-upload" accept=".pdf" onChange={(e) => handleFileChange(e, 'motherDeed')} className="hidden" disabled={isSubmitting} />
                    <label htmlFor="motherDeed-upload" className="flex flex-col items-center cursor-pointer text-center">
                      <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm mb-3 group-hover:scale-110 transition-transform">
                        <Upload className="w-5 h-5 text-slate-400 group-hover:text-[#1E3A5F]" />
                      </div>
                      <span className="text-sm font-black text-[#1E3A5F]">Select File</span>
                      <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">PDF max 10MB</p>
                      {selectedFiles.motherDeed && (
                        <div className="mt-3 px-3 py-1 bg-blue-100 text-[#1E3A5F] rounded-full text-[10px] font-black truncate max-w-full">
                          {selectedFiles.motherDeed.name}
                        </div>
                      )}
                    </label>
                  </div>
                </FormField>

                <FormField label="Encumbrance Cert (PDF)" error={errors.encumbranceCertificate} required>
                  <div className={`relative border-2 border-dashed rounded-3xl p-6 transition-all bg-slate-50 group hover:bg-blue-50/50 ${errors.encumbranceCertificate ? 'border-red-300' : 'border-slate-200 hover:border-blue-300'}`}>
                    <input type="file" id="encumbrance-upload" accept=".pdf" onChange={(e) => handleFileChange(e, 'encumbranceCertificate')} className="hidden" disabled={isSubmitting} />
                    <label htmlFor="encumbrance-upload" className="flex flex-col items-center cursor-pointer text-center">
                      <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm mb-3 group-hover:scale-110 transition-transform">
                        <Upload className="w-5 h-5 text-slate-400 group-hover:text-[#1E3A5F]" />
                      </div>
                      <span className="text-sm font-black text-[#1E3A5F]">Select File</span>
                      <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">PDF max 10MB</p>
                      {selectedFiles.encumbranceCertificate && (
                        <div className="mt-3 px-3 py-1 bg-blue-100 text-[#1E3A5F] rounded-full text-[10px] font-black truncate max-w-full">
                          {selectedFiles.encumbranceCertificate.name}
                        </div>
                      )}
                    </label>
                  </div>
                </FormField>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-8 border-t border-slate-100">
              <button
                type="submit"
                disabled={isSubmitting || !verifierWalletAddress}
                className="w-full flex items-center justify-center gap-3 py-4 bg-[#1E3A5F] text-white text-lg font-black rounded-2xl hover:bg-[#1D4ED8] transition-all disabled:opacity-50 shadow-xl shadow-blue-500/20 transform hover:-translate-y-0.5 active:translate-y-0"
              >
                {isSubmitting ? <><Loader2 className="w-5 h-5 animate-spin" /> Anchoring to Blockchain...</> : <><ShieldCheck className="w-5 h-5" /> Execute Digital Registration</>}
              </button>
              <p className="text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-4 flex items-center justify-center gap-2">
                 <ShieldCheck className="w-3.5 h-3.5" />
                 Secured by Department of Land Records Decentralized Protocol
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}