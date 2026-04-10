import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { MapPin, Clock, CheckCircle, XCircle, Hourglass, FileText, AlertCircle, Loader2, ArrowRight, ShieldCheck } from 'lucide-react';

const statusConfig = {
    pending:  { icon: <Hourglass className="w-3.5 h-3.5" />, className: 'bg-yellow-50 text-yellow-700 border-yellow-200', label: 'Processing Proposal' },
    accepted: { icon: <CheckCircle className="w-3.5 h-3.5" />, className: 'bg-blue-50 text-[#1E3A5F] border-blue-200', label: 'Proposal Approved' },
    rejected: { icon: <XCircle className="w-3.5 h-3.5" />, className: 'bg-red-50 text-red-700 border-red-200', label: 'Proposal Declined' },
    completed: { icon: <CheckCircle className="w-3.5 h-3.5" />, className: 'bg-green-50 text-green-700 border-green-200', label: 'Record Acquired' },
    unavailable: { icon: <XCircle className="w-3.5 h-3.5" />, className: 'bg-slate-50 text-slate-500 border-slate-200', label: 'De-listed Record' },
};

const MyOffersPage = () => {
    const { isAuthenticated, user } = useAuth();
    const [offers, setOffers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!isAuthenticated) { setLoading(false); return; }
        const fetchOffers = async () => {
            try {
                const res = await fetch('http://localhost:5000/api/offers/my-offers', { credentials: 'include' });
                if (!res.ok) throw new Error('Failed to fetch your offers');
                setOffers(await res.json());
            } catch (err) { setError(err.message); }
            finally { setLoading(false); }
        };
        fetchOffers();
    }, [isAuthenticated]);

    if (loading) return <div className="text-center py-20 text-slate-400 font-black text-xs uppercase tracking-widest animate-pulse">Querying Propasal History...</div>;
    if (!isAuthenticated) return <div className="text-center py-20 text-slate-500 font-bold">Authentication required to view offer history.</div>;

    return (
        <div className="space-y-10">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-2 border-b border-slate-100">
                <div className="flex items-center gap-4 text-center md:text-left">
                    <div className="w-12 h-12 bg-blue-50 border border-blue-200 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm">
                        <FileText className="w-6 h-6 text-[#1E3A5F]" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-[#1E3A5F] tracking-tight uppercase">My Active Proposals</h1>
                        <p className="text-slate-500 text-sm font-semibold italic">Monitor the status of your offers on verified property records.</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex flex-col items-end">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ongoing Bids</span>
                        <span className="text-sm font-black text-[#1E3A5F]">{offers.filter(o => o.status === 'pending').length} Active</span>
                    </div>
                </div>
            </div>

            {error && (
                <div className="p-5 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-4 text-red-800 text-sm font-bold animate-in fade-in">
                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                    {error}
                </div>
            )}

            {offers.length === 0 && !error ? (
                <div className="max-w-4xl mx-auto py-12 text-center bg-white border border-slate-200 rounded-3xl p-12 shadow-sm">
                    <div className="w-16 h-16 bg-blue-50 border border-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-6 text-[#1E3A5F]">
                        <Hourglass className="w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-black text-[#1E3A5F] mb-2 uppercase tracking-tight">No Active Proposals</h3>
                    <p className="text-slate-500 font-medium mb-8">You haven't made any offers on property records yet.</p>
                    <Link to="/user-dashboard/browse-marketplace" className="inline-flex items-center px-8 py-3 bg-[#1E3A5F] text-white font-black text-xs uppercase tracking-widest rounded-xl hover:bg-[#1D4ED8] transition-all shadow-lg shadow-blue-500/10">Browse Registry</Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {offers.map(offer => {
                        const prop = offer.property;
                        const displayAddress = prop ? (prop.propertyAddress || 'Verified Record') : 'Legacy Record';

                        let effectiveStatus = offer.status;
                        if (offer.status === 'accepted') {
                            const isOwner = prop && (prop.owner === user?._id || prop.owner?._id === user?._id);
                            if (isOwner) {
                                effectiveStatus = 'completed';
                            } else if (prop && prop.status !== 'listed_for_sale') {
                                effectiveStatus = 'unavailable';
                            }
                        }

                        const cfg = statusConfig[effectiveStatus] || statusConfig.pending;

                        return (
                            <div key={offer._id} className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col transition-all duration-300 hover:shadow-xl hover:border-blue-100 group">
                                {/* Status bar */}
                                <div className={`px-6 py-3.5 flex items-center gap-2.5 text-[10px] font-black uppercase tracking-widest border-b ${cfg.className}`}>
                                    {cfg.icon}
                                    {cfg.label}
                                </div>

                                <div className="p-7 flex flex-col h-full">
                                    <div className="flex items-start justify-between gap-4 mb-6">
                                        <div>
                                            <h3 className="text-lg font-black text-[#1E3A5F] leading-tight flex items-center gap-2 uppercase tracking-tight group-hover:text-[#1D4ED8] transition-colors">{displayAddress}</h3>
                                            {prop && (
                                                <p className="text-[10px] font-black text-slate-400 mt-1 uppercase tracking-widest flex items-center gap-1.5">
                                                    <MapPin className="w-3.5 h-3.5 text-red-400" /> {prop.district} · {prop.area} SQ FT
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 flex items-center justify-between mb-6">
                                        <div className="flex flex-col">
                                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Proposed Stake</span>
                                            <span className="text-xl font-black text-green-600 tracking-tight">{offer.offerPrice} ETH</span>
                                        </div>
                                        <div className="w-px h-8 bg-slate-200" />
                                        <div className="flex flex-col text-right">
                                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Market Price</span>
                                            <span className="text-sm font-black text-[#1E3A5F]">{prop?.price || '-'} ETH</span>
                                        </div>
                                    </div>

                                    {offer.message && (
                                        <div className="mb-6 p-4 bg-slate-50/50 rounded-2xl border border-slate-100 italic text-xs text-slate-600 font-medium">
                                            "{offer.message}"
                                        </div>
                                    )}

                                    <div className="mt-auto flex items-center justify-between pt-6 border-t border-slate-50">
                                        <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                            <Clock className="w-3.5 h-3.5" />
                                            {new Date(offer.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                        </div>

                                        {effectiveStatus === 'accepted' && (
                                            <Link 
                                                to={`/user-dashboard/property/${prop?._id}`} 
                                                className="inline-flex items-center gap-2 text-[10px] font-black text-[#1E3A5F] uppercase tracking-widest hover:text-[#1D4ED8] transition-all"
                                            >
                                                Finalize Ownership <ArrowRight className="w-3.5 h-3.5" />
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default MyOffersPage;
