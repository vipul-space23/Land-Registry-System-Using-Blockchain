import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { ethers } from 'ethers';
import PropertyTitleABI from '../../abis/PropertyTitle.json';
import MarketplaceABI from '../../abis/Marketplace.json';
import { CheckCircle, XCircle, ChevronDown, ChevronUp, User, Map } from 'lucide-react';

const statusBadge = (status) => {
    const map = {
        pending: 'bg-yellow-100 text-yellow-800',
        accepted: 'bg-green-100 text-green-800',
        rejected: 'bg-red-100 text-red-800',
    };
    return `px-2.5 py-0.5 rounded-full text-xs font-semibold ${map[status] || 'bg-gray-100 text-gray-700'}`;
};

// ── Offers panel shown below a land row ──────────────────────────────────
const OffersPanel = ({ land, onOfferActioned }) => {
    const [offers, setOffers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionMsg, setActionMsg] = useState('');
    const [accepting, setAccepting] = useState(null); // offerId being accepted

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
        setActionMsg('');
        setAccepting(offer._id);
        try {
            // Step 1: Re-list the property on-chain at the negotiated offer price
            setActionMsg('⏳ Please confirm in MetaMask to update the listing price…');
            const provider = new ethers.BrowserProvider(window.ethereum);
            const signer = await provider.getSigner();

            const marketplaceContract = new ethers.Contract(
                import.meta.env.VITE_MARKETPLACE_ADDRESS,
                MarketplaceABI.abi,
                signer
            );

            const priceInWei = ethers.parseEther(offer.offerPrice.toString());
            const updateTx = await marketplaceContract.listProperty(land.tokenId, priceInWei);
            setActionMsg('⏳ Waiting for blockchain confirmation…');
            await updateTx.wait();

            // Step 2: Mark as accepted in DB
            setActionMsg('⏳ Saving to database…');
            const res = await fetch(`http://localhost:5000/api/offers/${offer._id}/accept`, {
                method: 'PUT', credentials: 'include',
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message);

            setOffers(prev => prev.map(o =>
                o._id === offer._id ? { ...o, status: 'accepted' }
                : (o.status === 'pending' ? { ...o, status: 'rejected' } : o)
            ));
            setActionMsg(`✅ Offer accepted at ${offer.offerPrice} ETH! Listing price updated. The buyer can now complete the purchase.`);
            if (onOfferActioned) onOfferActioned();
        } catch (err) {
            if (err.code === 4001) setActionMsg('❌ Transaction cancelled in MetaMask.');
            else setActionMsg(`❌ Error: ${err.message}`);
        } finally {
            setAccepting(null);
        }
    };

    const handleReject = async (offerId) => {
        setActionMsg('');
        try {
            const res = await fetch(`http://localhost:5000/api/offers/${offerId}/reject`, {
                method: 'PUT', credentials: 'include',
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message);
            setOffers(prev => prev.map(o => o._id === offerId ? { ...o, status: 'rejected' } : o));
            setActionMsg('❌ Offer rejected.');
        } catch (err) {
            setActionMsg(`Error: ${err.message}`);
        }
    };

    if (loading) return <div className="px-6 py-4 text-sm text-gray-500">Loading offers…</div>;
    if (offers.length === 0) return <div className="px-6 py-4 text-sm text-gray-400 italic">No offers yet.</div>;

    return (
        <div className="px-6 py-4 bg-gray-50 border-t">
            {actionMsg && (
                <div className={`mb-3 text-sm rounded-lg px-4 py-2 ${
                    actionMsg.startsWith('✅') ? 'bg-green-50 text-green-700' :
                    actionMsg.startsWith('❌') ? 'bg-red-50 text-red-700' :
                    'bg-blue-50 text-blue-700'
                }`}>
                    {actionMsg}
                </div>
            )}
            <div className="space-y-3">
                {offers.map(offer => (
                    <div key={offer._id} className="bg-white border rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="flex items-start gap-3">
                            <div className="w-9 h-9 bg-blue-50 rounded-full flex items-center justify-center flex-shrink-0">
                                <User className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                                <p className="font-semibold text-gray-900 text-sm">{offer.buyer?.name || 'Unknown Buyer'}</p>
                                <p className="text-xs text-gray-500">{offer.buyer?.email}</p>
                                {offer.message && <p className="text-xs text-gray-600 mt-1 italic">"{offer.message}"</p>}
                            </div>
                        </div>
                        <div className="flex items-center gap-4 sm:flex-col sm:items-end">
                            <p className="text-lg font-bold text-green-600">{offer.offerPrice} ETH</p>
                            <span className={statusBadge(offer.status)}>{offer.status}</span>
                        </div>
                        {offer.status === 'pending' && (
                            <div className="flex gap-2">
                                <button
                                    onClick={() => handleAccept(offer)}
                                    disabled={!!accepting}
                                    className="flex items-center gap-1.5 px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-50"
                                >
                                    <CheckCircle className="w-4 h-4" />
                                    {accepting === offer._id ? 'Updating…' : 'Accept'}
                                </button>
                                <button
                                    onClick={() => handleReject(offer._id)}
                                    disabled={!!accepting}
                                    className="flex items-center gap-1.5 px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 text-sm font-semibold rounded-lg border border-red-200 transition-colors disabled:opacity-50"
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
        if (!price) { setError('Price is required.'); return; }
        try {
            const land = myLands.find(l => l._id === landId);
            if (!land) throw new Error('Land not found');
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

    if (loading) return <div className="text-center py-8 text-gray-500">Loading your lands…</div>;
    if (!isAuthenticated) return <div className="text-center py-8">Please log in to view your lands.</div>;
    if (myLands.length === 0 && !error) return <div className="text-center py-8 text-gray-500">You have not registered any lands yet.</div>;

    return (
        <div className="w-full bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden mb-12">
            {/* Header Banner */}
            <div className="bg-gradient-to-br from-[#123962] to-[#101828] p-8 md:p-10 relative overflow-hidden">
                <div className="absolute top-0 right-0 -mt-8 -mr-8 w-40 h-40 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
                <div className="absolute bottom-0 left-0 -mb-8 -ml-8 w-40 h-40 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
                <div className="relative z-10 flex items-center space-x-4">
                    <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-sm border border-white/20">
                        <Map className="h-8 w-8 text-blue-300" />
                    </div>
                    <div>
                        <h2 className="text-3xl font-extrabold text-white tracking-tight">My Lands</h2>
                        <p className="text-blue-200/80 mt-1 text-sm max-w-lg">
                            Manage your verified properties, list them on the marketplace, and review incoming offers from buyers.
                        </p>
                    </div>
                </div>
            </div>

            <div className="p-6 md:p-8">
                {error && (
                    <div className="p-4 mb-6 text-sm text-red-800 bg-red-50 border border-red-200 rounded-xl font-medium animate-in fade-in">{error}</div>
                )}

                <div className="overflow-x-auto rounded-2xl shadow-sm border border-gray-200">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50/80">
                            <tr>
                                {['Property ID', 'Survey No.', 'Address', 'Area', 'Price', 'Status', 'Actions'].map(h => (
                                    <th key={h} className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-100">
                            {myLands.map((land) => (
                                <React.Fragment key={land._id}>
                                    <tr className="hover:bg-blue-50/30 transition-colors group">
                                        <td className="px-6 py-5 whitespace-nowrap text-sm font-bold text-gray-900">{land.propertyId}</td>
                                        <td className="px-6 py-5 whitespace-nowrap text-sm font-medium text-gray-600">{land.surveyNumber}</td>
                                        <td className="px-6 py-5 whitespace-nowrap text-sm text-gray-500">{formatAddress(land)}</td>
                                        <td className="px-6 py-5 whitespace-nowrap text-sm text-gray-500 font-medium">{land.area} <span className="text-gray-400 text-xs">{land.areaUnit || 'sq m'}</span></td>
                                        <td className="px-6 py-5 whitespace-nowrap text-sm text-gray-900">
                                            {land.status === 'verified' ? (
                                                <input
                                                    type="number"
                                                    className="border border-gray-300 bg-gray-50 rounded-xl px-3 py-1.5 w-28 text-sm font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all shadow-sm"
                                                    placeholder="ETH"
                                                    value={priceInputs[land._id] || ''}
                                                    onChange={e => setPriceInputs(prev => ({ ...prev, [land._id]: e.target.value }))}
                                                />
                                            ) : (
                                                <span className="font-extrabold text-blue-600 bg-blue-50 px-3 py-1 rounded-lg border border-blue-100">{land.price || '-'} ETH</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-5 whitespace-nowrap">
                                            <span className={`px-3 py-1 inline-flex text-xs font-bold rounded-full border ${
                                                land.status === 'listed_for_sale' ? 'bg-green-50 text-green-700 border-green-200' :
                                                land.status === 'verified' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                                                'bg-yellow-50 text-yellow-700 border-yellow-200'
                                            }`}>
                                                {land.status.replace(/_/g, ' ').toUpperCase()}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5 whitespace-nowrap text-sm font-medium">
                                            <div className="flex items-center gap-3">
                                                {land.status === 'verified' && (
                                                    <button
                                                        onClick={() => handleListForSale(land._id, priceInputs[land._id])}
                                                        className="px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white text-xs font-extrabold rounded-xl transition-all shadow-md shadow-green-500/20"
                                                    >
                                                        List for Sale
                                                    </button>
                                                )}
                                                {land.status === 'listed_for_sale' && (
                                                    <button
                                                        onClick={() => toggleOffers(land._id)}
                                                        className={`flex items-center gap-1.5 px-4 py-2 text-xs font-extrabold rounded-xl transition-all shadow-sm ${
                                                            expandedOffers[land._id] 
                                                              ? 'bg-gray-800 text-white hover:bg-gray-900 border border-transparent' 
                                                              : 'bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200'
                                                        }`}
                                                    >
                                                        {expandedOffers[land._id] ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                                        OFFERS {offerCounts[land._id] > 0 && <span className="ml-1 bg-blue-600 text-white px-2 py-0.5 rounded-full text-[10px] font-black">{offerCounts[land._id]}</span>}
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                    {/* Expandable offers panel */}
                                    {expandedOffers[land._id] && (
                                        <tr>
                                            <td colSpan={7} className="p-0 border-b border-gray-100 bg-gray-50/50 shadow-inner">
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