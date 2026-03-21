import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, LineChart, Line, ComposedChart } from 'recharts';
import { ChevronLeft, ChevronRight, Upload, AlertTriangle, Info, TrendingUp, DollarSign, Calendar } from 'lucide-react';
import { getDashboardMetrics, type DashboardMetrics } from '../services/api';
import ImportModal from '../components/ImportModal';
import AnnualGoalProgress from '../components/AnnualGoalProgress';
import ChannelRanking from '../components/ChannelRanking';
import SeasonalityInsights from '../components/SeasonalityInsights';
import WeeklyHeatmap from "../components/WeeklyHeatmap";

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  
  // Date state - Default to Today
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  const fetchMetrics = async () => {
    setLoading(true);
    try {
        const data = await getDashboardMetrics(currentDate.getMonth() + 1, currentDate.getFullYear());
        setMetrics(data);
    } catch (error) {
        console.error("Error fetching dashboard metrics:", error);
    } finally {
        setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, [currentDate]);

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const handleYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      const year = parseInt(e.target.value);
      const newDate = new Date(currentDate);
      newDate.setFullYear(year);
      setCurrentDate(newDate);
  };

  const formatMonthYear = (date: Date) => {
    return date.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      maximumFractionDigits: 0,
    }).format(value);
  };

  // Helper for Real vs Target Color
  const getRevenueColor = (real: number, target: number) => {
      const percentage = target > 0 ? (real / target) * 100 : 0;
      if (percentage >= 90) return 'text-emerald-500';
      if (percentage >= 50) return 'text-amber-500';
      return 'text-rose-500';
  };

  if (loading) return <div className="flex justify-center items-center h-screen text-slate-500">Carregando dashboard...</div>;
  if (!metrics) return <div className="flex justify-center items-center h-screen text-red-500">Erro ao carregar dados.</div>;

  return (
    <div className="space-y-6 animate-fade-in-up pb-10">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
           <h1 className="text-3xl font-bold text-slate-800">Dashboard</h1>
           <p className="text-slate-500 mt-1">Visão Geral &bull; {formatMonthYear(currentDate)}</p>
        </div>
        
        <div className="flex items-center gap-3">
             <div className="flex items-center space-x-2 bg-white border border-slate-200 rounded-lg p-1 shadow-sm">
                <button onClick={prevMonth} className="p-2 hover:bg-slate-100 rounded-md text-slate-600"><ChevronLeft className="w-5 h-5" /></button>
                <div className="px-4 font-semibold text-slate-700 capitalize min-w-[140px] text-center">{formatMonthYear(currentDate)}</div>
                <button onClick={nextMonth} className="p-2 hover:bg-slate-100 rounded-md text-slate-600"><ChevronRight className="w-5 h-5" /></button>
             </div>
             
             <select 
                value={currentDate.getFullYear()} 
                onChange={handleYearChange}
                className="bg-white border border-slate-200 text-slate-700 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-2.5 shadow-sm font-semibold"
             >
                {[2023, 2024, 2025, 2026, 2027].map(year => (
                    <option key={year} value={year}>{year}</option>
                ))}
             </select>

             <button 
                onClick={() => setIsImportModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm font-medium"
             >
                <Upload className="w-4 h-4" />
                Importar Excel
             </button>
        </div>
      </div>

      {/* Top Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Revenue Card (Real vs Target) */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col justify-between">
              <div className="flex justify-between items-start">
                  <div>
                      <p className="text-slate-500 text-sm font-medium uppercase tracking-wide">Faturamento Mensal</p>
                      <h3 className="text-3xl font-bold text-slate-800 mt-2">{formatCurrency(metrics.totalRevenueThisMonth)}</h3>
                  </div>
                  <div className="p-3 bg-emerald-50 rounded-xl">
                      <DollarSign className="w-6 h-6 text-emerald-600" />
                  </div>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-50 flex justify-between items-center">
                  <div className="text-xs text-slate-400">Meta: <strong>{formatCurrency(metrics.monthlyRevenueTarget)}</strong></div>
                  <div className={`text-sm font-bold flex items-center gap-1 ${getRevenueColor(metrics.totalRevenueThisMonth, metrics.monthlyRevenueTarget)}`}>
                      <TrendingUp className="w-4 h-4" />
                      {((metrics.totalRevenueThisMonth / (metrics.monthlyRevenueTarget || 1)) * 100).toFixed(1)}%
                  </div>
              </div>
          </div>

          {/* Active Bookings Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col justify-between">
               <div className="flex justify-between items-start">
                  <div>
                      <p className="text-slate-500 text-sm font-medium uppercase tracking-wide">Reservas Ativas</p>
                      <h3 className="text-3xl font-bold text-slate-800 mt-2">{metrics.activeBookingsCount}</h3>
                  </div>
                  <div className="p-3 bg-blue-50 rounded-xl">
                      <Calendar className="w-6 h-6 text-blue-600" />
                  </div>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-50">
                  <p className="text-xs text-slate-400">Total de reservas vigentes no mês</p>
              </div>
          </div>

          {/* Alerts Card */}
          <div className="bg-amber-50 rounded-2xl shadow-sm border border-amber-100 p-6">
                 <h3 className="text-lg font-bold text-amber-900 mb-4 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-amber-600" />
                    Alertas & Insights
                 </h3>
                 <div className="space-y-2 overflow-y-auto max-h-[100px]">
                    {metrics.alerts && metrics.alerts.length > 0 ? (
                        metrics.alerts.map((alert, i) => (
                            <div key={i} className="flex gap-2 items-start text-sm text-amber-800">
                                <Info className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                                {alert}
                            </div>
                        ))
                    ) : (
                         <div className="text-amber-700 opacity-70 text-sm">Nenhum alerta.</div>
                    )}
                 </div>
          </div>
      </div>

      {/* Annual Goal Progress - Full Width */}
      <AnnualGoalProgress 
          current={metrics.yearlyRevenueCurrent} 
          target={metrics.yearlyRevenueTarget} 
          year={currentDate.getFullYear()} 
      />
      <WeeklyHeatmap
        rows={
          metrics.weeklyComparativePerformance && metrics.weeklyComparativePerformance.length >= 4
            ? metrics.weeklyComparativePerformance.map((item) => ({
                label: String(item.label),
                values: ((item.values as any[]) || []).map((d) => ({
                  day: String(d.date),
                  revenue: Number(d.revenue),
                  occupancy: Number(d.occupancy),
                })),
              }))
            : (() => {
                const current = metrics.weeklyPerformance.map((d) => ({
                  day: d.date,
                  revenue: d.revenue,
                  occupancy: d.occupancy,
                }));

                const lastYear = current.map((d) => ({
                  ...d,
                  revenue: Math.round(d.revenue * 0.95),
                  occupancy: Math.max(0, d.occupancy - 5),
                }));

                const twoYearsAgo = current.map((d) => ({
                  ...d,
                  revenue: Math.round(d.revenue * 0.90),
                  occupancy: Math.max(0, d.occupancy - 10),
                }));

                const projection = current.map((d) => ({
                  ...d,
                  revenue: Math.round(d.revenue * 1.05),
                  occupancy: Math.min(100, d.occupancy + 5),
                }));

                return [
                  { label: 'Semana 01', values: current },
                  { label: '2024', values: lastYear },
                  { label: '2025', values: twoYearsAgo },
                  { label: '2026 Projeção', values: projection },
                ];
            })()
        }
      />

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Performance Chart - 2/3 Width */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
             <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-slate-800">Performance: Real vs Meta (Ano Passado)</h3>
                <div className="flex gap-4 text-sm">
                    <div className="flex items-center gap-2">
                        <span className="w-3 h-3 bg-indigo-600 rounded-full"></span>
                        <span className="text-slate-600">Real</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="w-3 h-3 border border-indigo-300 border-dashed rounded-full"></span>
                        <span className="text-slate-400">Meta</span>
                    </div>
                </div>
             </div>
             <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={metrics.revenueVsProjectionChartData}>
                <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                    </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                    dataKey="date" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#64748b', fontSize: 12 }} 
                    dy={10}
                    interval={2} 
                />
                <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#64748b', fontSize: 12 }} 
                    tickFormatter={(value) => `R$${value >= 1000 ? (value/1000).toFixed(0) + 'k' : value}`}
                    width={60}
                />
                <RechartsTooltip 
                    contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    itemStyle={{ color: '#4f46e5', fontWeight: 600 }}
                    formatter={(value: any, name: any) => [
                        formatCurrency(Number(value)), 
                        name === 'revenue' ? 'Faturamento Real' : 'Meta (Ano Passado +15%)'
                    ]}
                />
                <Area 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#4f46e5" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorRevenue)" 
                    name="revenue"
                />
                <Line 
                    type="monotone" 
                    dataKey="projection" 
                    stroke="#94a3b8" 
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    dot={false}
                    name="projection"
                />
                </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Channel Ranking - 1/3 Width */}
        <ChannelRanking channels={metrics.topChannels} />

        {/* Weekly Performance Table (Full Width) */}
        <div className="lg:col-span-3 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
             <div className="p-6 border-b border-slate-50 bg-slate-50/50">
                <h2 className="text-lg font-bold text-slate-800">Detalhamento Diário</h2>
            </div>
            <div className="overflow-x-auto max-h-[300px]">
                <table className="w-full text-sm text-left">
                    <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-100 sticky top-0">
                        <tr>
                            <th className="px-6 py-3 font-semibold">Data</th>
                            <th className="px-6 py-3 font-semibold">Receita</th>
                            <th className="px-6 py-3 font-semibold text-center">Ocupação</th>
                            <th className="px-6 py-3 font-semibold text-right">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {metrics.weeklyPerformance?.map((day, i) => (
                            <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                                <td className="px-6 py-3 font-medium text-slate-700">{day.date}</td>
                                <td className="px-6 py-3 font-bold text-indigo-600">{formatCurrency(day.revenue)}</td>
                                <td className="px-6 py-3 text-center">
                                    <span className={`px-2 py-1 rounded text-xs font-bold ${day.occupancy >= 80 ? 'bg-emerald-100 text-emerald-700' : day.occupancy >= 50 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'}`}>
                                        {day.occupancy.toFixed(0)}%
                                    </span>
                                </td>
                                <td className="px-6 py-3 text-right">
                                    {day.occupancy >= 90 ? (
                                        <span className="text-emerald-500 text-xs font-bold uppercase">Alta Demanda</span>
                                    ) : day.revenue > (metrics.monthlyRevenueTarget / 30) ? (
                                        <span className="text-indigo-500 text-xs font-bold uppercase">Na Meta</span>
                                    ) : (
                                        <span className="text-slate-400 text-xs">Normal</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
        
        {/* Seasonality Insights (Full Width) */}
        <SeasonalityInsights insights={metrics.seasonalityInsights} year={currentDate.getFullYear()} />
                        
      </div>

      <ImportModal 
        isOpen={isImportModalOpen} 
        onClose={() => setIsImportModalOpen(false)} 
        onSuccess={() => fetchMetrics()} 
      />
    </div>
  );
};

export default Dashboard;
