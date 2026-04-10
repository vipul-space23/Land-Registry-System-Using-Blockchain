import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { ethers } from "ethers";
import MarketplaceABI from "../../abis/Marketplace.json";
import { Activity, Wallet, ArrowUpRight, CheckCircle, Hourglass, AlertCircle, Loader2, ExternalLink, Calendar, Users, DollarSign, History, ShoppingCart, Tag, Download } from "lucide-react";

/**
 * TransactionsPage - Professional Government-Grade Audit Dashboard
 * Displays blockchain settlements, escrow status, and full transaction history.
 */
const TransactionsPage = () => {
    const { isAuthenticated } = useAuth();
    const [pendingBalance, setPendingBalance] = useState("0");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [currentOffers, setCurrentOffers] = useState([]);
    const [activeTab, setActiveTab] = useState('current');
    const [isWithdrawing, setIsWithdrawing] = useState(false);

    useEffect(() => {
        if (!isAuthenticated) {
            setLoading(false);
            return;
        }

        const loadDashboardData = async () => {
            setLoading(true);
            setError(null);
            
            try {
                if (typeof window.ethereum === 'undefined') {
                    throw new Error("No Web3 wallet detected. Please install MetaMask to view audited transaction data.");
                }

                // Use the BrowserProvider
                const provider = new ethers.BrowserProvider(window.ethereum);
                const signer = await provider.getSigner();
                const walletAddress = await signer.getAddress();

                const marketplace = new ethers.Contract(
                    import.meta.env.VITE_MARKETPLACE_ADDRESS,
                    MarketplaceABI.abi,
                    provider
                );

                // 1. Fetch Withdrawal Proceeds
                try {
                    const balance = await marketplace.pendingWithdrawals(walletAddress);
                    setPendingBalance(ethers.formatEther(balance));
                } catch (err) {
                    console.warn("Could not fetch pending withdrawals", err);
                }

                // 2. Fetch On-Chain History (Sales & Purchases)
                try {
                    // Filter where user is the Seller (Index 2 in PropertySold)
                    const saleFilter = marketplace.filters.PropertySold(null, null, walletAddress);
                    // Filter where user is the Buyer (Index 1 in PropertySold)
                    const purchaseFilter = marketplace.filters.PropertySold(null, walletAddress, null);

                    // Fetching from block 0 for robustness in development (Ganache)
                    const [saleEvents, purchaseEvents] = await Promise.all([
                        marketplace.queryFilter(saleFilter, 0),
                        marketplace.queryFilter(purchaseFilter, 0)
                    ]);
                    
                    const sanitizedSales = saleEvents.map(ev => ({
                        tokenId: ev.args[0]?.toString() || "Unknown",
                        counterparty: ev.args[1] || "Unknown",
                        price: ethers.formatEther(ev.args[3] || 0),
                        transactionHash: ev.transactionHash,
                        blockNumber: ev.blockNumber,
                        type: 'sale'
                    }));

                    const sanitizedPurchases = purchaseEvents.map(ev => ({
                        tokenId: ev.args[0]?.toString() || "Unknown",
                        counterparty: ev.args[2] || "Unknown",
                        price: ethers.formatEther(ev.args[3] || 0),
                        transactionHash: ev.transactionHash,
                        blockNumber: ev.blockNumber,
                        type: 'purchase'
                    }));

                    const allTransactions = [...sanitizedSales, ...sanitizedPurchases]
                        .sort((a, b) => b.blockNumber - a.blockNumber);
                    
                    setTransactions(allTransactions);
                } catch (err) {
                    console.warn("Could not fetch transaction history", err);
                }

                // 3. Fetch Pending Proposals from Backend
                try {
                    const response = await fetch(`http://localhost:5000/api/requests/pending-offers/${walletAddress}`, {
                        credentials: 'include',
                    });
                    if (response.ok) {
                        const apiOffers = await response.json();
                        setCurrentOffers(Array.isArray(apiOffers) ? apiOffers : []);
                    }
                } catch (err) {
                    console.warn("Could not fetch pending offers from backend", err);
                }

            } catch (err) {
                console.error("Dashboard Load Error:", err);
                setError(err.message || "Failed to synchronize with blockchain network.");
            } finally {
                setLoading(false);
            }
        };

        loadDashboardData();
    }, [isAuthenticated]);

    const handleWithdraw = async () => {
        // Double check balance before proceeding to prevent unnecessary reverts
        if (isWithdrawing || pendingBalance === "0") return;
        
        setIsWithdrawing(true);
        setError(null);
        setSuccess(null);

        try {
            const provider = new ethers.BrowserProvider(window.ethereum);
            const signer = await provider.getSigner();
            const marketplace = new ethers.Contract(
                import.meta.env.VITE_MARKETPLACE_ADDRESS,
                MarketplaceABI.abi,
                signer
            );

            // Double check on contract level just in case UI balance is stale
            const currentBalance = await marketplace.pendingWithdrawals(await signer.getAddress());
            if (currentBalance === 0n) {
                 setSuccess("Withdrawal complete. Your current receivable balance is 0.");
                 setPendingBalance("0");
                 setIsWithdrawing(false);
                 return;
            }

            const tx = await marketplace.withdrawProceeds();
            await tx.wait();

            setSuccess("Economic settlement finalized. Funds transferred to your primary wallet.");
            setPendingBalance("0");
        } catch (err) {
            console.error("Withdraw Error:", err);
            // Don't show technical revert errors if it's just a 0 balance issue
            if (err.message.includes("no funds") || err.message.includes("execution reverted")) {
                setPendingBalance("0");
                setSuccess("All eligible funds have already been withdrawn.");
            } else {
                setError(err.reason || err.message || "Withdrawal operation failed.");
            }
        } finally {
            setIsWithdrawing(false);
        }
    };

    if (loading) return (
        <div className="flex flex-col items-center justify-center py-32 space-y-4">
            <Loader2 className="w-12 h-12 text-[#1E3A5F] animate-spin" />
            <p className="text-slate-400 font-black text-xs uppercase tracking-[0.3em]">Auditing Ledger...</p>
        </div>
    );

    if (error) return (
        <div className="py-20 px-8 max-w-2xl mx-auto text-center">
            <div className="w-20 h-20 bg-red-50 border border-red-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
                <AlertCircle className="w-10 h-10 text-red-500" />
            </div>
            <h2 className="text-2xl font-black text-[#1E3A5F] mb-3 uppercase tracking-tight">Audit Synchronisation Error</h2>
            <p className="text-slate-500 font-semibold mb-8 italic">{error}</p>
            <button 
                onClick={() => window.location.reload()}
                className="px-8 py-3 bg-[#1E3A5F] text-white font-black rounded-xl uppercase tracking-widest text-xs hover:bg-blue-700 transition-all"
            >
                Retry Ledger Audit
            </button>
        </div>
    );

    return (
        <div className="space-y-12">
            {/* Header */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-2 border-b border-slate-100">
                <div className="flex items-center gap-4 text-center md:text-left">
                    <div className="w-12 h-12 bg-blue-50 border border-blue-200 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm">
                        <Activity className="w-6 h-6 text-[#1E3A5F]" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-[#1E3A5F] tracking-tight uppercase">Ledger Settlement Audit</h1>
                        <p className="text-slate-500 text-sm font-semibold italic">Cryptographically verified transactional history and active escrow status.</p>
                    </div>
                </div>
                {success && (
                    <div className="flex items-center gap-2 px-4 py-2 bg-green-50 border border-green-200 rounded-full text-green-700 text-[10px] font-black uppercase tracking-widest animate-in fade-in slide-in-from-right-4">
                        <CheckCircle className="w-4 h-4" /> {success}
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Tables Section */}
                <div className="lg:col-span-2 space-y-10">
                    <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
                        <div className="flex border-b border-slate-100">
                            <button
                                onClick={() => setActiveTab('current')}
                                className={`flex-1 py-6 text-[10px] font-black uppercase tracking-[0.2em] transition-all ${activeTab === 'current' ? 'text-[#1E3A5F] border-b-2 border-[#1E3A5F] bg-slate-50/50' : 'text-slate-400 hover:text-slate-600'}`}
                            >
                                Active Escrows ({currentOffers.length})
                            </button>
                            <button
                                onClick={() => setActiveTab('completed')}
                                className={`flex-1 py-6 text-[10px] font-black uppercase tracking-[0.2em] transition-all ${activeTab === 'completed' ? 'text-[#1E3A5F] border-b-2 border-[#1E3A5F] bg-slate-50/50' : 'text-slate-400 hover:text-slate-600'}`}
                            >
                                Completed Transactions ({transactions.length})
                            </button>
                        </div>

                        <div className="p-0">
                            {activeTab === 'current' ? (
                                <div className="overflow-x-auto">
                                    {currentOffers.length === 0 ? (
                                        <div className="py-24 text-center">
                                            <Hourglass className="w-10 h-10 text-slate-100 mx-auto mb-4" />
                                            <p className="text-slate-300 font-black text-[10px] uppercase tracking-[0.2em]">Zero Active Escrow Records Found</p>
                                        </div>
                                    ) : (
                                        <table className="min-w-full">
                                            <thead className="bg-slate-50/50">
                                                <tr>
                                                    {['Asset', 'Context', 'Counterparty', 'Escrow Value', 'Status'].map(h => (
                                                        <th key={h} className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">{h}</th>
                                                    ))}
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100">
                                                {currentOffers.map((offer, i) => (
                                                    <tr key={i} className="hover:bg-blue-50/30 transition-colors group">
                                                        <td className="px-8 py-6">
                                                            <p className="text-xs font-black text-[#1E3A5F] uppercase tracking-tight">#{offer.tokenId || 'N/A'}</p>
                                                        </td>
                                                        <td className="px-8 py-6">
                                                             <div className={`inline-flex items-center gap-1.5 px-3 py-1 text-[9px] font-black uppercase tracking-widest rounded-full border ${offer.type === 'Buying' ? 'bg-blue-50 text-blue-700 border-blue-100' : 'bg-green-50 text-green-700 border-green-100'}`}>
                                                                {offer.type === 'Buying' ? <ShoppingCart className="w-3 h-3" /> : <Tag className="w-3 h-3" />}
                                                                {offer.type}
                                                            </div>
                                                        </td>
                                                        <td className="px-8 py-6">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-8 h-8 bg-slate-100 rounded-xl flex items-center justify-center text-[10px] font-black text-slate-500 border border-slate-200">
                                                                    {(offer.buyer?.name || 'U')[0]}
                                                                </div>
                                                                <span className="text-xs font-bold text-slate-700">{offer.buyer?.name || 'Verified Citizen'}</span>
                                                            </div>
                                                        </td>
                                                        <td className="px-8 py-6">
                                                            <p className="text-sm font-black text-green-600 tracking-tight">{offer.offerAmount || '0.00'} ETH</p>
                                                        </td>
                                                        <td className="px-8 py-6">
                                                            <div className="inline-flex items-center gap-2 px-3 py-1 bg-yellow-50 text-yellow-700 border border-yellow-200 text-[9px] font-black uppercase tracking-widest rounded-full">
                                                                <Hourglass className="w-3 h-3 animate-pulse" />
                                                                Settlement Pending
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    )}
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                     {transactions.length === 0 ? (
                                        <div className="py-24 text-center">
                                            <History className="w-10 h-10 text-slate-100 mx-auto mb-4" />
                                            <p className="text-slate-300 font-black text-[10px] uppercase tracking-[0.2em]">Zero Historical Transactions Identified</p>
                                        </div>
                                    ) : (
                                        <table className="min-w-full">
                                            <thead className="bg-slate-50/50">
                                                <tr>
                                                    {['Asset', 'Type', 'Stakeholder', 'Settlement', 'Verification'].map(h => (
                                                        <th key={h} className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">{h}</th>
                                                    ))}
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100">
                                                {transactions.map((tx, i) => (
                                                    <tr key={i} className="hover:bg-blue-50/30 transition-colors group">
                                                        <td className="px-8 py-6">
                                                            <p className="text-xs font-black text-[#1E3A5F] uppercase tracking-tight">#{tx.tokenId}</p>
                                                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">Block {tx.blockNumber}</p>
                                                        </td>
                                                        <td className="px-8 py-6">
                                                            {tx.type === 'sale' ? (
                                                                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-700 border border-green-100 text-[9px] font-black uppercase tracking-widest rounded-full">
                                                                    <Tag className="w-3 h-3" /> Sale
                                                                </div>
                                                            ) : (
                                                                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-700 border border-blue-100 text-[9px] font-black uppercase tracking-widest rounded-full">
                                                                    <ShoppingCart className="w-3 h-3" /> Purchase
                                                                </div>
                                                            )}
                                                        </td>
                                                        <td className="px-8 py-6">
                                                            <p className="text-xs font-bold text-slate-500 font-mono truncate max-w-[120px]" title={tx.counterparty}>
                                                                {tx.counterparty.slice(0, 12)}...
                                                            </p>
                                                        </td>
                                                        <td className="px-8 py-6">
                                                            <p className={`text-sm font-black tracking-tight ${tx.type === 'sale' ? 'text-green-600' : 'text-blue-600'}`}>
                                                                {tx.type === 'sale' ? '+' : '-'}{tx.price} ETH
                                                            </p>
                                                        </td>
                                                        <td className="px-8 py-6 text-center">
                                                            <a href={`https://etherscan.io/tx/${tx.transactionHash}`} target="_blank" rel="noopener noreferrer" className="p-3 bg-slate-50 hover:bg-[#1E3A5F] hover:text-white rounded-2xl transition-all inline-block border border-slate-100 shadow-sm">
                                                                <ExternalLink className="w-4 h-4" />
                                                            </a>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Economic Sidebar */}
                <div className="space-y-10">
                    <div className="bg-[#1E3A5F] rounded-[2rem] p-8 text-white shadow-2xl shadow-blue-900/20 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full blur-3xl -mr-24 -mt-24" />
                        <h3 className="text-[10px] font-black text-blue-200 uppercase tracking-[0.3em] mb-8 relative z-10">Registry Liquidity</h3>
                        
                        <div className="relative z-10 space-y-8">
                            <div className="flex items-end justify-between">
                                <div>
                                    <p className="text-5xl font-black tracking-tighter">{pendingBalance} <span className="text-lg font-bold text-blue-200/60 uppercase">ETH</span></p>
                                    <p className="text-[10px] font-black text-blue-200/40 uppercase tracking-[0.2em] mt-2">Receivable Settlement</p>
                                </div>
                                <div className="p-4 bg-white/10 rounded-3xl border border-white/10">
                                     <Download className="w-8 h-8 text-blue-200" />
                                </div>
                            </div>

                            <button
                                onClick={handleWithdraw}
                                disabled={pendingBalance === "0" || isWithdrawing}
                                className="w-full py-5 bg-white text-[#1E3A5F] rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-blue-50 transition-all shadow-xl flex items-center justify-center gap-3 group disabled:opacity-30 disabled:cursor-not-allowed"
                            >
                                {isWithdrawing ? <Loader2 className="w-5 h-5 animate-spin" /> : <ArrowUpRight className="w-5 h-5 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />}
                                Withdraw Funds
                            </button>
                            
                            <p className="text-[9px] font-bold text-blue-200/30 text-center uppercase tracking-widest leading-relaxed"> Registry assets are cryptographically protected in the smart contract until wallet withdrawal. </p>
                        </div>
                    </div>

                    <div className="bg-white rounded-[2rem] border border-slate-200 p-8 space-y-10 shadow-sm">
                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                            <History className="w-4 h-4" /> Activity Analysis
                        </h3>

                        <div className="space-y-8">
                            <div className="flex items-center justify-between group">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-blue-50 text-[#1E3A5F] rounded-2xl group-hover:bg-[#1E3A5F] group-hover:text-white transition-colors"><ShoppingCart className="w-5 h-5" /></div>
                                    <span className="text-xs font-black text-slate-500 uppercase tracking-tight">Acquisitions</span>
                                </div>
                                <span className="text-xl font-black text-[#1E3A5F] italic">
                                    {transactions.filter(t => t.type === 'purchase').length}
                                </span>
                            </div>

                            <div className="flex items-center justify-between group">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-green-50 text-green-600 rounded-2xl group-hover:bg-green-600 group-hover:text-white transition-colors"><Tag className="w-5 h-5" /></div>
                                    <span className="text-xs font-black text-slate-500 uppercase tracking-tight">Disposals</span>
                                </div>
                                <span className="text-xl font-black text-[#1E3A5F] italic">
                                    {transactions.filter(t => t.type === 'sale').length}
                                </span>
                            </div>

                            <div className="flex items-center justify-between group">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-yellow-50 text-yellow-600 rounded-2xl group-hover:bg-yellow-600 group-hover:text-white transition-colors"><DollarSign className="w-5 h-5" /></div>
                                    <span className="text-xs font-black text-slate-500 uppercase tracking-tight">Net Volume</span>
                                </div>
                                <span className="text-sm font-black text-[#1E3A5F] uppercase tracking-widest">
                                    {transactions.reduce((sum, t) => sum + (t.type === 'sale' ? parseFloat(t.price) : -parseFloat(t.price)), 0).toFixed(3)} ETH
                                </span>
                            </div>
                        </div>

                        <div className="pt-8 border-t border-slate-50">
                            <div className="p-5 bg-slate-50 rounded-3xl border border-dotted border-slate-200">
                                <p className="text-[10px] italic text-slate-400 font-bold text-center leading-relaxed uppercase tracking-tighter">
                                    All financial audits are performed in real-time against the public Ethereum ledger.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TransactionsPage;