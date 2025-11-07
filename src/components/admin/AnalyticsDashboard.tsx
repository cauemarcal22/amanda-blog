import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { TrendingUp, Users, Eye, Clock } from 'lucide-react';

interface AnalyticsData {
  hourlyVisits: Array<{ hour: string; visits: number }>;
  pageViews: Array<{ page: string; views: number }>;
  referrers: Array<{ source: string; count: number }>;
  recentVisits: Array<{
    id: string;
    page_url: string;
    created_at: string;
    referrer?: string;
  }>;
}

export default function AnalyticsDashboard() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<AnalyticsData>({
    hourlyVisits: [],
    pageViews: [],
    referrers: [],
    recentVisits: [],
  });
  const [stats, setStats] = useState({
    today: 0,
    yesterday: 0,
    thisWeek: 0,
    thisMonth: 0,
  });

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      // Get all visits
      const { data: visits, error } = await supabase
        .from('site_analytics')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
      const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
      const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

      // Calculate stats
      const todayVisits = visits?.filter(v => new Date(v.created_at) >= today).length || 0;
      const yesterdayVisits = visits?.filter(v => {
        const date = new Date(v.created_at);
        return date >= yesterday && date < today;
      }).length || 0;
      const weekVisits = visits?.filter(v => new Date(v.created_at) >= weekAgo).length || 0;
      const monthVisits = visits?.filter(v => new Date(v.created_at) >= monthAgo).length || 0;

      setStats({
        today: todayVisits,
        yesterday: yesterdayVisits,
        thisWeek: weekVisits,
        thisMonth: monthVisits,
      });

      // Group by hour (last 24 hours)
      const hourlyMap = new Map<number, number>();
      for (let i = 0; i < 24; i++) {
        hourlyMap.set(i, 0);
      }

      visits?.forEach(visit => {
        const visitDate = new Date(visit.created_at);
        if (visitDate >= yesterday) {
          const hour = visitDate.getHours();
          hourlyMap.set(hour, (hourlyMap.get(hour) || 0) + 1);
        }
      });

      const hourlyVisits = Array.from(hourlyMap.entries())
        .map(([hour, visits]) => ({
          hour: `${hour}:00`,
          visits,
        }))
        .sort((a, b) => parseInt(a.hour) - parseInt(b.hour));

      // Group by page
      const pageMap = new Map<string, number>();
      visits?.forEach(visit => {
        const page = visit.page_url || 'home';
        pageMap.set(page, (pageMap.get(page) || 0) + 1);
      });

      const pageViews = Array.from(pageMap.entries())
        .map(([page, views]) => ({ page, views }))
        .sort((a, b) => b.views - a.views)
        .slice(0, 10);

      // Group by referrer
      const referrerMap = new Map<string, number>();
      visits?.forEach(visit => {
        const referrer = visit.referrer || 'Direto';
        referrerMap.set(referrer, (referrerMap.get(referrer) || 0) + 1);
      });

      const referrers = Array.from(referrerMap.entries())
        .map(([source, count]) => ({ source, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

      setData({
        hourlyVisits,
        pageViews,
        referrers,
        recentVisits: visits?.slice(0, 20) || [],
      });
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Analytics do Site</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-green-100 rounded-lg">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
            <span className="text-2xl font-bold text-gray-800">{stats.today}</span>
          </div>
          <p className="text-gray-600 text-sm">Visitas Hoje</p>
          <p className="text-xs text-gray-500 mt-1">
            Ontem: {stats.yesterday}
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-blue-100 rounded-lg">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <span className="text-2xl font-bold text-gray-800">{stats.thisWeek}</span>
          </div>
          <p className="text-gray-600 text-sm">Visitas (7 dias)</p>
          <p className="text-xs text-gray-500 mt-1">
            Últimos 7 dias
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-purple-100 rounded-lg">
              <Eye className="w-6 h-6 text-purple-600" />
            </div>
            <span className="text-2xl font-bold text-gray-800">{stats.thisMonth}</span>
          </div>
          <p className="text-gray-600 text-sm">Visitas (30 dias)</p>
          <p className="text-xs text-gray-500 mt-1">
            Último mês
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-pink-100 rounded-lg">
              <Clock className="w-6 h-6 text-pink-600" />
            </div>
            <span className="text-2xl font-bold text-gray-800">
              {data.recentVisits.length > 0 ? 'Ativo' : 'Offline'}
            </span>
          </div>
          <p className="text-gray-600 text-sm">Status do Site</p>
          <p className="text-xs text-gray-500 mt-1">
            Última visita: agora
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Visitas por Hora (24h)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data.hourlyVisits}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="hour" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="visits" stroke="#9333ea" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Páginas Mais Visitadas</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.pageViews} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="page" type="category" width={100} />
              <Tooltip />
              <Bar dataKey="views" fill="#9333ea" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Fontes de Tráfego</h3>
          <div className="space-y-3">
            {data.referrers.map((referrer, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700 truncate max-w-xs">
                      {referrer.source}
                    </span>
                    <span className="text-sm text-gray-500 ml-2">{referrer.count}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-purple-600 to-pink-600 h-2 rounded-full"
                      style={{
                        width: `${(referrer.count / data.referrers[0].count) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Visitas Recentes</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Página
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Origem
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Data/Hora
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {data.recentVisits.map((visit) => (
                <tr key={visit.id}>
                  <td className="px-4 py-3 text-sm text-gray-900">{visit.page_url}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {visit.referrer || 'Direto'}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {new Date(visit.created_at).toLocaleString('pt-BR')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
