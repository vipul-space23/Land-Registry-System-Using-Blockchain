import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { LogIn } from 'lucide-react';

export default function LoginPage() {
    const [form, setForm] = useState({ email: "", password: "" });
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);


    const navigate = useNavigate();
    const { login, isAuthenticated, user } = useAuth();

    const GANACHE_CHAIN_ID = "0x539"; // 1337 in hex

useEffect(() => {
    if (isAuthenticated && user?.role) {
        const roleLower = user.role.toLowerCase();

        if (roleLower === "user") {
            navigate("/user-dashboard/profile", { replace: true });
        } else if (roleLower === "verifier" || roleLower === "ldr officer") {
            navigate("/ldr-dashboard", { replace: true });
        } else {
            navigate("/user-dashboard/profile", { replace: true });
        }
    }
}, [isAuthenticated, user, navigate]);




    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    // Email/password login
    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setLoading(true);
        try {
            const res = await fetch("http://localhost:5000/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(form),
            });
            const data = await res.json();
            if (res.ok) {
                login(data); // save user in AuthContext
            } else {
                setMessage(data.message || "Login failed");
            }
        } catch (error) {
            console.error("Login error:", error);
            setMessage("Server not reachable");
        } finally {
            setLoading(false);
        }
    };

    // MetaMask login
    // Alternative approach - replace the handleWalletLogin function
