import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from "../context/AuthContext";
import { LogOut, ClipboardList, Users, UserCheck, FileText } from 'lucide-react';
import LogoEmblem from './LogoEmblem';

export default function LdrLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const getActiveTab = () => {
    if (location.pathname.startsWith("/ldr-dashboard")) return "register";
    if (location.pathname.startsWith("/ldr/verified-users")) return "verifiedUsers";
    if (location.pathname.startsWith("/ldr/verify-users")) return "verifyUser";
    if (location.pathname.startsWith("/ldr/registered-properties")) return "registeredProperties";
    return "";
  };

  const activeTab = getActiveTab();

  const tabs = [
    { key: "register",             label: "Register Property",    icon: <ClipboardList className="w-4 h-4" />, path: "/ldr-dashboard" },
    { key: "verifiedUsers",        label: "Verified Users",       icon: <Users className="w-4 h-4" />,         path: "/ldr/verified-users" },
    { key: "verifyUser",           label: "Verify User",          icon: <UserCheck className="w-4 h-4" />,     path: "/ldr/verify-users" },
    { key: "registeredProperties", label: "Registered Properties",icon: <FileText className="w-4 h-4" />,      path: "/ldr/registered-properties" },
  ];

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#F8FAFC' }}>

      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-3.5">

            {/* Brand */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-[#1E3A5F] rounded-lg flex items-center justify-center shadow-sm">
                <LogoEmblem className="w-5 h-5 text-white" color="white" />
              </div>
              <div className="flex flex-col leading-tight">
                <span className="text-[#1E3A5F] font-black text-base tracking-tight">
                  Land Department Registrar
                </span>
                <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-widest">
                  Officer Administration Portal
                </span>
              </div>
              <span className="hidden sm:inline-flex items-center px-2.5 py-1 bg-blue-50 text-[#1E3A5F] text-xs font-bold rounded-full border border-blue-200 ml-2">
                Admin Portal
              </span>
            </div>

            {/* Right side */}
            <div className="flex items-center gap-4">
              <span className="hidden sm:block text-sm text-slate-500 font-medium">
                Logged in as:{" "}
                <span className="text-[#1E3A5F] font-bold">LDR Officer</span>
              </span>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-3.5 py-2 text-sm font-semibold text-red-600 border border-red-200 rounded-lg hover:bg-red-50 hover:border-red-300 transition-all duration-200"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="bg-white border-b border-slate-200 sticky top-[61px] z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-1 overflow-x-auto hide-scrollbar py-1">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => navigate(tab.path)}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-md whitespace-nowrap transition-all duration-150 ${
                  activeTab === tab.key
                    ? "bg-[#1E3A5F] text-white shadow-sm"
                    : "text-slate-500 hover:text-[#1E3A5F] hover:bg-blue-50"
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Page Content */}
      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-8 min-h-[500px]">
          {children}
        </div>
      </main>
    </div>
  );
}
