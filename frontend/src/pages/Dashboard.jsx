
import { useEffect, useState } from 'react';
import api from '../services/api';


function StatCard({ title, value, color, icon }) {
  return (
    <div className={`bg-white rounded-xl shadow p-5 border-l-4 ${color}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <p className="text-3xl font-bold text-gray-800 ">{value}</p>
        </div>
        <span className="text-4xl">{icon}</span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [stats,   setStats]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  useEffect(() => {
   
    api.get('/reports/inventory-status')
      .then(res => setStats(res.data.data))
      .catch(() => setError('Failed to load dashboard data.'))
      .finally(() => setLoading(false));
  }, []);

  
  const totalProducts  = stats.length;
  const totalIn        = stats.reduce((s, r) => s + Number(r.total_in),  0);
  const totalOut       = stats.reduce((s, r) => s + Number(r.total_out), 0);
  const lowStockItems  = stats.filter(r => Number(r.available_stock) <= 5);

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-700 mb-6">Dashboard</h2>

      {loading && <p className="text-gray-500">Loading...</p>}
      {error   && <p className="text-red-500">{error}</p>}

  
      {!loading && !error && (
        <>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
  <div>Total Products: {totalProducts}</div>
  <div>Total Received: {totalIn}</div>
  <div>Total Sold: {totalOut}</div>
  <div>Low Stock Items: {lowStockItems.length}</div>
</div>
          <div className="bg-white rounded-xl shadow overflow-x-auto">
            <div className="px-5 py-4 border-b">
              <h3 className="font-semibold text-gray-700">Current Inventory Status</h3>
            </div>
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                <tr>
                  <th className="px-5 py-3">Code</th>
                  <th className="px-5 py-3">Product</th>
                  <th className="px-5 py-3">Total In</th>
                  <th className="px-5 py-3">Total Out</th>
                  <th className="px-5 py-3">Available Stock</th>
                </tr>
              </thead>
              <tbody>
                {stats.map(row => (
                  <tr key={row.productcode} className="border-t hover:bg-gray-50">
                    <td className="px-5 py-3">{row.productcode}</td>
                    <td className="px-5 py-3">{row.productname}</td>
                    <td className="px-5 py-3 text-green-600">{row.total_in}</td>
                    <td className="px-5 py-3 text-orange-500">{row.total_out}</td>
                    <td className="px-5 py-3">
                      <span className={`font-semibold ${Number(row.available_stock) <= 5 ? 'text-red-500' : 'text-blue-600'}`}>
                        {row.available_stock}
                      </span>
                    </td>
                  </tr>
                ))}
                {stats.length === 0 && (
                  <tr><td colSpan="5" className="px-5 py-4 text-center text-gray-400">No products found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
