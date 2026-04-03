import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { User } from "lucide-react";

const Header = () => {
  const { user } = useAuth();
  const location = useLocation();

  // ✅ Hide Header completely on dashboards
  if (
    location.pathname.startsWith("/user-dashboard") ||
    location.pathname.startsWith("/ldr")
  ) {
    return null;
  }

  return (
    <header className="bg-gray-900 text-white sticky top-0 z-50 shadow-lg">
      <div className="container mx-auto flex justify-between items-center py-4 px-6">
        
        {/* ✅ Logo */}
        <Link to="/" className="text-2xl font-bold">
          Land Registry
        </Link>

        {/* ✅ Public Navigation */}
        <nav className="flex items-center space-x-6">
          <Link to="/" className="hover:text-blue-400">HOME</Link>
          <Link to="/about-us" className="hover:text-blue-400">ABOUT US</Link>
          <Link to="/how-it-works" className="hover:text-blue-400">HOW IT WORKS</Link>
          <Link to="/faq" className="hover:text-blue-400">FAQ</Link>
          <Link to="/contact-us" className="hover:text-blue-400">CONTACT US</Link>

          {/* ✅ Auth Buttons */}
          {!user ? (
            <>
              <Link to="/login" className="bg-blue-600 px-4 py-2 rounded-lg hover:bg-blue-700">
                Login
              </Link>
              <Link to="/register" className="bg-green-600 px-4 py-2 rounded-lg hover:bg-green-700">
                Sign Up
              </Link>
            </>
          ) : (
            <div className="flex items-center space-x-2">
              <User className="h-5 w-5" />
              <span>{user.name || "User"}</span>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
