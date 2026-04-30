import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { MapPin, DollarSign, Ruler, FileText, CheckCircle, LinkIcon, ArrowLeft, Hash, ClipboardList, User, Mail, Phone, Loader2, ShieldCheck, ExternalLink, Calendar } from 'lucide-react';
import { ethers } from 'ethers';
import marketplaceABI from  '../../abis/Marketplace.json';
import { MapContainer, TileLayer, Marker, GeoJSON } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
    iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
});

const InfoCard = ({ icon: Icon, title, children }) => (
  <div className="bg-white rounded-3xl border border-slate-200 p-7 shadow-sm">
    <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center">
      <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center mr-3">
        <Icon className="w-4 h-4 text-[#1E3A5F]" />
      </div>
      {title}
    </h3>
    {children}
  </div>
);

const PropertyDetailsPage = () => {
    const { id } = useParams();
    const [property, setProperty] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [purchaseLoading, setPurchaseLoading] = useState(false);
    const [purchaseStatus, setPurchaseStatus] = useState('');
    const [userWallet, setUserWallet] = useState(null);
    const [activeImageIdx, setActiveImageIdx] = useState(0);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchPropertyDetails = async () => {
            try {
                const response = await fetch(`http://localhost:5000/api/properties/${id}`, { credentials: 'include' });
                if (!response.ok) throw new Error('Failed to fetch property details');
                const data = await response.json();
                setProperty(data);
            } catch (err) { setError(err.message); } 
            finally { setLoading(false); }
        };
        fetchPropertyDetails();
        checkWalletConnection();
    }, [id]);

    const checkWalletConnection = async () => {
        if (window.ethereum) {
            try {
                const accounts = await window.ethereum.request({ method: 'eth_accounts' });
                if (accounts.length > 0) setUserWallet(accounts[0]);
            } catch (error) { console.error('Error checking wallet:', error); }
        }
    };

    const handlePurchase = async () => {
        if (!userWallet) {
            try {
                const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
                setUserWallet(accounts[0]);
                return;
            } catch (e) { return; }
        }
        if (!property) return;

        setPurchaseLoading(true);
        setPurchaseStatus('Verifying on-chain listing...');

        try {
            const provider = new ethers.BrowserProvider(window.ethereum);
            const signer = await provider.getSigner();
            const marketplaceContract = new ethers.Contract(import.meta.env.VITE_MARKETPLACE_ADDRESS, marketplaceABI.abi, signer);

            const listing = await marketplaceContract.listings(Number(property.tokenId));
            if (!listing.active) throw new Error('Property is not currently active on blockchain.');

            const priceInWei = ethers.parseEther(property.price.toString());
            setPurchaseStatus('Initiating secure blockchain purchase...');

            const tx = await marketplaceContract.buyProperty(Number(property.tokenId), { value: priceInWei });
            setPurchaseStatus('Mining transaction. This may take a few moments...');
            const receipt = await tx.wait();

            if (receipt.status === 1) {
                setPurchaseStatus('Purchase verified on blockchain. Finalizing ownership records...');
                await fetch(`http://localhost:5000/api/properties/${property._id}/confirm-sale`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    body: JSON.stringify({ buyerWalletAddress: userWallet, transactionHash: tx.hash })
                });
                setPurchaseStatus('Success! You are the new legal owner of this property. Redirecting to your deeds...');
                setTimeout(() => navigate('/user-dashboard/my-lands'), 2500);
            }
        } catch (err) { setPurchaseStatus(`Error: ${err.message}`); }  
        finally { setPurchaseLoading(false); }
    };

    const formatAddress = (prop) => prop.propertyAddress || 'Address not provided';
    
    if (loading) return <div className="text-center py-20 text-slate-500 font-bold animate-pulse">Initializing Identity & Property Records...</div>;
    if (error) return <div className="max-w-xl mx-auto py-20 text-center"><AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" /><p className="text-red-600 font-bold">{error}</p></div>;
    if (!property) return <div className="text-center py-20 text-slate-500">Record not found.</div>;

    return (
        <div className="max-w-6xl mx-auto space-y-8">
            {/* Header / Back */}
            <div className="flex items-center justify-between">
                <Link to="/user-dashboard/browse-marketplace" className="inline-flex items-center text-slate-500 hover:text-[#1E3A5F] font-black text-xs uppercase tracking-widest transition-colors">
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back to Records
                </Link>
                <div className="flex items-center gap-2 px-3 py-1 bg-blue-50 border border-blue-200 rounded-full text-[#1E3A5F] text-[10px] font-bold uppercase tracking-wider">
                    <ShieldCheck className="w-3.5 h-3.5" /> Block-Locked Record
                </div>
            </div>

            {/* Main Title Section */}
            <div>
                <h1 className="text-3xl lg:text-4xl font-black text-[#1E3A5F] tracking-tight mb-2 uppercase">{property.propertyAddress}</h1>
                <p className="flex items-center text-slate-500 font-semibold gap-2">
                    <MapPin className="w-4 h-4 text-red-500" /> {property.district}, {property.area} Sq Ft Verified
                </p>
                {property.isReserved && (
                    <div className="mt-4 inline-flex items-center bg-red-50 border border-red-200 text-red-700 text-[10px] font-black px-4 py-2 rounded-xl uppercase tracking-widest">
                        <span className="w-2 h-2 bg-red-500 rounded-full mr-2 animate-pulse" />
                        Reserved For Private Buyer
                    </div>
                )}
            </div>

            {/* Visual Hero / Slider */}
            <div className="relative rounded-3xl overflow-hidden border border-slate-200 shadow-xl bg-slate-100 group">
                <img 
                    key={activeImageIdx}
                    src={property.landPhotos?.length > 0 ? `http://localhost:5000${property.landPhotos[activeImageIdx]}` : (property.image || "/land-image-01.jpg")} 
                    alt="Property Record" 
                    className="w-full h-[450px] object-cover transition-transform duration-1000 group-hover:scale-105" 
                />
                
                {property.landPhotos?.length > 1 && (
                    <>
                        <button onClick={() => setActiveImageIdx(prev => (prev - 1 + property.landPhotos.length) % property.landPhotos.length)} className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all z-20 backdrop-blur-sm border border-white/20">❮</button>
                        <button onClick={() => setActiveImageIdx(prev => (prev + 1) % property.landPhotos.length)} className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all z-20 backdrop-blur-sm border border-white/20">❯</button>
                    </>
                )}
                <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
                <div className="absolute bottom-6 right-6 flex items-center gap-2 bg-white/95 backdrop-blur-sm px-5 py-3 rounded-2xl border border-white/20 shadow-xl">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2">Valuation</span>
                    <span className="text-2xl font-black text-green-600 tracking-tight">{property.price} ETH</span>
                </div>
            </div>

            {/* Data Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Side: Overview & Map */}
                <div className="lg:col-span-2 space-y-8">
                    <InfoCard icon={ClipboardList} title="Property Information">
                        <div className="grid grid-cols-2 gap-y-6 gap-x-12">
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Property Identification (PID)</p>
                                <p className="font-bold text-[#1E3A5F]">{property.propertyId || '—'}</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Official Survey Number</p>
                                <p className="font-bold text-[#1E3A5F]">{property.surveyNumber || '—'}</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Land Category</p>
                                <p className="font-bold text-[#1E3A5F]">Residential / Industrial</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Last Inspection</p>
                                <p className="font-bold text-[#1E3A5F]">{new Date(property.updatedAt).toLocaleDateString()}</p>
                            </div>
                        </div>
                        <div className="mt-8 pt-6 border-t border-slate-50">
                             <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Legal Description</p>
                             <p className="text-slate-600 text-sm leading-relaxed font-medium">
                                {property.description || "The registered property is verified by the Department of Land Records. All legal deeds have been hashed and anchored to the public blockchain to ensure immutable ownership history."}
                             </p>
                        </div>
                    </InfoCard>

                    {property.latitude && property.longitude && (
                        <InfoCard icon={MapPin} title="Geospatial Boundaries">
                            <div className="h-[400px] w-full rounded-2xl overflow-hidden border border-slate-100 relative z-0">
                                <MapContainer
                                    center={[Number(property.latitude), Number(property.longitude)]}
                                    zoom={16}
                                    scrollWheelZoom={true}
                                    style={{ height: "100%", width: "100%", zIndex: 0 }}
                                >
                                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                                    {!property.landGeometry && (
                                        <Marker position={[Number(property.latitude), Number(property.longitude)]} />
                                    )}
                                    {property.landGeometry && (
                                        <GeoJSON 
                                          data={property.landGeometry} 
                                          style={{
                                            color: "#1E3A5F",
                                            weight: 3,
                                            fillColor: "#1E3A5F",
                                            fillOpacity: 0.3
                                          }}
                                        />
                                    )}
                                </MapContainer>
                            </div>
                        </InfoCard>
                    )}
                </div>

                {/* Right Side: Owner & Purchase */}
                <div className="space-y-8">
                    <InfoCard icon={User} title="Owner Information">
                        <div className="space-y-5">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center font-black text-[#1E3A5F] border border-slate-100">
                                    {(property.owner?.name || property.ownerName || '?').charAt(0)}
                                </div>
                                <div>
                                    <p className="font-bold text-[#1E3A5F]">{property.owner?.name || property.ownerName || 'Unknown Owner'}</p>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-tight">Verified Citizen</p>
                                </div>
                            </div>
                            {property.owner?.email && (
                            <div className="space-y-3 pt-2">
                                <div className="flex items-center gap-3 text-sm font-medium text-slate-500">
                                    <Mail className="w-4 h-4" /> {property.owner.email}
                                </div>
                                <div className="flex items-center gap-3 text-sm font-medium text-slate-500">
                                    <Phone className="w-4 h-4" /> {property.owner.phone || 'Contact not provided'}
                                </div>
                            </div>
                            )}
                        </div>
                    </InfoCard>

                    <InfoCard icon={FileText} title="Verified Deeds">
                         <div className="space-y-3">
                            {[
                                { title: 'Mother Deed', hash: property.documentHashes?.[0], color: 'text-purple-500' },
                                { title: 'Encumbrance Certificate', hash: property.documentHashes?.[1], color: 'text-orange-500' }
                            ].map((doc, idx) => (
                                doc.hash ? (
                                    <a key={idx} href={`https://gateway.pinata.cloud/ipfs/${doc.hash}`} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-100 rounded-2xl group hover:border-blue-200 hover:bg-blue-50 transition-all shadow-sm">
                                        <div className="flex items-center gap-2">
                                            <CheckCircle className={`w-4 h-4 ${doc.color}`} />
                                            <span className="text-xs font-bold text-slate-800">{doc.title}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[#1E3A5F] opacity-0 group-hover:opacity-100 transition-opacity">
                                            View Document <ExternalLink className="w-3.5 h-3.5" />
                                        </div>
                                    </a>
                                ) : null
                            ))}
                         </div>
                    </InfoCard>

                    {/* Final Action Block */}
                    <div className="bg-[#1E3A5F] rounded-3xl p-8 text-white shadow-xl shadow-blue-900/10 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-3xl -mr-10 -mt-10" />
                        <h3 className="text-sm font-black text-blue-200 uppercase tracking-widest mb-6 relative z-10">Purchase Transaction</h3>
                        
                        <div className="space-y-6 relative z-10">
                            <div>
                                <p className="text-[10px] font-black text-blue-200 uppercase tracking-widest mb-1 opacity-60">
                                    {property.acceptedOffer ? 'Negotiated Settlement' : 'Market Valuation'}
                                </p>
                                <p className="text-3xl font-black flex items-center gap-2">
                                    {property.price} ETH
                                    {property.acceptedOffer && (
                                        <span className="text-[10px] bg-green-500 text-white px-2 py-0.5 rounded-md font-black uppercase tracking-widest animate-pulse">
                                            Offer Accepted
                                        </span>
                                    )}
                                </p>
                            </div>

                            {purchaseStatus && (
                                <div className="p-3.5 bg-white/10 border border-white/20 rounded-2xl text-[10px] font-bold uppercase tracking-wide leading-relaxed">
                                    {purchaseStatus}
                                </div>
                            )}

                            <button
                                onClick={handlePurchase}
                                disabled={purchaseLoading || property.isReserved}
                                className={`w-full py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all shadow-lg flex items-center justify-center gap-3
                                    ${property.isReserved ? 'bg-white/10 text-white/50 cursor-not-allowed' : 'bg-white text-[#1E3A5F] hover:bg-blue-50 active:scale-95'}`}
                            >
                                {purchaseLoading ? (
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                ) : property.isReserved ? (
                                    'Privately Reserved'
                                ) : property.acceptedOffer ? (
                                    'Finalize Ownership'
                                ) : userWallet ? (
                                    'Confirm Purchase'
                                ) : (
                                    'Connect Wallet'
                                )}
                            </button>

                            <p className="text-[10px] font-bold text-blue-200/50 uppercase text-center tracking-tight px-2">
                                Secure on-chain transaction executed via national land registry protocol
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PropertyDetailsPage;