const handleWalletLogin = async () => {
    if (!window.ethereum) {
        setMessage("Please install MetaMask!");
        return;
    }

    try {
        setLoading(true);
        setMessage("Opening MetaMask...");

        // Method 1: Try wallet_requestPermissions first (forces account selection)
        try {
            const permissions = await window.ethereum.request({
                method: "wallet_requestPermissions",
                params: [
                    {
                        eth_accounts: {}
                    }
                ]
            });

            // After permission is granted, get the accounts
            const accounts = await window.ethereum.request({ method: "eth_accounts" });
            
            if (accounts && accounts.length > 0) {
                const selectedAccount = accounts[0];
                console.log("User selected account:", selectedAccount);
                await loginWithSelectedAccount(selectedAccount);
                return;
            }
        } catch (permError) {
            console.log("wallet_requestPermissions not supported or failed:", permError);
        }

        // Method 2: Fallback - disconnect first, then reconnect
        try {
            // Try to disconnect existing connections
            await window.ethereum.request({
                method: "wallet_revokePermissions",
                params: [
                    {
                        eth_accounts: {}
                    }
                ]
            });
        } catch (revokeError) {
            console.log("Revoke permissions failed:", revokeError);
        }

        // Now request accounts (should show popup)
        const accounts = await window.ethereum.request({ 
            method: "eth_requestAccounts" 
        });

        if (!accounts || accounts.length === 0) {
            setMessage("No MetaMask accounts selected. Please try again.");
            return;
        }

        const selectedAccount = accounts[0];
        console.log("User selected account:", selectedAccount);
        await loginWithSelectedAccount(selectedAccount);

    } catch (err) {
        console.error("MetaMask connection error:", err);
        
        if (err.code === 4001) {
            setMessage("MetaMask connection was rejected by user.");
        } else if (err.code === -32002) {
            setMessage("MetaMask connection request is already pending. Please check MetaMask.");
        } else {
            setMessage("Failed to connect to MetaMask. Please try again.");
        }
        
        setLoading(false);
    }
};

    // Function to login after account selection
    const loginWithSelectedAccount = async (walletAddress) => {
        try {
            setLoading(true);
            setMessage("Connecting to server..."); // Show progress

            console.log("Attempting wallet login with address:", walletAddress);

            const res = await fetch("http://localhost:5000/api/auth/wallet-login", {
                method: "POST",
                headers: { 
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({ walletAddress }),
            });

            console.log("Response status:", res.status);
            console.log("Response headers:", Object.fromEntries(res.headers.entries()));

            // Check if response is actually JSON
            const contentType = res.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                const textResponse = await res.text();
                console.error("Non-JSON response received:", textResponse);
                setMessage(`Server error: Expected JSON response but got ${contentType || 'unknown'}`);
                return;
            }

            const data = await res.json();
            console.log("Response data:", data);

            if (!res.ok) {
                setMessage(data.message || `Server error: ${res.status} ${res.statusText}`);
                return;
            }

            // Clear form and messages on success
            setForm({ email: "", password: "" });
            setMessage("Login successful!");
            login(data); // save in AuthContext

        } catch (err) {
            console.error("Wallet login error:", err);
            
            // More specific error messages
            if (err.name === 'TypeError' && err.message.includes('fetch')) {
                setMessage("Cannot connect to server. Is your backend running on http://localhost:5000?");
            } else if (err.name === 'SyntaxError') {
                setMessage("Server returned invalid response. Check server logs.");
            } else if (err.message.includes('NetworkError') || err.message.includes('Failed to fetch')) {
                setMessage("Network connection failed. Check if backend server is running.");
            } else {
                setMessage(`Connection error: ${err.message}`);
            }
        } finally {
            setLoading(false);
        }
    };



    return (
        <div className="min-h-screen relative flex flex-col justify-center items-center p-4 overflow-hidden" style={{ backgroundColor: '#F8FAFC' }}>
            {/* Soft decorative background elements */}
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-blue-50 blur-3xl"></div>
            <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-blue-50 blur-3xl"></div>

            {/* Government branding at top */}
            <div className="flex items-center gap-2.5 mb-8 relative z-10">
              <div className="w-9 h-9 bg-[#1E3A5F] rounded-lg flex items-center justify-center shadow-sm">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
              </div>
              <div>
                <div className="text-[#1E3A5F] font-black text-base tracking-tight leading-none">Land Registry</div>
                <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-widest">Government Portal</div>
              </div>
            </div>

            <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm p-8 sm:p-10 relative z-10 flex flex-col items-center">
                
                {/* Header Section */}
                <div className="w-14 h-14 bg-blue-50 border border-blue-200 rounded-2xl flex items-center justify-center mb-5 shadow-sm">
                    <LogIn className="w-7 h-7 text-[#1E3A5F]" />
                </div>
                
                <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight mb-2">
                    Welcome Back
                </h2>
                <p className="text-gray-500 text-sm mb-8 font-medium">Log in to your account</p>

                {/* Email Login Form */}
                <form onSubmit={handleSubmit} className="w-full space-y-5">
                    <div>
                        <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                            Email Address
                        </label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            autoComplete="email"
                            required
                            value={form.email}
                            onChange={handleChange}
                            className="block w-full px-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium"
                            placeholder="Enter your email"
                        />
                    </div>
                    
                    <div>
                        <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">
                            Password
                        </label>
                        <input
                            id="password"
                            name="password"
                            type="password"
                            autoComplete="current-password"
                            required
                            value={form.password}
                            onChange={handleChange}
                            className="block w-full px-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium"
                            placeholder="••••••••"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex justify-center py-3.5 px-4 rounded-xl text-white font-bold text-base bg-[#1E3A5F] hover:bg-[#2A5298] transition-colors shadow-sm hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed mt-2"
                    >
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>
                </form>

                {/* Divider */}
                <div className="w-full flex items-center my-7">
                    <div className="flex-grow h-[1px] bg-gray-200"></div>
                    <span className="px-4 text-xs text-gray-400 font-bold uppercase tracking-wider">OR</span>
                    <div className="flex-grow h-[1px] bg-gray-200"></div>
                </div>

                {/* MetaMask Login */}
                <button
                    type="button"
                    onClick={handleWalletLogin}
                    disabled={loading}
                    className="w-full py-3.5 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-bold rounded-xl transition-all shadow-sm flex items-center justify-center disabled:opacity-60 disabled:cursor-not-allowed group"
                >
                    <span className="flex items-center text-sm sm:text-base">
                        <img src="https://upload.wikimedia.org/wikipedia/commons/3/36/MetaMask_Fox.svg" alt="MetaMask" className="w-6 h-6 mr-3 group-hover:scale-110 transition-transform" />
                        {loading ? "Connecting..." : "Login with MetaMask"}
                    </span>
                </button>

                {/* Error/Success Messages */}
                {message && (
                    <div className={`w-full mt-6 p-4 rounded-xl text-center text-sm font-semibold border ${
                        message.toLowerCase().includes('success') || message.startsWith('✅') 
                            ? 'bg-green-50 border-green-200 text-green-700' 
                            : 'bg-red-50 border-red-200 text-red-700'
                    }`}>
                        {message.replace(/^[✅❌]\s*/, '')}
                    </div>
                )}

                {/* Sign Up Link */}
                <div className="w-full mt-8 pt-6 border-t border-gray-100 text-center">
                    <p className="text-sm text-gray-500 font-medium">
                        Don't have an account?{' '}
                        <Link to="/register" className="font-bold text-[#1D4ED8] hover:text-[#1E3A5F] transition-colors">
                            Sign up here
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}