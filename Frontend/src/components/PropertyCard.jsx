import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, DollarSign, Ruler, CircleUser, X, MessageSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const PropertyCard = ({ property }) => {
    const { user, isAuthenticated } = useAuth();
    const [showOfferModal, setShowOfferModal] = useState(false);
    const [offerPrice, setOfferPrice] = useState('');
    const [offerMessage, setOfferMessage] = useState('');
    const [offerStatus, setOfferStatus] = useState({ loading: false, success: null, error: null });

    if (!property) return null;

    const ownerName = property?.owner?.name || 'N/A';
    const ownerEmail = property?.owner?.email || 'N/A';
    const displayAddress = `${property.propertyAddress}${property.district ? `, ${property.district}` : ''}`;
    const fallbackImage = 'https://placehold.co/800x400/e2e8f0/64748b?text=No+Image';

    // Don't show "Make Offer" to the property owner themselves
    const isOwner = user && property?.owner?._id && user._id === property.owner._id.toString();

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
            <div className="bg-white rounded-xl shadow-lg overflow-hidden flex flex-col transition-all duration-300 hover:shadow-2xl hover:-translate-y-1">
                {/* Property Image */}
                <div className="h-48 w-full">
                    <img
                        src={property.image || fallbackImage}
                        alt={displayAddress || 'Property Image'}
                        className="w-full h-full object-cover"
                        onError={(e) => { e.target.src = fallbackImage; }}
                    />
                </div>

                <div className="p-6 flex flex-col flex-grow">
                    <h3 className="text-2xl font-bold text-gray-900 truncate mb-2" title={displayAddress}>
                        {displayAddress}
                    </h3>

                    <div className="flex items-center justify-between mb-4 text-gray-700">
                        <p className="flex items-center text-xl font-semibold text-green-600">
                            <DollarSign className="w-5 h-5 mr-1.5" />
                            {property.price} ETH
                        </p>
                        <p className="flex items-center text-md">
                            <Ruler className="w-5 h-5 mr-1.5" />
                            {property.area} {property.areaUnit ? property.areaUnit.replace('_', ' ') : 'sq m'}
                        </p>
                    </div>

                    <hr className="my-4" />

                    <div className="mb-5">
                        <h4 className="text-sm font-semibold text-gray-500 mb-2">OWNED BY</h4>
                        <div className="flex items-center space-x-3">
                            <CircleUser className="w-10 h-10 text-gray-400" />
                            <div>
                                <p className="font-bold text-gray-800">{ownerName}</p>
                                <p className="text-sm text-gray-500">{ownerEmail}</p>
                            </div>
                        </div>
                    </div>

                    <div className="mt-auto flex flex-col gap-2">
                        <Link
                            to={`/user-dashboard/property/${property._id}`}
                            className="w-full px-4 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-colors block text-center"
                        >
                            View Details
                        </Link>
                        {isAuthenticated && !isOwner && (
                            <button
                                onClick={() => { setShowOfferModal(true); setOfferStatus({ loading: false, success: null, error: null }); }}
                                className="w-full px-4 py-3 bg-white border-2 border-blue-600 text-blue-600 font-bold rounded-lg hover:bg-blue-50 transition-colors flex items-center justify-center gap-2"
                            >
                                <MessageSquare className="w-4 h-4" />
                                Make an Offer
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Make an Offer Modal */}
            {showOfferModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
                        {/* Header */}
                        <div className="flex items-center justify-between p-6 border-b">
                            <div>
                                <h3 className="text-xl font-bold text-gray-900">Make an Offer</h3>
                                <p className="text-sm text-gray-500 mt-0.5 truncate max-w-xs">{displayAddress}</p>
                            </div>
                            <button onClick={() => setShowOfferModal(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                                <X className="w-5 h-5 text-gray-500" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmitOffer} className="p-6 space-y-4">
                            {/* Asking price reference */}
                            <div className="bg-blue-50 rounded-lg px-4 py-3 text-sm text-blue-700 font-medium">
                                Asking price: <span className="font-bold">{property.price} ETH</span>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Your Offer Price (ETH)</label>
                                <input
                                    type="number"
                                    step="0.0001"
                                    min="0.0001"
                                    value={offerPrice}
                                    onChange={e => setOfferPrice(e.target.value)}
                                    placeholder="e.g. 1.5"
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Message (optional)</label>
                                <textarea
                                    rows={3}
                                    value={offerMessage}
                                    onChange={e => setOfferMessage(e.target.value)}
                                    placeholder="Add a note to the seller..."
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 transition resize-none"
                                    maxLength={500}
                                />
                            </div>

                            {offerStatus.error && (
                                <div className="bg-red-50 text-red-700 text-sm rounded-lg px-4 py-3">{offerStatus.error}</div>
                            )}
                            {offerStatus.success && (
                                <div className="bg-green-50 text-green-700 text-sm rounded-lg px-4 py-3">{offerStatus.success}</div>
                            )}

                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowOfferModal(false)}
                                    className="flex-1 py-2.5 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={offerStatus.loading || !!offerStatus.success}
                                    className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors disabled:opacity-60"
                                >
                                    {offerStatus.loading ? 'Submitting...' : offerStatus.success ? 'Sent ✓' : 'Submit Offer'}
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