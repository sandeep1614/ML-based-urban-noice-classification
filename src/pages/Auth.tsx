import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Button } from "../components/ui/button";
import { auth } from "../lib/firebase";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import { Loader2, Mail, Lock, UserPlus, LogIn } from "lucide-react";

export default function Auth() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleAuth = async (mode: 'login' | 'signup', e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    
    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    try {
      if (mode === 'signup') {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.message || "Authentication failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 pt-12 animate-in fade-in zoom-in duration-500">
      <div className="text-center mb-8 space-y-2">
        <h1 className="text-3xl font-black tracking-tighter text-white uppercase leading-none">Access_Sequence</h1>
        <p className="text-[10px] font-mono text-white/30 uppercase tracking-[0.2em]">Authorized research credentials required.</p>
      </div>

      <Tabs defaultValue="login" className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-[#0a0c10] border border-white/5 p-1 rounded-xl mb-4 h-11">
          <TabsTrigger value="login" className="rounded-lg data-[state=active]:bg-[#22d3c8] data-[state=active]:text-[#050608] font-mono text-[10px] h-9 uppercase tracking-widest">SIGN_IN</TabsTrigger>
          <TabsTrigger value="signup" className="rounded-lg data-[state=active]:bg-[#22d3c8] data-[state=active]:text-[#050608] font-mono text-[10px] h-9 uppercase tracking-widest">REGISTER_NODE</TabsTrigger>
        </TabsList>
        
        <TabsContent value="login" className="mt-0">
          <Card className="bg-[#0a0c10] border-white/5 shadow-inner rounded-2xl overflow-hidden">
            <CardHeader className="pb-4">
              <CardTitle className="text-sm font-mono uppercase tracking-[0.2em] text-[#22d3c8]">User_Credentials</CardTitle>
              <CardDescription className="text-[10px] uppercase font-mono text-white/20">Input verified research mail and access key.</CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-5" onSubmit={(e) => handleAuth('login', e)}>
                <div className="space-y-2">
                  <Label className="text-[10px] font-mono uppercase text-white/40 tracking-widest ml-1">Research_Mail</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                    <Input name="email" type="email" placeholder="RESEARCH_ID@NODE.SOL" className="pl-10 bg-[#050608] border-white/10 text-white font-mono text-xs focus-visible:ring-[#22d3c8] h-12 rounded-xl" required />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-mono uppercase text-white/40 tracking-widest ml-1">Access_Hash</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                    <Input name="password" type="password" placeholder="••••••••" className="pl-10 bg-[#050608] border-white/10 text-white font-mono text-xs focus-visible:ring-[#22d3c8] h-12 rounded-xl" required />
                  </div>
                </div>
                {error && <p className="text-[10px] text-red-500 font-mono uppercase">AUTH_ERROR: {error}</p>}
                <Button type="submit" className="w-full h-12 bg-[#22d3c8] text-[#050608] font-black font-mono text-xs tracking-[0.2em] rounded-xl mt-4 hover:scale-[1.02] active:scale-95 transition-all shadow-[0_4px_20px_rgba(34,211,200,0.3)]" disabled={isLoading}>
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "EXECUTE_SIGN_IN"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="signup" className="mt-0">
          <Card className="bg-[#0a0c10] border-white/5 shadow-inner rounded-2xl overflow-hidden">
            <CardHeader className="pb-4">
              <CardTitle className="text-sm font-mono uppercase tracking-[0.2em] text-[#22d3c8]">New_Node_Registration</CardTitle>
              <CardDescription className="text-[10px] uppercase font-mono text-white/20">Establish new researcher identity in the sonar core.</CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-5" onSubmit={(e) => handleAuth('signup', e)}>
                <div className="space-y-2">
                  <Label className="text-[10px] font-mono uppercase text-white/40 tracking-widest ml-1">Research_Mail</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                    <Input name="email" type="email" placeholder="RESEARCH_ID@NODE.SOL" className="pl-10 bg-[#050608] border-white/10 text-white font-mono text-xs focus-visible:ring-[#22d3c8] h-12 rounded-xl" required />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-mono uppercase text-white/40 tracking-widest ml-1">Security_Key</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                    <Input name="password" type="password" placeholder="••••••••" className="pl-10 bg-[#050608] border-white/10 text-white font-mono text-xs focus-visible:ring-[#22d3c8] h-12 rounded-xl" required />
                  </div>
                </div>
                {error && <p className="text-[10px] text-red-500 font-mono uppercase">AUTH_ERROR: {error}</p>}
                <Button type="submit" className="w-full h-12 bg-[#22d3c8] text-[#050608] font-black font-mono text-xs tracking-[0.2em] rounded-xl mt-4 hover:scale-[1.02] active:scale-95 transition-all shadow-[0_4px_20px_rgba(34,211,200,0.3)]" disabled={isLoading}>
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "PROVISION_IDENTITY"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
