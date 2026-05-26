

import { useEffect, useState } from 'react';
import api from '../services/api';
const nowLocal = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

const emptyForm = { productcode: '', datetime: nowLocal(), quantity: '', unityprice: '' };

export default function Incoming() {
  const [records,  setRecords]  = useState([]);
  const [products, setProducts] = useState([]);
  const [form,     setForm]     = useState(emptyForm);
  const [editId,   setEditId]   = useState(null);
  const [error,    setError]    = useState('');
  const [success,  setSuccess]  = useState('');
  const [loading,  setLoading]  = useState(false);

  useEffect(() => {
    fetchRecords();

    api.get('/products').then(res => setProducts(res.data)).catch(() => {});
  }, []);

  const fetchRecords = async () => {
    try {
      const res = await api.get('/incoming');
      setRecords(res.data);
    } catch {
      setError('Failed to load records.');
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Live preview of totalprice
  const previewTotal = form.quantity && form.unityprice
    ? (Number(form.quantity) * Number(form.unityprice)).toFixed(2)
    : '0.00';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');

    const { productcode, datetime, quantity, unityprice } = form;
    if (!productcode || !datetime || !quantity || !unityprice) {
      setError('All fields are required.');
      return;
    }

    setLoading(true);
    try {
      if (editId === null) {
        await api.post('/incoming', form);
        setSuccess('Record added successfully.');
      } else {
        await api.put(`/incoming/${editId}`, form);
        setSuccess('Record updated successfully.');
      }
      setForm(emptyForm);
      setEditId(null);
      fetchRecords();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (rec) => {
    setForm({
      productcode: rec.productcode,
      datetime:    rec.datetime?.slice(0, 16),
      quantity:    rec.quantity,
      unityprice:  rec.unityprice,
    });
    setEditId(rec.incomingid);
    setError(''); setSuccess('');
  };

  const handleCancel = () => { setForm(emptyForm); setEditId(null); };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this record?')) return;
    try {
      await api.delete(`/incoming/${id}`);
      setSuccess('Record deleted.');
      fetchRecords();
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed.');
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-700 mb-6">Incoming Products</h2>

      {error   && <div className="bg-red-100 text-red-700 px-4 py-2 rounded mb-4 text-sm">{error}</div>}
      {success && <div className="bg-green-100 text-green-700 px-4 py-2 rounded mb-4 text-sm">{success}</div>}

      {/* Form */}
      <div className="bg-white rounded-xl shadow p-5 mb-6">
        <h3 className="font-semibold text-gray-700 mb-4">
          {editId === null ? 'Add Incoming Record' : `Editing Record #${editId}`}
        </h3>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Product dropdown */}
          <div>
            <label className="block text-xs text-gray-500 mb-1">Product</label>
            <select
              name="productcode"
              value={form.productcode}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              <option value="">-- Select Product --</option>
              {products.map(p => (
                <option key={p.productcode} value={p.productcode}>
                  {p.productcode} — {p.productname}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-gray-500 mb-1">Date & Time</label>
            <input
              name="datetime"
              type="datetime-local"
              value={form.datetime}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-500 mb-1">Quantity</label>
            <input
              name="quantity"
              type="number"
              min="1"
              value={form.quantity}
              onChange={handleChange}
              placeholder="e.g. 50"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-500 mb-1">Unit Price</label>
            <input
              name="unityprice"
              type="number"
              min="0"
              step="0.01"
              value={form.unityprice}
              onChange={handleChange}
              placeholder="e.g. 250.00"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

   
          <div>
            <label className="block text-xs text-gray-500 mb-1">Total Price (preview)</label>
            <div className="border border-gray-200 bg-gray-50 rounded-lg px-3 py-2 text-sm font-semibold text-blue-700">
              {previewTotal}
            </div>
          </div>

        
          <div className="flex items-end gap-2">
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition disabled:opacity-60"
            >
              {loading ? 'Saving...' : editId === null ? 'Add Record' : 'Update'}
            </button>
            {editId !== null && (
              <button
                type="button"
                onClick={handleCancel}
                className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm transition"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Date & Time</th>
              <th className="px-4 py-3">Qty</th>
              <th className="px-4 py-3">Unit Price</th>
              <th className="px-4 py-3">Total Price</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {records.map(r => (
              <tr key={r.incomingid} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3">{r.incomingid}</td>
                <td className="px-4 py-3">{r.productname}</td>
                <td className="px-4 py-3">{new Date(r.datetime).toLocaleString()}</td>
                <td className="px-4 py-3">{r.quantity}</td>
                <td className="px-4 py-3">{Number(r.unityprice).toFixed(2)}</td>
                <td className="px-4 py-3 font-semibold text-green-600">{Number(r.totalprice).toFixed(2)}</td>
                <td className="px-4 py-3 flex gap-2">
                  <button onClick={() => handleEdit(r)}
                    className="bg-yellow-400 hover:bg-yellow-500 text-white px-3 py-1 rounded text-xs transition">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(r.incomingid)}
                    className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-xs transition">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {records.length === 0 && (
              <tr><td colSpan="7" className="px-5 py-4 text-center text-gray-400">No records yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
