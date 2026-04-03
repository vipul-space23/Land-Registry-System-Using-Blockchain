import React from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { User, PlusCircle, Map, History, Search, LogOut, MessageSquare, Shield, Wallet, Phone, Mail } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const UserDashboard = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const getNavLinkClass = (path) => {
    const isActive = location.pathname === path;
    return `flex items-center space-x-2 px-4 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 whitespace-nowrap ${
      isActive
        ? "bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-md transform scale-105"
        : "text-gray-600 hover:bg-white hover:text-blue-600 hover:shadow-sm"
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
    { name: "Profile", path: "/user-dashboard/profile", icon: <User className="h-4 w-4" /> },
    { name: "Verify Land", path: "/user-dashboard/add-land", icon: <PlusCircle className="h-4 w-4" /> },
    { name: "My Lands", path: "/user-dashboard/my-lands", icon: <Map className="h-4 w-4" /> },
    { name: "Transactions", path: "/user-dashboard/transactions", icon: <History className="h-4 w-4" /> },
    { name: "Browse", path: "/user-dashboard/browse-marketplace", icon: <Search className="h-4 w-4" /> },
    { name: "My Offers", path: "/user-dashboard/my-offers", icon: <MessageSquare className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gray-50/50">
      {/* Top Navbar */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-3">
          <div className="flex flex-col xl:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-3 w-full xl:w-auto justify-center xl:justify-start">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg transform transition-transform hover:scale-105">
                <Shield className="h-5 w-5 text-white" />
              </div>
              <h2 className="text-2xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600">
                User Dashboard
              </h2>
            </div>
            
            <nav className="flex items-center space-x-1 bg-gray-100/80 p-1.5 rounded-full overflow-x-auto max-w-full hide-scrollbar border border-gray-200 w-full xl:w-auto justify-start xl:justify-center">
              {navItems.map((item) => (
                <Link key={item.path} to={item.path} className={getNavLinkClass(item.path)}>
                  {item.icon} <span>{item.name}</span>
                </Link>
              ))}
            </nav>

            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 px-5 py-2.5 rounded-full text-sm font-semibold text-red-600 hover:bg-red-50 hover:text-red-700 transition-all duration-300 w-full xl:w-auto justify-center border border-transparent hover:border-red-100"
            >
              <LogOut className="h-4 w-4" /> <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Enhanced User Info Card */}
      {user && (
        <div className="container mx-auto px-4 mt-8">
          <div className="relative overflow-hidden rounded-3xl shadow-xl bg-gradient-to-br from-[#123962] via-[#101828] to-[#123962] text-white p-8 lg:p-10 border border-gray-800">
            {/* Background Decorations */}
            <div className="absolute top-0 right-0 -mt-10 -mr-10 w-48 h-48 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
            <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-48 h-48 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
            <div className="absolute top-1/2 left-1/2 w-48 h-48 bg-green-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
            
            <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start gap-8">
              <div className="w-28 h-28 shrink-0 rounded-full bg-gradient-to-br from-blue-400 via-purple-400 to-pink-400 p-1 shadow-lg transform transition-transform hover:scale-105 duration-500">
                <div className="w-full h-full rounded-full bg-[#101828] flex items-center justify-center border-4 border-[#123962]">
                  <span className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400 uppercase">
                    {user.name ? user.name.charAt(0) : '?'}
                  </span>
                </div>
              </div>
              
              <div className="flex-1 text-center md:text-left space-y-5">
                <div>
                  <h3 className="text-3xl md:text-4xl font-extrabold mb-2 tracking-tight">
                    Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-purple-300">{user.name}</span>!
                  </h3>
                  <p className="text-blue-100/70 text-base max-w-2xl">Manage your verified properties, marketplace offers, and secure blockchain transactions all in one place.</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-5 border-t border-gray-700/50">
                  <div className="flex items-center space-x-4 text-gray-300 group hover:bg-white/5 p-3 rounded-xl transition-colors">
                    <div className="p-2.5 bg-blue-500/10 rounded-xl group-hover:bg-blue-500/20 transition-colors"><Mail className="w-5 h-5 text-blue-400" /></div>
                    <div className="flex flex-col text-left">
                      <span className="text-[10px] text-gray-400 uppercase font-bold tracking-widest mb-0.5">Email</span>
                      <span className="text-sm font-medium text-white truncate max-w-[200px]" title={user.email}>{user.email}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4 text-gray-300 group hover:bg-white/5 p-3 rounded-xl transition-colors">
                    <div className="p-2.5 bg-purple-500/10 rounded-xl group-hover:bg-purple-500/20 transition-colors"><Phone className="w-5 h-5 text-purple-400" /></div>
                    <div className="flex flex-col text-left">
                      <span className="text-[10px] text-gray-400 uppercase font-bold tracking-widest mb-0.5">Phone</span>
                      <span className="text-sm font-medium text-white tracking-wide">{user.phone || 'Not provided'}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4 text-gray-300 group hover:bg-white/5 p-3 rounded-xl transition-colors">
                    <div className="p-2.5 bg-green-500/10 rounded-xl group-hover:bg-green-500/20 transition-colors"><Wallet className="w-5 h-5 text-green-400" /></div>
                    <div className="flex flex-col text-left">
                      <span className="text-[10px] text-gray-400 uppercase font-bold tracking-widest mb-0.5">Wallet Address</span>
                      <span className="text-sm font-medium text-white font-mono tracking-wider">{user.walletAddress?.slice(0,6)}...{user.walletAddress?.slice(-4)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 container mx-auto px-4 mt-8 pb-12">
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 md:p-8 min-h-[500px]">
          <Outlet />
        </div>
      </main>
      
      {/* Styles for scrollbar and animations */}
      <style>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite cubic-bezier(0.6, -0.28, 0.735, 0.045);
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
};

export default UserDashboard;