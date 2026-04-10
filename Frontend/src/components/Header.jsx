import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { User, Menu, X } from "lucide-react";
import LogoEmblem from "./LogoEmblem";

const Header = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Hide Header on dashboards
  if (
    location.pathname.startsWith("/user-dashboard") ||
    location.pathname.startsWith("/ldr")
  ) {
    return null;
  }

  const navLinks = [
    { to: "/", label: "Home" },
    { to: "/about-us", label: "About Us" },
    { to: "/how-it-works", label: "How It Works" },
    { to: "/faq", label: "FAQ" },
    { to: "/contact-us", label: "Contact" },
  ];

  const isActive = (path) =>
    path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);

  return (
    <header className="bg-white sticky top-0 z-50 border-b border-slate-200 shadow-sm">
      <div className="container mx-auto flex justify-between items-center py-3.5 px-6">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-lg bg-[#1E3A5F] flex items-center justify-center shadow-sm group-hover:bg-[#2A5298] transition-colors duration-200">
            <LogoEmblem className="w-5 h-5 text-white" color="white" />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-[#1E3A5F] font-black text-base tracking-tight">
              Land Registry
            </span>
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-widest hidden sm:block">
              Government Portal
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`px-3.5 py-2 rounded-md text-sm font-semibold transition-all duration-150 ${
                isActive(link.to)
                  ? "text-[#1E3A5F] bg-blue-50"
                  : "text-slate-600 hover:text-[#1E3A5F] hover:bg-slate-50"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Auth Buttons */}
        <div className="hidden md:flex items-center gap-3">
          {!user ? (
            <>
              <Link
                to="/login"
                className="px-4 py-2 text-sm font-bold text-[#1E3A5F] border border-[#1E3A5F] rounded-lg hover:bg-[#1E3A5F] hover:text-white transition-all duration-200"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 text-sm font-bold text-white bg-[#1E3A5F] rounded-lg hover:bg-[#2A5298] transition-all duration-200 shadow-sm"
              >
                Sign Up
              </Link>
            </>
          ) : (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-full">
              <div className="w-7 h-7 bg-[#1E3A5F] rounded-full flex items-center justify-center">
                <User className="h-3.5 w-3.5 text-white" />
              </div>
              <span className="text-sm font-semibold text-slate-700">
                {user.name || "User"}
              </span>
            </div>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          className="md:hidden p-2 text-slate-600 hover:text-[#1E3A5F] rounded-md"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 px-6 py-4 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMobileOpen(false)}
              className={`block px-3 py-2.5 rounded-md text-sm font-semibold ${
                isActive(link.to)
                  ? "text-[#1E3A5F] bg-blue-50"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-3 flex gap-3 border-t border-slate-100">
            {!user ? (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center px-4 py-2 text-sm font-bold text-[#1E3A5F] border border-[#1E3A5F] rounded-lg"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center px-4 py-2 text-sm font-bold text-white bg-[#1E3A5F] rounded-lg"
                >
                  Sign Up
                </Link>
              </>
            ) : (
              <span className="text-sm font-semibold text-slate-700">
                {user.name || "User"}
              </span>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
