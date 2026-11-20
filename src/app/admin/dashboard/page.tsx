import dbConnect from '@/lib/db';
import Product from '@/lib/models/Product';
import Order from '@/lib/models/Order';
import Enquiry from '@/lib/models/Enquiry';
import DashboardCharts from '@/components/admin/DashboardCharts';
import { Package, ShoppingCart, MessageSquare, Users, IndianRupee, Bell, ArrowRight, Zap, Truck } from 'lucide-react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function buildMonthlyChartData(orders: any[], enquiries: any[], monthsCount = 12) {
  const now = new Date();
  const buckets: {
    key: string;
    year: number;
    month: number;
    name: string;
    fullLabel: string;
    total: number;
    ordersCount: number;
    count: number;
  }[] = [];

  for (let i = monthsCount - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const year = d.getFullYear();
    const month = d.getMonth();
    const monthName = MONTH_NAMES[month];
    buckets.push({
      key: `${year}-${month}`,
      year,
      month,
      name: monthName,
      fullLabel: `${monthName} ${year}`,
      total: 0,
      ordersCount: 0,
      count: 0,
    });
  }

  const bucketMap = new Map(buckets.map((b) => [b.key, b]));

  for (const order of orders) {
    if (!order?.createdAt) continue;
    const dt = new Date(order.createdAt);
    if (isNaN(dt.getTime())) continue;
    const key = `${dt.getFullYear()}-${dt.getMonth()}`;
    const bucket = bucketMap.get(key);
    if (bucket) {
      bucket.total += Number(order.totalAmount) || 0;
      bucket.ordersCount += 1;
    }
  }

  for (const enquiry of enquiries) {
    if (!enquiry?.createdAt) continue;
    const dt = new Date(enquiry.createdAt);
    if (isNaN(dt.getTime())) continue;
    const key = `${dt.getFullYear()}-${dt.getMonth()}`;
    const bucket = bucketMap.get(key);
    if (bucket) {
      bucket.count += 1;
    }
  }

  return {
    revenue: buckets.map(({ name, fullLabel, total, ordersCount }) => ({
      name,
      fullLabel,
      total: Math.round(total),
      ordersCount,
    })),
    enquiries: buckets.map(({ name, fullLabel, count }) => ({
      name,
      fullLabel,
      count,
    })),
  };
}

