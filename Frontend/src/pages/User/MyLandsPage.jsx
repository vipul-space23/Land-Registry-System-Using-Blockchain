import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { ethers } from 'ethers';
import PropertyTitleABI from '../../abis/PropertyTitle.json';
import MarketplaceABI from '../../abis/Marketplace.json';
import { CheckCircle, XCircle, ChevronDown, ChevronUp, User, Map, Building2, Wallet, AlertCircle, Loader2, DollarSign, ShieldCheck } from 'lucide-react';

const statusBadge = (status) => {
    const map = {
        pending: 'bg-yellow-50 text-yellow-700 border-yellow-200',
        accepted: 'bg-green-50 text-green-700 border-green-200',
        rejected: 'bg-red-50 text-red-700 border-red-200',
    };
    return (
        <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${map[status] || 'bg-slate-50 text-slate-700 border-slate-200'}`}>
            {status}
        </span>
    );
};

// ── Offers panel shown below a land row ──────────────────────────────────
const OffersPanel = ({ land, onOfferActioned }) => {
    const [offers, setOffers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionMsg, setActionMsg] = useState({ type: '', text: '' });
    const [accepting, setAccepting] = useState(null);

    useEffect(() => {
        const fetchOffers = async () => {
            try {
                const res = await fetch(`http://localhost:5000/api/offers/property/${land._id}`, { credentials: 'include' });
                const data = await res.json();
                setOffers(data);
            } catch { /* silent */ }
            finally { setLoading(false); }
        };
        fetchOffers();
    }, [land._id]);

    const handleAccept = async (offer) => {
        setActionMsg({ type: '', text: '' });
        setAccepting(offer._id);
        try {
            setActionMsg({ type: 'info', text: 'Action Required: Update listing price in MetaMask...' });
            const provider = new ethers.BrowserProvider(window.ethereum);
            const signer = await provider.getSigner();
            const marketplaceContract = new ethers.Contract(import.meta.env.VITE_MARKETPLACE_ADDRESS, MarketplaceABI.abi, signer);

            const priceInWei = ethers.parseEther(offer.offerPrice.toString());
            const updateTx = await marketplaceContract.listProperty(land.tokenId, priceInWei);
            setActionMsg({ type: 'info', text: 'Mining blockchain confirmation...' });
            await updateTx.wait();

            setActionMsg({ type: 'info', text: 'Finalizing offer acceptance in database...' });
            const res = await fetch(`http://localhost:5000/api/offers/${offer._id}/accept`, {
                method: 'PUT', credentials: 'include',
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message);

            setOffers(prev => prev.map(o =>
                o._id === offer._id ? { ...o, status: 'accepted' }
                : (o.status === 'pending' ? { ...o, status: 'rejected' } : o)
            ));
            setActionMsg({ type: 'success', text: `Offer accepted at ${offer.offerPrice} ETH. Property is now reserved for the buyer.` });
            if (onOfferActioned) onOfferActioned();
        } catch (err) {
            setActionMsg({ type: 'error', text: err.code === 'ACTION_REJECTED' ? 'Transaction rejected.' : err.message });
        } finally {
            setAccepting(null);
        }
    };

    const handleReject = async (offerId) => {
        setActionMsg({ type: '', text: '' });
        try {
            const res = await fetch(`http://localhost:5000/api/offers/${offerId}/reject`, {
                method: 'PUT', credentials: 'include',
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message);
            setOffers(prev => prev.map(o => o._id === offerId ? { ...o, status: 'rejected' } : o));
            setActionMsg({ type: 'error', text: 'Offer rejected.' });
        } catch (err) {
            setActionMsg({ type: 'error', text: err.message });
        }
    };

    if (loading) return <div className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-3"><Loader2 className="w-4 h-4 animate-spin" /> Querying offers...</div>;
    if (offers.length === 0) return <div className="px-8 py-6 text-xs font-black text-slate-300 uppercase tracking-widest italic">No active offers received for this property record.</div>;

    return (
        <div className="px-8 py-8 bg-slate-50/50 border-t border-slate-100">
            {actionMsg.text && (
                <div className={`mb-6 p-4 rounded-2xl flex items-center gap-3 text-sm font-bold border animate-in slide-in-from-top-2 ${
                    actionMsg.type === 'success' ? 'bg-green-50 border-green-200 text-green-800' :
                    actionMsg.type === 'error' ? 'bg-red-50 border-red-200 text-red-800' :
                    'bg-blue-50 border-blue-200 text-blue-800'
                }`}>
                    {actionMsg.type === 'success' ? <CheckCircle className="w-5 h-5 text-green-600" /> : 
                     actionMsg.type === 'error' ? <AlertCircle className="w-5 h-5 text-red-600" /> :
                     <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />}
                    {actionMsg.text}
                </div>
            )}
            <div className="space-y-4">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                   Incoming Proposals
                </h4>
                {offers.map(offer => (
                    <div key={offer._id} className="bg-white border border-slate-200 rounded-3xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6 transition-all hover:shadow-lg hover:border-blue-100">
                        <div className="flex items-start gap-4">
                            <div className="w-12 h-12 bg-blue-50 border border-blue-100 rounded-2xl flex items-center justify-center flex-shrink-0 font-black text-[#1E3A5F]">
                                {(offer.buyer?.name || 'U')[0]}
                            </div>
                            <div>
                                <p className="font-black text-[#1E3A5F] text-base leading-tight uppercase">{offer.buyer?.name || 'Anonymous Buyer'}</p>
                                <p className="text-xs font-bold text-slate-400 mt-0.5">{offer.buyer?.email}</p>
                                {offer.message && (
                                    <div className="mt-3 p-3 bg-slate-50 rounded-xl border border-slate-100 italic text-xs text-slate-600 font-medium">
                                        "{offer.message}"
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between lg:justify-center gap-4 border-t lg:border-t-0 pt-4 lg:pt-0">
                            <div>
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1 text-right hidden lg:block">Proposed Price</p>
                                <p className="text-xl font-black text-green-600 tracking-tight">{offer.offerPrice} ETH</p>
                            </div>
                            {statusBadge(offer.status)}
                        </div>

                        {offer.status === 'pending' && (
                            <div className="flex gap-2 border-t lg:border-t-0 pt-4 lg:pt-0">
                                <button
                                    onClick={() => handleAccept(offer)}
                                    disabled={!!accepting}
                                    className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-6 py-2.5 bg-[#1E3A5F] hover:bg-[#1D4ED8] text-white text-xs font-black rounded-xl transition-all shadow-md shadow-blue-500/10 disabled:opacity-50 uppercase tracking-widest"
                                >
                                    {accepting === offer._id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                                    Accept
                                </button>
                                <button
                                    onClick={() => handleReject(offer._id)}
                                    disabled={!!accepting}
                                    className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-6 py-2.5 bg-white border border-slate-200 text-slate-500 hover:bg-red-50 hover:text-red-600 hover:border-red-200 text-xs font-black rounded-xl transition-all disabled:opacity-50 uppercase tracking-widest"
                                >
                                    <XCircle className="w-4 h-4" /> Reject
                                </button>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};


// ── Main component ────────────────────────────────────────────────────────
const MyLandsPage = () => {
    const { isAuthenticated } = useAuth();
    const [myLands, setMyLands] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [priceInputs, setPriceInputs] = useState({});
    const [expandedOffers, setExpandedOffers] = useState({});
    const [offerCounts, setOfferCounts] = useState({});

    useEffect(() => {
        if (!isAuthenticated) { setLoading(false); return; }
        const fetchMyLands = async () => {
            try {
                const res = await fetch('http://localhost:5000/api/properties/my-properties', { credentials: 'include' });
                if (!res.ok) { const e = await res.json(); throw new Error(e.message || 'Failed to fetch'); }
                setMyLands(await res.json());
            } catch (err) { setError(err.message); }
            finally { setLoading(false); }
        };
        fetchMyLands();
    }, [isAuthenticated]);

    // Fetch offer count per listed property
    useEffect(() => {
        const fetchCounts = async () => {
            const listed = myLands.filter(l => l.status === 'listed_for_sale');
            const counts = {};
            await Promise.all(listed.map(async land => {
                try {
                    const res = await fetch(`http://localhost:5000/api/offers/property/${land._id}`, { credentials: 'include' });
                    const data = await res.json();
                    counts[land._id] = Array.isArray(data) ? data.filter(o => o.status === 'pending').length : 0;
                } catch { counts[land._id] = 0; }
            }));
            setOfferCounts(counts);
        };
        if (myLands.length) fetchCounts();
    }, [myLands]);

    const handleListForSale = async (landId, price) => {
        if (!price) { setError('Please enter a valid listing price in ETH.'); return; }
        try {
            const land = myLands.find(l => l._id === landId);
            if (!land) throw new Error('Property record not found');
            const provider = new ethers.BrowserProvider(window.ethereum);
            const signer = await provider.getSigner();

            const nftContract = new ethers.Contract(import.meta.env.VITE_PROPERTY_TITLE_ADDRESS, PropertyTitleABI.abi, signer);
            const approveTx = await nftContract.approve(import.meta.env.VITE_MARKETPLACE_ADDRESS, land.tokenId);
            await approveTx.wait();

            const marketplaceContract = new ethers.Contract(import.meta.env.VITE_MARKETPLACE_ADDRESS, MarketplaceABI.abi, signer);
            const priceInWei = ethers.parseEther(price.toString());
            const listTx = await marketplaceContract.listProperty(land.tokenId, priceInWei);
            await listTx.wait();

            const finalizeRes = await fetch(`http://localhost:5000/api/properties/${landId}/finalize-listing`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ approveTxHash: approveTx.hash, listTxHash: listTx.hash, price }),
            });
            if (!finalizeRes.ok) { const e = await finalizeRes.json(); throw new Error(e.message || 'Failed to finalize'); }
            const result = await finalizeRes.json();
            setMyLands(prev => prev.map(l => l._id === landId ? result.data : l));
            setError(null);
        } catch (err) { setError(err.message); }
    };

    const toggleOffers = (landId) => {
        setExpandedOffers(prev => ({ ...prev, [landId]: !prev[landId] }));
    };

    const formatAddress = (land) => land.address?.street ? `${land.address.street}, ${land.address.city}` : land.propertyAddress;

    if (loading) return <div className="text-center py-20 text-slate-400 font-black text-xs uppercase tracking-widest animate-pulse">Querying Land Registry Records...</div>;
    if (!isAuthenticated) return <div className="text-center py-20 text-slate-500 font-bold">Authentication required to view property portfolio.</div>;

    if (myLands.length === 0 && !error) return (
        <div className="max-w-4xl mx-auto py-12 text-center bg-white border border-slate-200 rounded-3xl p-12 shadow-sm">
            <div className="w-16 h-16 bg-blue-50 border border-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-6 text-[#1E3A5F]">
                <Map className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-black text-[#1E3A5F] mb-2 uppercase tracking-tight">Empty Portfolio</h3>
            <p className="text-slate-500 font-medium mb-8">You haven't registered any property records yet. Start by verifying your first land.</p>
            <a href="/user-dashboard/add-land" className="inline-flex items-center px-8 py-3 bg-[#1E3A5F] text-white font-black text-xs uppercase tracking-widest rounded-xl hover:bg-[#1D4ED8] transition-all shadow-lg shadow-blue-500/10">Register Domain</a>
        </div>
    );

    return (
        <div className="space-y-10">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-2 border-b border-slate-100">
                <div className="flex items-center gap-4 text-center md:text-left">
                    <div className="w-12 h-12 bg-blue-50 border border-blue-200 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm">
                        <Map className="w-6 h-6 text-[#1E3A5F]" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-[#1E3A5F] tracking-tight uppercase">My Property Portfolio</h1>
                        <p className="text-slate-500 text-sm font-semibold italic">Monitor and manage your verified land assets on-chain.</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex flex-col items-end">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Assets</span>
                        <span className="text-sm font-black text-[#1E3A5F]">{myLands.length} Verified Records</span>
                    </div>
                    <div className="w-px h-8 bg-slate-200 mx-2" />
                    <button className="p-2.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors shadow-sm">
                         <Building2 className="w-4 h-4 text-[#1E3A5F]" />
                    </button>
                </div>
            </div>

            {error && (
                <div className="p-5 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-4 text-red-800 text-sm font-bold animate-in fade-in">
                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                    {error}
                </div>
            )}

            <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden border-b-0">
                <div className="overflow-x-auto">
                    <table className="min-w-full">
                        <thead className="bg-slate-50/80 border-b border-slate-200">
                            <tr>
                                {['Property Identifier', 'Survey/PID', 'Asset Address', 'Total Area', 'Market Valuation', 'Lifecycle', 'Operations'].map(h => (
                                    <th key={h} className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {myLands.map((land) => (
                                <React.Fragment key={land._id}>
                                    <tr className="hover:bg-blue-50/30 transition-all duration-200 group">
                                        <td className="px-8 py-6 whitespace-nowrap text-xs font-black text-[#1E3A5F] tracking-tight uppercase">{land.propertyId}</td>
                                        <td className="px-8 py-6 whitespace-nowrap text-xs font-bold text-slate-500 font-mono">{land.surveyNumber}</td>
                                        <td className="px-8 py-6 whitespace-nowrap">
                                            <p className="text-xs font-bold text-slate-700 truncate max-w-xs">{formatAddress(land)}</p>
                                        </td>
                                        <td className="px-8 py-6 whitespace-nowrap">
                                            <span className="text-xs font-black text-slate-800 tracking-tight">{land.area}</span>
                                            <span className="text-[10px] text-slate-400 font-bold uppercase ml-1">{land.areaUnit || 'sq m'}</span>
                                        </td>
                                        <td className="px-8 py-6 whitespace-nowrap">
                                            {land.status === 'verified' ? (
                                                <div className="relative w-32">
                                                    <input
                                                        type="number"
                                                        className="w-full bg-white border border-slate-200 rounded-xl pl-8 pr-3 py-1.5 text-xs font-black text-[#1E3A5F] focus:border-blue-400 focus:outline-none transition-all shadow-inner"
                                                        placeholder="0.00"
                                                        value={priceInputs[land._id] || ''}
                                                        onChange={e => setPriceInputs(prev => ({ ...prev, [land._id]: e.target.value }))}
                                                    />
                                                    <DollarSign className="absolute left-2.5 top-2 w-3 h-3 text-slate-400" />
                                                </div>
                                            ) : (
                                                <div className="inline-flex items-center px-3 py-1 bg-green-50 border border-green-100 rounded-lg text-xs font-black text-green-700">
                                                    <DollarSign className="w-3 h-3 mr-0.5" /> {land.price || '-'} ETH
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-8 py-6 whitespace-nowrap">
                                            <span className={`px-3 py-1 inline-flex text-[9px] font-black rounded-full border uppercase tracking-widest ${
                                                land.status === 'listed_for_sale' ? 'bg-green-50 text-green-700 border-green-200' :
                                                land.status === 'verified' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                                                'bg-yellow-50 text-yellow-700 border-yellow-200'
                                            }`}>
                                                {land.status.replace(/_/g, ' ')}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6 whitespace-nowrap">
                                            <div className="flex items-center gap-3">
                                                {land.status === 'verified' && (
                                                    <button
                                                        onClick={() => handleListForSale(land._id, priceInputs[land._id])}
                                                        className="px-5 py-2 bg-[#1E3A5F] hover:bg-[#1D4ED8] text-white text-[10px] font-black rounded-xl transition-all shadow-md shadow-blue-500/10 uppercase tracking-widest"
                                                    >
                                                        Deploy Listing
                                                    </button>
                                                )}
                                                {land.status === 'listed_for_sale' && (
                                                    <button
                                                        onClick={() => toggleOffers(land._id)}
                                                        className={`flex items-center gap-2 px-5 py-2 text-[10px] font-black rounded-xl transition-all border ${
                                                            expandedOffers[land._id] 
                                                              ? 'bg-slate-800 text-white border-transparent' 
                                                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                                        } uppercase tracking-widest`}
                                                    >
                                                        {expandedOffers[land._id] ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                                                        Proposals {(offerCounts[land._id] || 0) > 0 && <span className="ml-1 bg-blue-600 text-white px-1.5 py-0.5 rounded-full text-[9px] leading-none">{(offerCounts[land._id] || 0)}</span>}
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                    {/* Expandable offers panel */}
                                    {expandedOffers[land._id] && (
                                        <tr className="bg-slate-50/30">
                                            <td colSpan={7} className="p-0 border-b border-slate-100 shadow-inner">
                                                <OffersPanel
                                                    land={land}
                                                    onOfferActioned={() => setOfferCounts(prev => ({ ...prev, [land._id]: 0 }))}
                                                />
                                            </td>
                                        </tr>
                                    )}
                                </React.Fragment>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default MyLandsPage;