import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Activity, LayoutDashboard, LogIn, LogOut, User, Menu, X } from "lucide-react";
import { Button } from "../components/ui/button";
import { auth } from "../lib/firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { motion, AnimatePresence } from "motion/react";

export default function Layout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
  }, []);

  const handleSignOut = async () => {
    await signOut(auth);
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-[#050608] selection:bg-primary/30 flex flex-col font-sans">
      <nav className="h-16 border-b border-[#22d3c822] px-8 flex items-center justify-between bg-[#0a0c10] sticky top-0 z-50">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-8 h-8 rounded-md bg-gradient-to-br from-[#22d3c8] to-[#128a83] flex items-center justify-center shadow-[0_0_15px_rgba(34,211,200,0.3)] transition-transform group-hover:scale-105">
            <Activity className="w-5 h-5 text-[#050608] stroke-[2.5]" />
          </div>
          <span className="font-mono font-bold text-lg tracking-tighter text-[#22d3c8]">URBAN_SONIC_LAB</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8 text-[10px] font-mono uppercase tracking-[0.2em] text-[#e0e0e0]">
          <Link to="/" className={`transition-colors flex items-center gap-2 ${location.pathname === '/' ? 'text-[#22d3c8] border-b border-[#22d3c8]' : 'hover:text-[#22d3c8]'}`}>
            Classifier
          </Link>
          {user && (
            <Link to="/dashboard" className={`transition-colors flex items-center gap-2 ${location.pathname === '/dashboard' ? 'text-[#22d3c8] border-b border-[#22d3c8]' : 'hover:text-[#22d3c8]'}`}>
              Dashboard
            </Link>
          )}
          <div className="h-4 w-px bg-white/10" />
          {user ? (
            <button 
              onClick={handleSignOut}
              className="flex items-center gap-2 bg-[#22d3c811] border border-[#22d3c844] px-4 py-1.5 rounded-full hover:bg-[#22d3c822] transition-all group"
            >
              <div className="w-2 h-2 rounded-full bg-[#22d3c8] animate-pulse"></div>
              <span className="group-hover:text-[#22d3c8]">{user.email?.split('@')[0]}</span>
            </button>
          ) : (
            <Link 
              to="/auth" 
              className="px-6 py-1.5 rounded-full bg-[#22d3c8] text-[#050608] font-bold text-xs transition-all hover:scale-105 shadow-[0_0_15px_rgba(34,211,200,0.3)]"
            >
              SIGN_IN
            </Link>
          )}
        </div>

        {/* Mobile menu button simplified */}
        <button className="md:hidden text-[#22d3c8]" onClick={() => setIsMenuOpen(!isMenuOpen)}>
          {isMenuOpen ? <X /> : <Menu />}
        </button>
      </nav>

      <main className="flex-1 max-w-[1440px] w-full mx-auto p-6 md:p-8">
        {children}
      </main>

      <footer className="h-10 bg-[#050608] border-t border-white/5 flex items-center justify-between px-8 text-[10px] font-mono text-white/30">
        <div className="flex gap-6 uppercase">
          <span className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-[#22d3c8]"></div> 
            NODE_READY: AIS-PROD-SG
          </span>
          <span>LATENCY: 42ms</span>
        </div>
        <div className="uppercase hidden md:block">
          &copy; 2026 URBAN_SONIC_LAB • RESEARCH-USE ONLY
        </div>
      </footer>
    </div>
  );
}
