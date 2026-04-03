import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, DollarSign, Ruler, FileText, CheckCircle, LinkIcon, ArrowLeft, Hash, ClipboardList, User, Mail, Phone, Loader2 } from 'lucide-react';
import { ethers } from 'ethers';
import marketplaceABI from  '../../abis/Marketplace.json';
import { useAuth } from '../../context/AuthContext';
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
    iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
});

const PropertyDetailsPage = () => {
    const { id } = useParams();
    const [property, setProperty] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [purchaseLoading, setPurchaseLoading] = useState(false);
    const [purchaseStatus, setPurchaseStatus] = useState('');
    const [userWallet, setUserWallet] = useState(null);

    useEffect(() => {
        const fetchPropertyDetails = async () => {
            try {
                const response = await fetch(`http://localhost:5000/api/properties/${id}`, {
                    credentials: 'include',
                });
                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.message || 'Failed to fetch property details');
                }
                const data = await response.json();
                setProperty(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchPropertyDetails();
        checkWalletConnection();
    }, [id]);

    const checkWalletConnection = async () => {
        if (window.ethereum) {
            try {
                const accounts = await window.ethereum.request({ method: 'eth_accounts' });
                if (accounts.length > 0) {
                    setUserWallet(accounts[0]);
                }
            } catch (error) {
                console.error('Error checking wallet connection:', error);
            }
        }
    };

    const connectWallet = async () => {
        if (!window.ethereum) {
            alert('Please install MetaMask to purchase properties');
            return;
        }

        try {
            const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
            setUserWallet(accounts[0]);
        } catch (error) {
            console.error('Error connecting wallet:', error);
            alert('Failed to connect wallet');
        }
    };

    const handlePurchase = async () => {
        if (!userWallet) {
            await connectWallet();
            return;
        }

        if (!property) return;

        setPurchaseLoading(true);
        setPurchaseStatus('Checking property listing on blockchain...');

        try {
            const provider = new ethers.BrowserProvider(window.ethereum);
            const signer = await provider.getSigner();
            const marketplaceContract = new ethers.Contract(
                import.meta.env.VITE_MARKETPLACE_ADDRESS,
                marketplaceABI.abi,
                signer
            );

            const listing = await marketplaceContract.listings(Number(property.tokenId));
            console.log('Listing info:', listing);

            if (!listing.active) {
                setPurchaseStatus('Purchase failed. Property is not listed on blockchain.');
                setPurchaseLoading(false);
                return;
            }

            const priceInWei = ethers.parseEther(property.price.toString());
            if (BigInt(listing.price) !== priceInWei) {
                setPurchaseStatus('Purchase failed. Price on blockchain does not match property price.');
                setPurchaseLoading(false);
                return;
            }

            setPurchaseStatus('Property is listed. Initiating purchase...');

            const tx = await marketplaceContract.buyProperty(Number(property.tokenId), {
                value: priceInWei
            });

            setPurchaseStatus('Transaction sent. Waiting for confirmation...');

            const receipt = await tx.wait();

            if (receipt.status === 1) {
                setPurchaseStatus('Purchase successful! Updating database...');

                const response = await fetch(`http://localhost:5000/api/properties/${property._id}/confirm-sale`, {
                    method: 'POST',
                    headers: { 
                        'Content-Type': 'application/json',
                    },
                    credentials: 'include',
                    body: JSON.stringify({ 
                        buyerWalletAddress: userWallet, 
                        transactionHash: tx.hash,
                    })
                });

                if (response.ok) {
                    const responseData = await response.json();
                    console.log('API Response data:', responseData);
                    setPurchaseStatus('Purchase completed successfully!');
                    
                    try {
                        const updatedResponse = await fetch(`http://localhost:5000/api/properties/${property._id}`, {
                            credentials: 'include',
                        });
                        if (updatedResponse.ok) {
                            const updatedProperty = await updatedResponse.json();
                            setProperty(updatedProperty);
                        }
                    } catch (refreshError) {
                        console.warn('Failed to refresh property data:', refreshError);
                    }
                } else {
                    const errorText = await response.text();
                    console.error('API Error response:', errorText);
                    setPurchaseStatus(`Blockchain transaction successful, but database update failed. Status: ${response.status}`);
                }
            } else {
                throw new Error('Transaction failed');
            }

        } catch (error) {
            console.error('Purchase error:', error);
            let errorMessage = 'Purchase failed. ';
            
            if (error.code === 4001) {
                errorMessage += 'Transaction was rejected by user.';
            } else if (error.message.includes('insufficient funds')) {
                errorMessage += 'Insufficient funds in wallet.';
            } else if (error.name === 'TypeError' && error.message.includes('fetch')) {
                errorMessage += 'Failed to connect to server. Please check if the backend is running.';
            } else {
                errorMessage += error.message || 'Unknown error occurred.';
            }
            
            setPurchaseStatus(errorMessage);
        } finally {
            setPurchaseLoading(false);
            setTimeout(() => setPurchaseStatus(''), 5000);
        }
    };

    const formatAddress = (prop) => {
        if (prop.address && prop.address.city) {
            return `${prop.address.street}, ${prop.address.city}, ${prop.address.state}, ${prop.address.zip}`;
        }
        return prop.propertyAddress;
    };
    
    const getDocumentsArray = (hashes) => {
        if (!hashes) return [];
        if (Array.isArray(hashes)) {
            return hashes.map((hash, index) => ({
                name: `Document ${index + 1}`,
                ipfsHash: hash,
                status: 'verified'
            }));
        }
        return Object.entries(hashes).map(([key, value]) => ({
            name: key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()),
            ipfsHash: value,
            status: 'verified'
        }));
    };

    if (loading) {
        return <div className="text-center py-12">Loading Property Details...</div>;
    }

    if (error) {
        return <div className="text-center py-12 text-red-600">Error: {error}</div>;
    }

    if (!property) {
        return <div className="text-center py-12">Property not found.</div>;
    }
    
    const documents = getDocumentsArray(property.documentHashes);

    return (
        <div className="w-full bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden mb-12">
            <div className="bg-gradient-to-br from-[#123962] to-[#101828] p-6 lg:p-10 relative overflow-hidden">
                <div className="absolute top-0 right-0 -mt-8 -mr-8 w-40 h-40 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
                <div className="absolute bottom-0 left-0 -mb-8 -ml-8 w-40 h-40 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
                
                <div className="relative z-10">
                    <Link 
                        to="/user-dashboard/browse-marketplace" 
                        className="inline-flex items-center text-blue-200 hover:text-white font-semibold mb-6 transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5 mr-2" />
                        Back to Browse
                    </Link>
                    <div className="mt-2 text-white">
                        <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight mb-3">
                            {property.propertyAddress}
                        </h1>
                        <p className="flex items-center text-lg text-blue-200">
                            <MapPin className="w-5 h-5 mr-2" />
                            {formatAddress(property)}
                        </p>
                    </div>
                </div>
            </div>

            <div className="p-6 lg:p-10">

            <div className="relative -mt-20 z-20 mb-10 mx-6 lg:mx-10 rounded-2xl overflow-hidden shadow-2xl border-4 border-white">
                <img 
                    src={property.image || "/land-image-01.jpg"} 
                    alt={property.propertyAddress} 
                    className="w-full h-[400px] object-cover transition-transform duration-700 hover:scale-105" 
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 px-6 lg:px-10">
                <div className="lg:col-span-2 space-y-8">
                    <div className="p-8 bg-blue-50/50 rounded-3xl border border-blue-100">
                        <h2 className="text-2xl font-extrabold text-gray-900 mb-6">Property Overview</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                            <span className="flex items-center text-2xl font-bold text-green-600">
                                <DollarSign className="w-6 h-6 mr-2" /> {property.price || 'N/A'} ETH
                            </span>
                            <span className="flex items-center text-lg text-gray-600">
                                <Ruler className="w-5 h-5 mr-2" /> {property.area || 'N/A'} {property.areaUnit || 'sq m'}
                            </span>
                        </div>
                        <p className="text-gray-700 leading-relaxed">{property.description || 'No description available.'}</p>
                    </div>

                    {property.latitude && property.longitude && (
                        <div className="p-8 bg-white rounded-3xl border border-gray-100 shadow-sm">
                            <h2 className="text-xl font-extrabold text-gray-900 mb-6 flex items-center">
                                <span className="p-2 bg-red-100 rounded-xl mr-3"><MapPin className="w-5 h-5 text-red-600" /></span>
                                Location Map
                            </h2>
                            <div className="h-96 w-full rounded-2xl overflow-hidden border border-gray-100 relative z-0 shadow-inner">
                                <MapContainer
                                    center={[Number(property.latitude), Number(property.longitude)]}
                                    zoom={16}
                                    scrollWheelZoom={true}
                                    style={{ height: "100%", width: "100%", zIndex: 0 }}
                                >
                                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                                    <Marker position={[Number(property.latitude), Number(property.longitude)]} />
                                </MapContainer>
                            </div>
                        </div>
                    )}

                    <div className="p-8 bg-white rounded-3xl border border-gray-100 shadow-sm">
                        <h2 className="text-xl font-extrabold text-gray-900 mb-6 flex items-center">
                            <span className="p-2 bg-indigo-100 rounded-xl mr-3"><Hash className="w-5 h-5 text-indigo-600" /></span>
                            Technical Details
                        </h2>
                        <ul className="space-y-3 text-gray-700">
                            <li className="flex items-center">
                                <Hash className="w-5 h-5 mr-3 text-gray-500" />
                                <span className="font-semibold mr-2">Property ID:</span>
                                <span>{property.propertyId || 'N/A'}</span>
                            </li>
                            <li className="flex items-center">
                                <ClipboardList className="w-5 h-5 mr-3 text-gray-500" />
                                <span className="font-semibold mr-2">Survey No:</span>
                                <span>{property.surveyNumber || 'N/A'}</span>
                            </li>
                            <li className="flex items-center">
                                <MapPin className="w-5 h-5 mr-3 text-gray-500" />
                                <span className="font-semibold mr-2">District:</span>
                                <span>{property.district || 'N/A'}</span>
                            </li>
                            <li className="flex items-center">
                                <MapPin className="w-5 h-5 mr-3 text-gray-500" />
                                <span className="font-semibold mr-2">Full Address:</span>
                                <span>{formatAddress(property)}</span>
                            </li>
                        </ul>
                    </div>

                    <div className="p-8 bg-white rounded-3xl border border-gray-100 shadow-sm">
                        <h2 className="text-xl font-extrabold text-gray-900 mb-6 flex items-center">
                            <span className="p-2 bg-blue-100 rounded-xl mr-3"><FileText className="w-5 h-5 text-blue-600" /></span>
                            Verifiable Documents
                        </h2>

                        {documents.length > 0 ? (
                            <ul className="space-y-4">
                                {documents[0] && (
                                    <li className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                        <span className="font-semibold text-gray-700 flex items-center">
                                            <CheckCircle className="w-5 h-5 mr-2 text-purple-500" /> Mother Deed
                                        </span>
                                        <a
                                            href={`https://ipfs.io/ipfs/${documents[0].ipfsHash}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center text-blue-600 hover:underline"
                                        >
                                            View on IPFS <LinkIcon className="w-4 h-4 ml-1" />
                                        </a>
                                    </li>
                                )}

                                {documents[1] && (
                                    <li className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                        <span className="font-semibold text-gray-700 flex items-center">
                                            <CheckCircle className="w-5 h-5 mr-2 text-orange-500" /> Encumbrance Certificate
                                        </span>
                                        <a
                                            href={`https://ipfs.io/ipfs/${documents[1].ipfsHash}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center text-blue-600 hover:underline"
                                        >
                                            View on IPFS <LinkIcon className="w-4 h-4 ml-1" />
                                        </a>
                                    </li>
                                )}
                            </ul>
                        ) : (
                            <p className="text-gray-500">No documents available</p>
                        )}
                    </div>
                </div>

                <div className="space-y-8">
                    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full blur-3xl -mr-10 -mt-10 transition-transform group-hover:scale-150 duration-700"></div>
                        <h2 className="text-xl font-extrabold text-gray-900 mb-6 flex items-center relative z-10">
                            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center mr-4">
                                <User className="w-5 h-5 text-blue-600" />
                            </div>
                            Owner Profile
                        </h2>
                        <div className="space-y-3 text-gray-700">
                            <div className="flex items-center">
                                <User className="w-5 h-5 mr-3 text-gray-500" />
                                <span className="font-semibold mr-2">Name:</span>
                                <span>{property.owner?.name || property.ownerName || 'N/A'}</span>
                            </div>
                            {property.owner?.email && (
                                <div className="flex items-center">
                                    <Mail className="w-5 h-5 mr-3 text-gray-500" />
                                    <span className="font-semibold mr-2">Email:</span>
                                    <span>{property.owner.email}</span>
                                </div>
                            )}
                            {property.owner?.phone && (
                                <div className="flex items-center">
                                    <Phone className="w-5 h-5 mr-3 text-gray-500" />
                                    <span className="font-semibold mr-2">Phone:</span>
                                    <span>{property.owner.phone}</span>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100">
                        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Timeline</h3>
                        <div className="space-y-2 text-sm text-gray-600">
                            <div className="flex justify-between">
                                <span>Listed:</span>
                                <span>{new Date(property.createdAt).toLocaleDateString()}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Updated:</span>
                                <span>{new Date(property.updatedAt).toLocaleDateString()}</span>
                            </div>
                        </div>
                    </div>

                    <div className="p-8 bg-white rounded-3xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.1)] border border-gray-100 border-t-blue-500 border-t-4">
                        <h2 className="text-xl font-extrabold text-gray-900 mb-6">Actions</h2>
                        
                        {!userWallet && (
                            <div className="p-4 bg-yellow-50/50 border border-yellow-200 rounded-2xl mb-4">
                                <p className="text-yellow-800 text-sm font-medium">Connect your wallet to purchase this property.</p>
                            </div>
                        )}

                        {userWallet && (
                            <div className="p-4 bg-green-50/50 border border-green-200 rounded-2xl mb-4">
                                <p className="text-green-800 text-sm font-medium flex items-center">
                                    <CheckCircle className="w-4 h-4 mr-2" />
                                    Wallet: <span className="font-bold ml-1">{userWallet.slice(0, 6)}...{userWallet.slice(-4)}</span>
                                </p>
                            </div>
                        )}

                        {purchaseStatus && (
                            <div className={`p-4 rounded-2xl mb-4 font-medium text-sm animate-in fade-in ${
                                purchaseStatus.includes('successful') || purchaseStatus.includes('completed') 
                                    ? 'bg-green-50 border border-green-200 text-green-800'
                                    : purchaseStatus.includes('failed') || purchaseStatus.includes('error')
                                    ? 'bg-red-50 border border-red-200 text-red-800'
                                    : 'bg-blue-50 border border-blue-200 text-blue-800'
                            }`}>
                                <p>{purchaseStatus}</p>
                            </div>
                        )}

                        {property.status === 'listed_for_sale' ? (
                            <button 
                                onClick={handlePurchase}
                                disabled={purchaseLoading}
                                className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl hover:from-blue-700 hover:to-indigo-700 font-extrabold text-lg transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                            >
                                {purchaseLoading ? (
                                    <>
                                        <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                                        Processing Transaction...
                                    </>
                                ) : userWallet ? (
                                    `Purchase for ${property.price} ETH`
                                ) : (
                                    'Connect Wallet to Purchase'
                                )}
                            </button>
                        ) : property.status === 'sold' ? (
                            <div className="w-full py-4 bg-gray-100 text-gray-500 rounded-2xl font-extrabold text-lg text-center border-2 border-gray-200">
                                Property Sold
                            </div>
                        ) : (
                            <div className="w-full py-4 bg-gray-100 text-gray-500 rounded-2xl font-extrabold text-lg text-center border-2 border-gray-200">
                                Not Available for Purchase
                            </div>
                        )}
                    </div>
                </div>
            </div>
            </div>
        </div>
    );
};

export default PropertyDetailsPage;