import React, { useState, useEffect } from 'react';
import { Search, Building2, Filter, Loader2, AlertCircle } from 'lucide-react';
import PropertyCard from '../../components/PropertyCard'; 

const MarketplaceBrowse = () => {
    const [properties, setProperties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchMarketplaceProperties = async () => {
            try {
                const response = await fetch('http://localhost:5000/api/properties/marketplace', {
                    credentials: 'include',
                });

                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}: Failed to fetch properties`);
                }

                const data = await response.json();
                setProperties(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchMarketplaceProperties();
    }, []);

    return (
        <div className="space-y-10">
            {/* Professional Page Header */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-2 border-b border-slate-100">
                <div className="flex items-center gap-4 text-center md:text-left">
                    <div className="w-12 h-12 bg-blue-50 border border-blue-200 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm">
                        <Building2 className="w-6 h-6 text-[#1E3A5F]" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-[#1E3A5F] tracking-tight uppercase">Public Marketplace</h1>
                        <p className="text-slate-500 text-sm font-semibold italic">Discover and invest in verified property records.</p>
                    </div>
                </div>
                
                {/* Search / Filter Placeholder UI */}
                <div className="flex items-center gap-2 w-full md:w-auto">
                   <div className="relative flex-1 md:w-64">
                       <input 
                        type="text" 
                        placeholder="Search district or PID..." 
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                       />
                       <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                   </div>
                   <button className="p-2.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors shadow-sm">
                       <Filter className="w-4 h-4 text-slate-400" />
                   </button>
                </div>
            </div>

            {loading ? (
                <div className="flex flex-col items-center justify-center py-20 space-y-4">
                    <Loader2 className="w-10 h-10 text-[#1E3A5F] animate-spin" />
                    <p className="text-slate-500 font-black text-xs uppercase tracking-widest">Querying Property Registry...</p>
                </div>
            ) : error ? (
                <div className="flex flex-col items-center justify-center py-20 bg-red-50 rounded-3xl border border-red-100 p-8">
                    <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
                    <p className="text-red-700 font-bold">Network synchronization error: {error}</p>
                </div>
            ) : properties.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 bg-slate-50 rounded-3xl border border-dotted border-slate-200 p-8">
                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-4 shadow-sm">
                        <Building2 className="w-8 h-8 text-slate-300" />
                    </div>
                    <p className="text-slate-500 font-bold">No verified properties are currently listed for public sale.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-12">
                    {properties.map(property => (
                        <PropertyCard key={property?._id} property={property} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default MarketplaceBrowse;