'use client';

import { useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';

interface RevenuePoint {
  name: string;
  fullLabel?: string;
  total: number;
  ordersCount?: number;
}

interface EnquiryPoint {
  name: string;
  fullLabel?: string;
  count: number;
}

interface DashboardChartsProps {
  revenueData: RevenuePoint[];
  enquiryData: EnquiryPoint[];
}

export default function DashboardCharts({ revenueData, enquiryData }: DashboardChartsProps) {
  const [rangeMonths, setRangeMonths] = useState<6 | 12>(6);

  const visibleRevenue = revenueData.slice(-rangeMonths);
  const visibleEnquiries = enquiryData.slice(-rangeMonths);

  const periodRevenueTotal = visibleRevenue.reduce((sum, item) => sum + (Number(item.total) || 0), 0);
  const periodEnquiriesTotal = visibleEnquiries.reduce((sum, item) => sum + (Number(item.count) || 0), 0);

  return (
    <div className="space-y-4 mb-8">
      <div className="flex items-center justify-end">
        <div className="inline-flex items-center bg-white/5 border border-white/10 rounded-xl p-1 text-xs">
          <button
            type="button"
            onClick={() => setRangeMonths(6)}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
              rangeMonths === 6
                ? 'bg-orange-500 text-black shadow-sm'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Last 6 Months
          </button>
          <button
            type="button"
            onClick={() => setRangeMonths(12)}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
              rangeMonths === 12
                ? 'bg-orange-500 text-black shadow-sm'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Last 12 Months
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <div className="bg-white/5 border border-white/10 p-6 rounded-2xl backdrop-blur-lg">
          <div className="flex items-center justify-between gap-2 mb-6 flex-wrap">
            <div>
              <h3 className="text-xl font-semibold text-white">Revenue Overview</h3>
              <p className="text-xs text-gray-400 mt-0.5">
                Live monthly revenue ({rangeMonths}-month window)
              </p>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-orange-500/10 border border-orange-500/25 text-orange-400 text-xs font-bold">
              Period Total: ₹{periodRevenueTotal.toLocaleString('en-IN')}
            </div>
          </div>

          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={visibleRevenue} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis
                  stroke="#9ca3af"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `₹${Number(value).toLocaleString('en-IN')}`}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                  itemStyle={{ color: '#f97316' }}
                  labelFormatter={(label, payload) => payload?.[0]?.payload?.fullLabel || label}
                  formatter={(value: any, _name: any, entry: any) => {
                    const ordersCount = entry?.payload?.ordersCount;
                    const formatted = `₹${(Number(value) || 0).toLocaleString('en-IN')}`;
                    return [
                      ordersCount !== undefined ? `${formatted} (${ordersCount} ${ordersCount === 1 ? 'order' : 'orders'})` : formatted,
                      'Revenue',
                    ];
                  }}
                />
                <Area type="monotone" dataKey="total" stroke="#f97316" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Enquiries Chart */}
        <div className="bg-white/5 border border-white/10 p-6 rounded-2xl backdrop-blur-lg">
          <div className="flex items-center justify-between gap-2 mb-6 flex-wrap">
            <div>
              <h3 className="text-xl font-semibold text-white">Monthly Enquiries</h3>
              <p className="text-xs text-gray-400 mt-0.5">
                Live purchase enquiries received ({rangeMonths}-month window)
              </p>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-400 text-xs font-bold">
              Period Total: {periodEnquiriesTotal} {periodEnquiriesTotal === 1 ? 'Enquiry' : 'Enquiries'}
            </div>
          </div>

          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={visibleEnquiries} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip
                  cursor={{ fill: '#ffffff05' }}
                  contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                  itemStyle={{ color: '#fbbf24' }}
                  labelFormatter={(label, payload) => payload?.[0]?.payload?.fullLabel || label}
                  formatter={(value: any) => [`${Number(value) || 0}`, 'Enquiries']}
                />
                <Bar dataKey="count" fill="#fbbf24" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
