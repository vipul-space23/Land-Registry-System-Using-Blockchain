import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { MapPin, Clock, CheckCircle, XCircle, Hourglass, FileText } from 'lucide-react';

const statusConfig = {
    pending:  { icon: <Hourglass className="w-4 h-4" />, className: 'bg-yellow-100 text-yellow-800', label: 'Pending' },
    accepted: { icon: <CheckCircle className="w-4 h-4" />, className: 'bg-green-100 text-green-800', label: 'Accepted' },
    rejected: { icon: <XCircle className="w-4 h-4" />, className: 'bg-red-100 text-red-800',    label: 'Rejected' },
    completed: { icon: <CheckCircle className="w-4 h-4" />, className: 'bg-blue-100 text-blue-800', label: 'Purchased' },
    unavailable: { icon: <XCircle className="w-4 h-4" />, className: 'bg-gray-100 text-gray-800', label: 'No longer available' },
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

    if (loading) return <div className="text-center py-10 text-gray-500">Loading your offers…</div>;
    if (!isAuthenticated) return <div className="text-center py-10">Please log in.</div>;

    return (
        <div className="w-full bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden mb-12">
            {/* Header Banner */}
            <div className="bg-gradient-to-br from-[#123962] to-[#101828] p-8 md:p-10 relative overflow-hidden">
                <div className="absolute top-0 right-0 -mt-8 -mr-8 w-40 h-40 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
                <div className="absolute bottom-0 left-0 -mb-8 -ml-8 w-40 h-40 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
                <div className="relative z-10 flex items-center space-x-4">
                    <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-sm border border-white/20">
                        <FileText className="h-8 w-8 text-blue-300" />
                    </div>
                    <div>
                        <h2 className="text-3xl font-extrabold text-white tracking-tight">My Offers</h2>
                        <p className="text-blue-200/80 mt-1 text-sm max-w-md">
                            Track the status of your offers on properties across the marketplace.
                        </p>
                    </div>
                </div>
            </div>

            <div className="p-6 md:p-8 bg-gray-50/30">
                {error && <div className="p-4 mb-6 text-sm text-red-800 bg-red-50 rounded-xl border border-red-200 animate-in fade-in">{error}</div>}

            {offers.length === 0 && !error && (
                <div className="text-center py-16">
                    <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Hourglass className="w-8 h-8 text-blue-400" />
                    </div>
                    <p className="text-gray-500 text-lg">You haven't made any offers yet.</p>
                    <p className="text-gray-400 text-sm mt-1">Browse the marketplace and make an offer on a property!</p>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {offers.map(offer => {
                    const prop = offer.property;
                    const displayAddress = prop ? `${prop.propertyAddress}${prop.district ? `, ${prop.district}` : ''}` : 'Property unavailable';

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
                        <div key={offer._id} className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden hover:shadow-lg transition-shadow">
                            {/* Status bar */}
                            <div className={`px-5 py-2 flex items-center gap-2 text-sm font-semibold ${cfg.className}`}>
                                {cfg.icon}
                                {cfg.label}
                                {effectiveStatus === 'accepted' && (
                                    <Link to={`/user-dashboard/property/${prop?._id}`} className="ml-auto text-xs font-normal opacity-75 hover:underline flex items-center">
                                        The seller accepted your offer! Click here to complete purchase ↗
                                    </Link>
                                )}
                                {effectiveStatus === 'rejected' && (
                                    <span className="ml-auto text-xs font-normal opacity-75">Try making another offer or browse other properties.</span>
                                )}
                            </div>

                            <div className="p-5">
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <h3 className="font-bold text-gray-900 mb-1 leading-tight">{displayAddress}</h3>
                                        {prop && (
                                            <p className="text-xs text-gray-500 flex items-center gap-1">
                                                <MapPin className="w-3 h-3" /> {prop.area} {prop.areaUnit || 'sq m'} · Listed at {prop.price} ETH
                                            </p>
                                        )}
                                    </div>
                                    <div className="text-right flex-shrink-0">
                                        <p className="text-2xl font-bold text-green-600">{offer.offerPrice} ETH</p>
                                        <p className="text-xs text-gray-400">Your offer</p>
                                    </div>
                                </div>

                                {offer.message && (
                                    <div className="mt-3 bg-gray-50 rounded-lg px-4 py-2 text-sm text-gray-600 italic">
                                        "{offer.message}"
                                    </div>
                                )}

                                <div className="mt-4 flex items-center gap-1 text-xs text-gray-400">
                                    <Clock className="w-3.5 h-3.5" />
                                    Submitted {new Date(offer.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
        </div>
    );
};

export default MyOffersPage;
