
import { useEffect, useState } from 'react';
import api from '../services/api';


const emptyForm = { productcode: '', productname: '' };

export default function Products() {
  const [products, setProducts] = useState([]);
  const [form,     setForm]     = useState(emptyForm);
  const [editCode, setEditCode] = useState(null);  
  const [error,    setError]    = useState('');
  const [success,  setSuccess]  = useState('');
  const [loading,  setLoading]  = useState(false);

 
  useEffect(() => { fetchProducts(); }, []);

  const fetchProducts = async () => {
    try {
      const res = await api.get('/products');
      setProducts(res.data);
    } catch {
      setError('Failed to load products.');
    }
  };


  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');

    if (!form.productcode || !form.productname) {
      setError('Both fields are required.');
      return;
    }

    setLoading(true);
    try {
      if (editCode === null) {
    
        await api.post('/products', form);
        setSuccess('Product added successfully.');
      } else {
   
        await api.put(`/products/${editCode}`, { productname: form.productname });
        setSuccess('Product updated successfully.');
      }
      setForm(emptyForm);
      setEditCode(null);
      fetchProducts(); 
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed.');
    } finally {
      setLoading(false);
    }
  };


  const handleEdit = (product) => {
    setForm({ productcode: product.productcode, productname: product.productname });
    setEditCode(product.productcode);
    setError(''); setSuccess('');
  };

  
  const handleCancel = () => {
    setForm(emptyForm);
    setEditCode(null);
    setError(''); setSuccess('');
  };

  const handleDelete = async (code) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await api.delete(`/products/${code}`);
      setSuccess('Product deleted.');
      fetchProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed.');
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-700 mb-6">Products</h2>

  
      {error   && <div className="bg-red-100 text-red-700 px-4 py-2 rounded mb-4 text-sm">{error}</div>}
      {success && <div className="bg-green-100 text-green-700 px-4 py-2 rounded mb-4 text-sm">{success}</div>}

    
      <div className="bg-white rounded-xl shadow p-5 mb-6">
        <h3 className="font-semibold text-gray-700 mb-4">
          {editCode === null ? 'Add New Product' : `Editing Product #${editCode}`}
        </h3>
        <form onSubmit={handleSubmit} className="flex flex-wrap gap-3 items-end">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Product Code</label>
            <input
              name="productcode"
              type="number"
              value={form.productcode}
              onChange={handleChange}
              disabled={editCode !== null} 
              placeholder="e.g. 1001"
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-36 focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:bg-gray-100"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Product Name</label>
            <input
              name="productname"
              type="text"
              value={form.productname}
              onChange={handleChange}
              placeholder=""
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-56 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition disabled:opacity-60"
          >
            {loading ? 'Saving...' : editCode === null ? 'Add Product' : 'Update Product'}
          </button>
          {editCode !== null && (
            <button
              type="button"
              onClick={handleCancel}
              className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm "
            >
              Cancel
            </button>
          )}
        </form>
      </div>

      
      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
            <tr>
              <th className="px-5 py-3">Code</th>
              <th className="px-5 py-3">Product Name</th>
              <th className="px-5 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p.productcode} className="border-t hover:bg-gray-50">
                <td className="px-5 py-3">{p.productcode}</td>
                <td className="px-5 py-3">{p.productname}</td>
                <td className="px-5 py-3 flex gap-2">
                  <button
                    onClick={() => handleEdit(p)}
                    className="bg-yellow-400 hover:bg-yellow-500 text-white px-3 py-1 rounded text-xs "
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(p.productcode)}
                    className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-xs "
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr><td colSpan="3" className="px-5 py-4 text-center text-gray-400">No products yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
