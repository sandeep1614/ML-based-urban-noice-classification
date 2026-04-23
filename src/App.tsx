import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./lib/firebase";
import Layout from "@/src/components/Layout";
import Index from "@/src/pages/Index";
import Auth from "@/src/pages/Auth";
import Dashboard from "@/src/pages/Dashboard";
import { Button } from "./components/ui/button";
import { AlertCircle } from "lucide-react";

function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
      <AlertCircle className="w-12 h-12 text-primary" />
      <h1 className="text-4xl font-bold font-mono">404_PAGE_NOT_FOUND</h1>
      <p className="text-muted-foreground">The requested research node does not exist.</p>
      <Button asChild variant="outline">
        <a href="/">Return to Laboratory</a>
      </Button>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
  }, []);

  if (loading) return null;

  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/auth" element={user ? <Navigate to="/dashboard" /> : <Auth />} />
          <Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/auth" />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
