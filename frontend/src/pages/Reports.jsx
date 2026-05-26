

import { useState } from 'react';
import api from '../services/api';


function TabBtn({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 text-sm font-medium rounded-t-lg transition ${
        active
          ? 'bg-white text-blue-700 border-b-2 border-blue-600'
          : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
      }`}
    >
      {label}
    </button>
  );
}

export default function Reports() {
  const [activeTab, setActiveTab] = useState('');
  const [data,      setData]      = useState([]);
  const [grandTotal, setGrandTotal] = useState(null);
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState('');

  const loadReport = async (tab) => {
    setActiveTab(tab);
    setData([]); setGrandTotal(null); setError('');
    setLoading(true);
    try {
      const res = await api.get(`/reports/${tab}`);
      setData(res.data.data);
      if (res.data.grandTotal !== undefined) setGrandTotal(res.data.grandTotal);
    } catch {
      setError('Failed to load report.');
    } finally {
      setLoading(false);
    }
  };

  // Column definitions per tab
  const columns = {
    products: ['productcode', 'productname'],
    incoming: ['incomingid', 'productname', 'datetime', 'quantity', 'unityprice', 'totalprice'],
    outgoing: ['outgoingid', 'productname', 'datetime', 'quantity', 'unityprice', 'totalprice'],
    'inventory-status': ['productcode', 'productname', 'total_in', 'total_out', 'available_stock', 'total_value_in', 'total_value_out'],
  };
  const headers = {
    products:           ['Code', 'Product Name'],
    incoming:           ['ID', 'Product', 'Date & Time', 'Qty', 'Unit Price', 'Total Price'],
    outgoing:           ['ID', 'Product', 'Date & Time', 'Qty', 'Unit Price', 'Total Price'],
    'inventory-status': ['Code', 'Product', 'Total In', 'Total Out', 'Available Stock', 'Value In', 'Value Out'],
  };

  const formatCell = (col, val) => {
    if (val === null || val === undefined) return '—';
    if (col === 'datetime') return new Date(val).toLocaleString();
    if (['unityprice','totalprice','total_value_in','total_value_out'].includes(col))
      return Number(val).toFixed(2);
    return val;
  };

  const cellClass = (col, val) => {
    if (col === 'available_stock' && Number(val) <= 5) return 'text-red-500 font-bold';
    if (col === 'totalprice' || col === 'total_value_in') return 'text-green-600 font-semibold';
    if (col === 'total_value_out') return 'text-orange-500 font-semibold';
    return '';
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-700 mb-6">Reports</h2>

      {/* Tab Buttons */}
      <div className="flex gap-1 mb-0 border-b border-gray-200">
        <TabBtn label="Products"         active={activeTab === 'products'}          onClick={() => loadReport('products')} />
        <TabBtn label="Incoming"         active={activeTab === 'incoming'}          onClick={() => loadReport('incoming')} />
        <TabBtn label="Outgoing"         active={activeTab === 'outgoing'}          onClick={() => loadReport('outgoing')} />
        <TabBtn label="Inventory Status" active={activeTab === 'inventory-status'}  onClick={() => loadReport('inventory-status')} />
      </div>

      {/* Report Panel */}
      <div className="bg-white rounded-b-xl rounded-tr-xl shadow p-5">
        {!activeTab && (
          <p className="text-gray-400 text-sm text-center py-8">
            Select a report tab above to view data.
          </p>
        )}

        {loading && <p className="text-gray-500 text-sm">Loading report...</p>}
        {error   && <p className="text-red-500 text-sm">{error}</p>}

        {/* Grand Total Banner (Incoming / Outgoing) */}
        {grandTotal !== null && !loading && (
          <div className="mb-4 bg-blue-50 border border-blue-200 rounded-lg px-4 py-2 text-sm text-blue-700 font-semibold">
            Grand Total: {grandTotal}
          </div>
        )}

        {/* Data Table */}
        {activeTab && !loading && data.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                <tr>
                  {headers[activeTab].map(h => (
                    <th key={h} className="px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.map((row, i) => (
                  <tr key={i} className="border-t hover:bg-gray-50">
                    {columns[activeTab].map(col => (
                      <td key={col} className={`px-4 py-3 ${cellClass(col, row[col])}`}>
                        {formatCell(col, row[col])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab && !loading && data.length === 0 && !error && (
          <p className="text-gray-400 text-sm text-center py-6">No data available.</p>
        )}
      </div>
    </div>
  );
}
