import React from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import {
  User, PlusCircle, Map, History, Search, LogOut,
  MessageSquare, Shield, Wallet, Phone, Mail,
} from "lucide-react";
import LogoEmblem from "../../components/LogoEmblem";
import { useAuth } from "../../context/AuthContext";

const UserDashboard = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const getNavLinkClass = (path) => {
    const isActive = location.pathname === path;
    return `flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 whitespace-nowrap ${
      isActive
        ? "bg-[#1E3A5F] text-white shadow-sm"
        : "text-slate-600 hover:bg-blue-50 hover:text-[#1E3A5F]"
    }`;
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      console.error(err);
    }
  };

  const navItems = [
    { name: "Profile",      path: "/user-dashboard/profile",           icon: <User className="h-4 w-4" /> },
    { name: "Verify Land",  path: "/user-dashboard/add-land",          icon: <PlusCircle className="h-4 w-4" /> },
    { name: "My Lands",     path: "/user-dashboard/my-lands",          icon: <Map className="h-4 w-4" /> },
    { name: "Transactions", path: "/user-dashboard/transactions",       icon: <History className="h-4 w-4" /> },
    { name: "Browse",       path: "/user-dashboard/browse-marketplace", icon: <Search className="h-4 w-4" /> },
    { name: "My Offers",    path: "/user-dashboard/my-offers",         icon: <MessageSquare className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#F8FAFC' }}>

      {/* Top Navbar */}
      <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
        <div className="container mx-auto px-4 py-3">
          <div className="flex flex-col xl:flex-row items-center justify-between gap-3">

            {/* Brand */}
            <div className="flex items-center gap-3 w-full xl:w-auto justify-center xl:justify-start">
              <div className="w-9 h-9 bg-[#1E3A5F] rounded-lg flex items-center justify-center shadow-sm">
                <LogoEmblem className="w-5 h-5 text-white" color="white" />
              </div>
              <div className="flex flex-col leading-tight">
                <span className="text-[#1E3A5F] font-black text-base tracking-tight">
                  User Dashboard
                </span>
                <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-widest hidden sm:block">
                  Land Registry Portal
                </span>
              </div>
            </div>

            {/* Nav Pills */}
            <nav className="flex items-center gap-1 bg-slate-50 p-1.5 rounded-xl overflow-x-auto hide-scrollbar border border-slate-200 w-full xl:w-auto">
              {navItems.map((item) => (
                <Link key={item.path} to={item.path} className={getNavLinkClass(item.path)}>
                  {item.icon}
                  <span>{item.name}</span>
                </Link>
              ))}
            </nav>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 transition-all duration-200 w-full xl:w-auto justify-center"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* User Info Card */}
      {user && (
        <div className="container mx-auto px-4 mt-8">
          <div className="relative overflow-hidden rounded-2xl border border-slate-200 shadow-sm bg-gradient-to-br from-[#1E3A5F] to-[#2A5298] text-white p-8 lg:p-10">
            {/* Subtle decorative blobs */}
            <div className="absolute -top-12 -right-12 w-40 h-40 bg-white/5 rounded-full animate-blob" />
            <div className="absolute -bottom-12 -left-12 w-40 h-40 bg-white/5 rounded-full animate-blob animation-delay-2000" />

            <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start gap-8">
              {/* Avatar */}
              <div className="w-24 h-24 shrink-0 rounded-full bg-white/20 border-4 border-white/30 flex items-center justify-center shadow-lg">
                <span className="text-4xl font-black text-white uppercase">
                  {user.name ? user.name.charAt(0) : '?'}
                </span>
              </div>

              {/* Info */}
              <div className="flex-1 text-center md:text-left space-y-5">
                <div>
                  <h3 className="text-2xl md:text-3xl font-extrabold mb-1 tracking-tight">
                    Welcome back, <span className="text-blue-200">{user.name}</span>!
                  </h3>
                  <p className="text-blue-100/80 text-sm max-w-2xl">
                    Manage your verified properties, marketplace offers, and secure blockchain transactions.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-5 border-t border-white/20">
                  <div className="flex items-center gap-3 bg-white/10 p-3 rounded-xl hover:bg-white/15 transition-colors">
                    <div className="p-2 bg-white/10 rounded-lg"><Mail className="w-4 h-4 text-blue-200" /></div>
                    <div className="flex flex-col text-left">
                      <span className="text-[10px] text-blue-200/70 uppercase font-bold tracking-wider mb-0.5">Email</span>
                      <span className="text-sm font-semibold text-white truncate max-w-[180px]" title={user.email}>{user.email}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 bg-white/10 p-3 rounded-xl hover:bg-white/15 transition-colors">
                    <div className="p-2 bg-white/10 rounded-lg"><Phone className="w-4 h-4 text-blue-200" /></div>
                    <div className="flex flex-col text-left">
                      <span className="text-[10px] text-blue-200/70 uppercase font-bold tracking-wider mb-0.5">Phone</span>
                      <span className="text-sm font-semibold text-white">{user.phone || 'Not provided'}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 bg-white/10 p-3 rounded-xl hover:bg-white/15 transition-colors">
                    <div className="p-2 bg-white/10 rounded-lg"><Wallet className="w-4 h-4 text-blue-200" /></div>
                    <div className="flex flex-col text-left">
                      <span className="text-[10px] text-blue-200/70 uppercase font-bold tracking-wider mb-0.5">Wallet</span>
                      <span className="text-sm font-semibold text-white font-mono tracking-wider">
                        {user.walletAddress?.slice(0, 6)}...{user.walletAddress?.slice(-4)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 mt-8 pb-12">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 min-h-[500px]">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default UserDashboard;