export default async function AdminDashboardPage() {
  await dbConnect();

  const now = new Date();
  const twelveMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 11, 1);

  const [
    totalProducts,
    totalOrders,
    pendingQuickOrdersCount,
    totalEnquiries,
    pendingEnquiriesCount,
    uniqueCustomers,
    revenueOrders,
    enquiriesLastYear,
    recentOrders,
    recentEnquiries,
  ] = await Promise.all([
    Product.countDocuments(),
    Order.countDocuments(),
    Order.countDocuments({
      deliveryType: 'quick',
      orderStatus: { $in: ['Pending', 'Paid'] },
    }),
    Enquiry.countDocuments(),
    Enquiry.countDocuments({ status: 'pending' }),
    Order.distinct('customerEmail'),
    Order.find({
      orderStatus: { $ne: 'Cancelled' },
      paymentStatus: { $ne: 'failed' },
      $or: [
        { paymentStatus: 'paid' },
        { orderStatus: { $in: ['Paid', 'Shipped', 'Delivered'] } },
        { paymentMethod: 'cod' },
      ],
    })
      .select('totalAmount createdAt paymentStatus orderStatus paymentMethod')
      .lean(),
    Enquiry.find({
      createdAt: { $gte: twelveMonthsAgo },
    })
      .select('createdAt status')
      .lean(),
    Order.find().sort({ createdAt: -1 }).limit(5),
    Enquiry.find().sort({ createdAt: -1 }).limit(5),
  ]);

  const totalRevenue = revenueOrders.reduce((acc, order: any) => acc + (Number(order.totalAmount) || 0), 0);
  const charts = buildMonthlyChartData(revenueOrders, enquiriesLastYear, 12);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-400 to-amber-600">
            Dashboard Overview
          </h1>
          <p className="text-gray-400 mt-2">Welcome back. Here is your business at a glance.</p>
        </div>
      </div>

      {/* Quick Commerce Urgent Dispatch Alert */}
      {pendingQuickOrdersCount > 0 && (
        <div className="bg-gradient-to-r from-amber-500/20 via-orange-500/15 to-neutral-900/60 border border-amber-500/40 rounded-2xl p-5 backdrop-blur-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg shadow-amber-500/10">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="p-3 rounded-xl bg-amber-500/25 text-amber-300 border border-amber-500/40 flex-shrink-0 animate-pulse">
              <Zap className="w-5 h-5 fill-current" />
            </div>
            <div>
              <h3 className="text-white font-bold text-sm sm:text-base flex items-center gap-2 flex-wrap">
                <span>{pendingQuickOrdersCount} Quick Commerce {pendingQuickOrdersCount === 1 ? 'Order' : 'Orders'} Pending Same-Day / Next-Day Dispatch</span>
                <span className="bg-amber-400 text-black text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Express 35km SLA
                </span>
              </h3>
              <p className="text-gray-300 text-xs mt-0.5 leading-relaxed">
                Hyperlocal orders require immediate packaging and local delivery assignment within Wayanad/Kerala.
              </p>
            </div>
          </div>
          <Link
            href="/admin/orders"
            className="flex-shrink-0 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-black font-extrabold text-xs px-4 py-2.5 rounded-xl transition-all shadow-md shadow-orange-500/25 flex items-center gap-1.5"
          >
            Fulfill Quick Orders <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Pending Purchase Enquiries Alert Banner */}
      {pendingEnquiriesCount > 0 && (
        <div className="bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-neutral-900/50 border border-amber-500/30 rounded-2xl p-5 backdrop-blur-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg shadow-amber-500/5">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="p-3 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex-shrink-0">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-white font-bold text-sm sm:text-base flex items-center gap-2 flex-wrap">
                <span>{pendingEnquiriesCount} Pending Purchase {pendingEnquiriesCount === 1 ? 'Enquiry' : 'Enquiries'}</span>
                <span className="bg-amber-500 text-black text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Action Needed
                </span>
              </h3>
              <p className="text-gray-300 text-xs mt-0.5 leading-relaxed">
                Prospective buyers have requested price quotes and cargo volumes. Prompt responses yield higher export closing rates.
              </p>
            </div>
          </div>
          <Link
            href="/admin/enquiries"
            className="flex-shrink-0 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-black font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-md shadow-orange-500/20 flex items-center gap-1.5"
          >
            Review Enquiries <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Total Products', value: totalProducts, icon: Package, color: 'text-blue-400' },
          { label: 'Total Orders', value: totalOrders, icon: ShoppingCart, color: 'text-orange-400' },
          { label: 'Total Enquiries', value: totalEnquiries, icon: MessageSquare, color: 'text-amber-400' },
          { label: 'Total Customers', value: uniqueCustomers.length, icon: Users, color: 'text-green-400' },
          { label: 'Total Revenue', value: `₹${Math.round(totalRevenue).toLocaleString('en-IN')}`, icon: IndianRupee, color: 'text-emerald-400' },
        ].map((metric, idx) => {
          const Icon = metric.icon;
          return (
            <div key={idx} className="bg-white/5 border border-white/10 p-6 rounded-2xl backdrop-blur-lg flex items-center gap-4 hover:bg-white/10 transition-colors">
              <div className={`p-3 rounded-xl bg-white/5 border border-white/10 ${metric.color}`}>
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-400">{metric.label}</p>
                <p className="text-2xl font-bold text-white">{metric.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Section */}
      <DashboardCharts revenueData={charts.revenue} enquiryData={charts.enquiries} />

      {/* Recent Activity Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="bg-white/5 border border-white/10 rounded-2xl backdrop-blur-lg overflow-hidden flex flex-col">
          <div className="p-6 border-b border-white/10 flex justify-between items-center">
            <h3 className="text-xl font-semibold">Recent Orders</h3>
            <Link href="/admin/orders" className="text-sm text-orange-400 hover:text-orange-300">View All</Link>
          </div>
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse whitespace-nowrap">
              <thead>
                <tr className="bg-black/40 text-gray-400 text-sm">
                  <th className="p-4 font-medium">Order ID</th>
                  <th className="p-4 font-medium">Customer</th>
                  <th className="p-4 font-medium">Delivery</th>
                  <th className="p-4 font-medium">Destination</th>
                  <th className="p-4 font-medium">Amount</th>
                  <th className="p-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.length === 0 ? (
                   <tr><td colSpan={6} className="p-4 text-center text-gray-500">No recent orders.</td></tr>
                ) : (
                  recentOrders.map(order => (
                    <tr key={order._id.toString()} className="border-b border-white/5 hover:bg-white/5">
                      <td className="p-4 font-mono text-xs text-orange-400">#{order._id.toString().substring(order._id.toString().length - 8).toUpperCase()}</td>
                      <td className="p-4">
                        <p className="font-medium text-white">{order.customerName}</p>
                        <p className="text-xs text-gray-400">{order.customerEmail}</p>
                      </td>
                      <td className="p-4">
                        {order.deliveryType === 'quick' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/35 shadow-sm shadow-amber-500/10">
                            <Zap className="w-3 h-3 fill-amber-400 text-amber-400 animate-pulse" />
                            <span>Quick (Same Day)</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-blue-500/15 text-blue-300 border border-blue-500/25">
                            <Truck className="w-3 h-3 text-blue-400" />
                            <span>Standard</span>
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-xs text-gray-300">
                        <p className="font-medium text-white">{order.shippingAddress?.city || 'N/A'}, {order.shippingAddress?.state || ''}</p>
                        <p className="text-gray-400 text-[11px] truncate max-w-[180px]">{order.shippingAddress?.street}</p>
                      </td>
                      <td className="p-4 font-bold text-emerald-400">₹{order.totalAmount?.toLocaleString('en-IN')}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-md text-xs font-medium ${
                          order.orderStatus === 'Pending' ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20' : 
                          order.orderStatus === 'Delivered' ? 'bg-green-500/10 text-green-400 border border-green-500/20' :
                          'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                        }`}>
                          {order.orderStatus || 'Pending'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Enquiries */}
        <div className="bg-white/5 border border-white/10 rounded-2xl backdrop-blur-lg overflow-hidden flex flex-col">
          <div className="p-6 border-b border-white/10 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-semibold">Recent Enquiries</h3>
              {pendingEnquiriesCount > 0 && (
                <span className="bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[11px] font-bold px-2 py-0.5 rounded-full">
                  {pendingEnquiriesCount} pending
                </span>
              )}
            </div>
            <Link href="/admin/enquiries" className="text-sm text-amber-400 hover:text-amber-300">View All</Link>
          </div>
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse whitespace-nowrap">
              <thead>
                <tr className="bg-black/40 text-gray-400 text-sm">
                  <th className="p-4 font-medium">Buyer</th>
                  <th className="p-4 font-medium">Commodity</th>
                  <th className="p-4 font-medium">Country</th>
                  <th className="p-4 font-medium">Volume</th>
                  <th className="p-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentEnquiries.length === 0 ? (
                  <tr><td colSpan={5} className="p-4 text-center text-gray-500">No recent enquiries.</td></tr>
                ) : (
                  recentEnquiries.map(enq => (
                    <tr key={enq._id.toString()} className="border-b border-white/5 hover:bg-white/5">
                      <td className="p-4">
                        <p className="font-medium text-white">{enq.name}</p>
                        <p className="text-xs text-gray-400">{enq.email}</p>
                      </td>
                      <td className="p-4 text-xs font-semibold text-white">{enq.product}</td>
                      <td className="p-4 text-xs text-gray-300">{enq.country}</td>
                      <td className="p-4 text-xs text-amber-400 font-bold">{enq.quantity}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-md text-xs font-medium ${
                          enq.status === 'reviewed' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 
                          enq.status === 'closed' ? 'bg-gray-500/10 text-gray-400 border border-gray-500/20' :
                          'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        }`}>
                          {enq.status || 'pending'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
