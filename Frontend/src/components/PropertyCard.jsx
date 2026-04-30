import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, DollarSign, Ruler, CircleUser, X, MessageSquare, ShieldCheck, ArrowRight, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const PropertyCard = ({ property }) => {
    const { user, isAuthenticated } = useAuth();
    const [showOfferModal, setShowOfferModal] = useState(false);
    const [offerPrice, setOfferPrice] = useState('');
    const [offerMessage, setOfferMessage] = useState('');
    const [offerStatus, setOfferStatus] = useState({ loading: false, success: null, error: null });

    if (!property) return null;

    const ownerName = property?.owner?.name || property.ownerName || 'Verified Owner';
    const displayAddress = property.propertyAddress || 'No Address Provided';
    const fallbackImage = 'https://placehold.co/800x400/f8fafc/1e3a5f?text=Property+Record';

    const [activeImageIdx, setActiveImageIdx] = useState(0);
    const hasPhotos = property?.landPhotos?.length > 0;
    const currentImageUrl = hasPhotos ? `http://localhost:5000${property.landPhotos[activeImageIdx]}` : (property?.image || fallbackImage);

    const isOwner = user && property?.owner?._id && user._id === property.owner._id.toString();

    const nextImage = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setActiveImageIdx(prev => (prev + 1) % property.landPhotos.length);
    };

    const prevImage = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setActiveImageIdx(prev => (prev - 1 + property.landPhotos.length) % property.landPhotos.length);
    };

    const handleSubmitOffer = async (e) => {
        e.preventDefault();
        if (!offerPrice || Number(offerPrice) <= 0) {
            setOfferStatus({ loading: false, success: null, error: 'Please enter a valid offer price.' });
            return;
        }
        setOfferStatus({ loading: true, success: null, error: null });
        try {
            const res = await fetch(`http://localhost:5000/api/offers/${property._id}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ offerPrice: Number(offerPrice), message: offerMessage }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Failed to submit offer');
            setOfferStatus({ loading: false, success: 'Offer submitted! The seller will review it.', error: null });
            setOfferPrice('');
            setOfferMessage('');
            setTimeout(() => {
                setShowOfferModal(false);
                setOfferStatus({ loading: false, success: null, error: null });
            }, 2000);
        } catch (err) {
            setOfferStatus({ loading: false, success: null, error: err.message });
        }
    };

    return (
        <>
            <div className="bg-white rounded-[2rem] border border-slate-200 overflow-hidden flex flex-col transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 group">
                {/* Property Image / Slider */}
                <div className="h-56 w-full relative overflow-hidden group/slider z-0">
                    <img
                        key={currentImageUrl}
                        src={currentImageUrl}
                        alt={displayAddress}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        onError={(e) => { e.target.src = fallbackImage; }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 to-transparent opacity-60 pointer-events-none" />
                    
                    {hasPhotos && property.landPhotos.length > 1 && (
                        <>
                            <button onClick={prevImage} className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/30 hover:bg-black/60 text-white flex items-center justify-center opacity-0 group-hover/slider:opacity-100 transition-all z-20 text-xs">❮</button>
                            <button onClick={nextImage} className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/30 hover:bg-black/60 text-white flex items-center justify-center opacity-0 group-hover/slider:opacity-100 transition-all z-20 text-xs">❯</button>
                            <div className="absolute bottom-16 left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
                                {property.landPhotos.map((_, i) => (
                                    <div key={i} className={`w-1.5 h-1.5 rounded-full transition-all ${i === activeImageIdx ? 'bg-white scale-125' : 'bg-white/40'}`} />
                                ))}
                            </div>
                        </>
                    )}
                    
                    {/* Status Badge */}
                    <div className="absolute top-4 left-4 flex gap-2">
                        {property.isReserved ? (
                            <div className="bg-red-500/95 text-white text-[10px] font-black px-3 py-1.5 rounded-full backdrop-blur-md shadow-lg flex items-center gap-1.5 tracking-widest border border-white/20">
                                <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></span>
                                RESERVED
                            </div>
                        ) : (
                            <div className="bg-blue-600/95 text-white text-[10px] font-black px-3 py-1.5 rounded-full backdrop-blur-md shadow-lg flex items-center gap-1.5 tracking-widest border border-white/20">
                                <ShieldCheck className="w-3 h-3" />
                                VERIFIED
                            </div>
                        )}
                    </div>

                    <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
                         <div className="bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-xl border border-white/20 shadow-lg">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block leading-none mb-0.5">Price</span>
                            <span className="text-sm font-black text-[#1E3A5F]">{property.price} ETH</span>
                         </div>
                    </div>
                </div>

                <div className="p-7 flex flex-col flex-grow">
                    <div className="mb-4">
                        <h3 className="text-xl font-black text-[#1E3A5F] truncate leading-tight tracking-tight uppercase" title={displayAddress}>
                            {displayAddress}
                        </h3>
                        <p className="flex items-center text-xs font-bold text-slate-400 mt-1 uppercase tracking-tight">
                            <MapPin className="w-3.5 h-3.5 mr-1 text-red-400" /> {property.district || 'Verified Area'}
                        </p>
                    </div>

                    <div className="flex items-center gap-6 mb-6">
                        <div className="flex flex-col">
                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1 leading-none">Total Area</span>
                            <div className="flex items-center text-sm font-black text-slate-700">
                                <Ruler className="w-3.5 h-3.5 mr-1.5 text-blue-500" />
                                {property.area} {property.areaUnit ? property.areaUnit.replace('_', ' ') : 'sq ft'}
                            </div>
                        </div>
                    </div>

                    <div className="pt-5 border-t border-slate-50 flex items-center justify-between mt-auto">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 bg-slate-50 rounded-xl flex items-center justify-center font-black text-[#1E3A5F] border border-slate-100 text-sm">
                                {ownerName.charAt(0)}
                            </div>
                            <div className="flex flex-col leading-none">
                                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">Listed By</span>
                                <span className="text-xs font-bold text-slate-700">{ownerName}</span>
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 flex flex-col gap-2.5">
                        <Link
                            to={`/user-dashboard/property/${property._id}`}
                            className="w-full px-4 py-3 bg-[#1E3A5F] text-white text-xs font-black rounded-2xl hover:bg-[#1D4ED8] transition-all flex items-center justify-center gap-2 group/btn shadow-lg shadow-blue-900/5 uppercase tracking-widest"
                        >
                            View Record
                            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-1" />
                        </Link>
                        {isAuthenticated && !isOwner && !property.isReserved && (
                            <button
                                onClick={() => { setShowOfferModal(true); setOfferStatus({ loading: false, success: null, error: null }); }}
                                className="w-full px-4 py-3 bg-white border-2 border-slate-100 text-slate-600 text-xs font-black rounded-2xl hover:bg-blue-50 hover:border-blue-200 hover:text-[#1E3A5F] transition-all flex items-center justify-center gap-2 uppercase tracking-widest"
                            >
                                <MessageSquare className="w-3.5 h-3.5" />
                                Propose Offer
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Make an Offer Modal */}
            {showOfferModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#1E3A5F]/40 backdrop-blur-sm p-4 animate-in fade-in">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md border border-slate-200 overflow-hidden animate-in zoom-in-95">
                        {/* Header */}
                        <div className="flex items-center justify-between p-7 border-b border-slate-100">
                            <div>
                                <h3 className="text-lg font-black text-[#1E3A5F] uppercase tracking-tight">Propose Offer</h3>
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1 truncate max-w-xs">{displayAddress}</p>
                            </div>
                            <button onClick={() => setShowOfferModal(false)} className="p-2 hover:bg-slate-100 rounded-xl transition-all">
                                <X className="w-5 h-5 text-slate-400" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmitOffer} className="p-7 space-y-6">
                            <div className="bg-blue-50/50 border border-blue-100 rounded-2xl px-4 py-3.5 flex items-center justify-between">
                                <span className="text-[10px] font-black text-slate-500 uppercase">Valuation</span>
                                <span className="text-sm font-black text-[#1E3A5F]">{property.price} ETH</span>
                            </div>

                            <div className="space-y-2">
                                <label className="flex items-center text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
                                    <DollarSign className="w-3 h-3 mr-1" /> Your Offer (ETH)
                                </label>
                                <input
                                    type="number"
                                    step="0.0001"
                                    min="0.0001"
                                    value={offerPrice}
                                    onChange={e => setOfferPrice(e.target.value)}
                                    placeholder="e.g. 15.00"
                                    className="w-full border border-slate-200 rounded-2xl px-5 py-3.5 bg-slate-50 font-black text-slate-800 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="flex items-center text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
                                    <MessageSquare className="w-3 h-3 mr-1" /> Brief Note
                                </label>
                                <textarea
                                    rows={3}
                                    value={offerMessage}
                                    onChange={e => setOfferMessage(e.target.value)}
                                    placeholder="Terms or conditions..."
                                    className="w-full border border-slate-200 rounded-2xl px-5 py-3.5 bg-slate-50 font-semibold text-slate-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all resize-none"
                                    maxLength={500}
                                />
                            </div>

                            {offerStatus.error && (
                                <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-xs font-bold animate-in slide-in-from-top-1">{offerStatus.error}</div>
                            )}
                            {offerStatus.success && (
                                <div className="p-4 bg-green-50 border border-green-200 rounded-2xl text-green-700 text-xs font-bold animate-in slide-in-from-top-1">{offerStatus.success}</div>
                            )}

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowOfferModal(false)}
                                    className="flex-1 py-3.5 bg-slate-50 text-slate-600 text-xs font-black rounded-2xl hover:bg-slate-100 transition-all uppercase tracking-widest"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={offerStatus.loading || !!offerStatus.success}
                                    className="flex-1 py-3.5 bg-[#1E3A5F] hover:bg-[#1D4ED8] text-white text-xs font-black rounded-2xl transition-all disabled:opacity-50 shadow-lg shadow-blue-500/20 uppercase tracking-widest"
                                >
                                    {offerStatus.loading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : offerStatus.success ? 'Sent' : 'Submit Offer'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
};

export default PropertyCard;