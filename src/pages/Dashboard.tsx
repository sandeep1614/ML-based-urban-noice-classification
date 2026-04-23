import { useState, useEffect } from "react";
import { collection, query, where, orderBy, getDocs, deleteDoc, doc } from "firebase/firestore";
import { auth, db } from "../lib/firebase";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { ScrollArea } from "../components/ui/scroll-area";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell 
} from "recharts";
import { Activity, Trash2, Calendar, MapPin, Volume2, Loader2, PlayCircle } from "lucide-react";
import { format } from "date-fns";

export default function Dashboard() {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, avgConfidence: 0, topCategory: "N/A" });

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    if (!auth.currentUser) return;
    try {
      const q = query(
        collection(db, "classifications"),
        where("userId", "==", auth.currentUser.uid),
        orderBy("createdAt", "desc")
      );
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setHistory(data);

      if (data.length > 0) {
        const avgConf = data.reduce((acc, curr: any) => acc + curr.primaryConfidence, 0) / data.length;
        const categories = data.reduce((acc: any, curr: any) => {
          acc[curr.category] = (acc[curr.category] || 0) + 1;
          return acc;
        }, {});
        const topCat = Object.entries(categories).sort((a: any, b: any) => b[1] - a[1])[0]?.[0] || "N/A";
        
        setStats({
          total: data.length,
          avgConfidence: avgConf * 100,
          topCategory: topCat
        });
      }
    } catch (err) {
      console.error("Error fetching history:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, "classifications", id));
      setHistory(prev => prev.filter(item => item.id !== id));
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  const chartData = Object.entries(
    history.reduce((acc: any, curr: any) => {
      acc[curr.category] = (acc[curr.category] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  const COLORS = ["#22d3c8", "#3b82f6", "#f59e0b", "#ef4444", "#a855f7", "#ec4899"];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-end gap-4 p-4">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-white">RESEARCH_DASHBOARD</h1>
          <p className="text-xs font-mono text-white/30 uppercase tracking-[0.2em] mt-2">Aggregate monitoring and historical audit logs.</p>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: "Total_Analyzed", value: stats.total.toLocaleString(), icon: Activity },
          { label: "Avg_Confidence", value: `${stats.avgConfidence.toFixed(1)}%`, icon: Volume2 },
          { label: "Top_Node", value: stats.topCategory.toUpperCase(), icon: MapPin }
        ].map((stat, i) => (
          <Card key={i} className="bg-[#0a0c10] border-white/5 shadow-inner">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-[10px] font-mono font-bold text-white/30 uppercase tracking-widest">{stat.label}</CardTitle>
              <div className="p-2 rounded-lg bg-white/5">
                <stat.icon className="h-4 w-4 text-[#22d3c8]" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-black text-white font-mono tracking-tighter transition-all group-hover:scale-105">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Distribution Chart */}
        <Card className="bg-[#0a0c10] border-white/5">
          <CardHeader>
            <CardTitle className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#22d3c8]">Distribution_Spectrum</CardTitle>
          </CardHeader>
          <CardContent className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={110}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {chartData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={COLORS[index % COLORS.length]} 
                      className="hover:opacity-80 transition-opacity cursor-crosshair"
                    />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ background: '#0a0c10', border: '1px solid rgba(34,211,200,0.2)', borderRadius: '12px', fontFamily: 'JetBrains Mono' }}
                  itemStyle={{ color: '#22d3c8', fontSize: '10px', textTransform: 'uppercase' }}
                  cursor={{ fill: 'rgba(34,211,200,0.05)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* History List */}
        <Card className="bg-[#0a0c10] border-white/5">
          <CardHeader>
            <CardTitle className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#22d3c8]">Historical_Audit_Logs</CardTitle>
            <CardDescription className="text-white/20 text-[10px] uppercase font-mono tracking-tight">Sequence of classification events recorded in core.</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[400px] pr-4">
              <div className="space-y-3">
                {history.map((item) => (
                  <div key={item.id} className="group p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:border-[#22d3c844] transition-all flex items-center justify-between">
                    <div className="space-y-1.5">
                      <div className="flex items-center space-x-3">
                        <span className="text-sm font-bold text-white tracking-tight uppercase">{item.primaryLabel}</span>
                        <div className="px-2 py-0.5 rounded-full bg-[#22d3c811] border border-[#22d3c822] text-[9px] font-mono text-[#22d3c8]">
                          {(item.primaryConfidence * 100).toFixed(0)}%_MATCH
                        </div>
                      </div>
                      <div className="flex items-center space-x-4 text-[9px] font-mono text-white/30 uppercase tracking-tight">
                        <span className="flex items-center gap-1.5"><Calendar className="w-3 h-3" /> {item.createdAt?.toDate ? format(item.createdAt.toDate(), "MMM dd, HH:mm") : "Just now"}</span>
                        <span className="flex items-center gap-1.5 text-[#22d3c888]"><MapPin className="w-3 h-3" /> {item.urbanContext}</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1">
                      <button 
                        className="w-10 h-10 rounded-lg flex items-center justify-center text-white/40 hover:text-[#22d3c8] hover:bg-[#22d3c811] transition-all"
                        onClick={() => window.open(item.audioPath, "_blank")}
                      >
                        <PlayCircle className="w-5 h-5" />
                      </button>
                      <button 
                        className="w-10 h-10 rounded-lg flex items-center justify-center text-white/40 hover:text-red-500 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all"
                        onClick={() => handleDelete(item.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
                {history.length === 0 && (
                  <div className="text-center py-24 text-[10px] font-mono text-white/20 uppercase tracking-widest border border-dashed border-white/5 rounded-2xl">
                    No_historical_signatures_detected
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
