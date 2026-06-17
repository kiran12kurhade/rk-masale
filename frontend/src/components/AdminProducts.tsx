// [kiran] AdminProducts view for catalog CRUD operations (Add, Edit, Delete spices)
import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';

interface WeightOption {
  label: string;
  price: number;
}

interface Product {
  _id: string;
  name: string;
  description?: string;
  category: string;
  image: string;
  basePrice: number;
  weightOptions: WeightOption[];
  inStock: boolean;
}

interface AdminProductsProps {
  token: string;
}

const AdminProducts: React.FC<AdminProductsProps> = ({ token }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  // Form State
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'Masala',
    basePrice: 100,
    image: '',
    inStock: true,
  });

  const [weightOptions, setWeightOptions] = useState<WeightOption[]>([
    { label: '250g', price: 100 },
    { label: '500g', price: 180 },
    { label: '1kg', price: 350 },
  ]);

  const categories = ['Masala', 'Mirchi Powder', 'Papad'];

  const fetchProducts = async () => {
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/api/products`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to fetch catalog');
      setProducts(data);
    } catch (err: any) {
      setError(err.message || 'Error fetching catalog');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      description: '',
      category: 'Masala',
      basePrice: 100,
      image: '',
      inStock: true,
    });
    setWeightOptions([
      { label: '250g', price: 100 },
      { label: '500g', price: 180 },
      { label: '1kg', price: 350 },
    ]);
    setIsModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description || '',
      category: product.category,
      basePrice: product.basePrice,
      image: product.image,
      inStock: product.inStock,
    });
    setWeightOptions(product.weightOptions.length > 0 ? product.weightOptions : [
      { label: '250g', price: product.basePrice },
      { label: '500g', price: product.basePrice * 1.8 },
      { label: '1kg', price: product.basePrice * 3.5 },
    ]);
    setIsModalOpen(true);
  };

  // Convert File Input to Base64 String
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData(prev => ({ ...prev, image: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const handleWeightPriceChange = (label: string, price: number) => {
    setWeightOptions(prev =>
      prev.map(opt => (opt.label === label ? { ...opt, price } : opt))
    );
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.image || !formData.basePrice) {
      alert('Please fill out name, image, and base price.');
      return;
    }

    const payload = {
      ...formData,
      weightOptions,
    };

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const isEdit = !!editingProduct;
      const url = isEdit ? `${apiUrl}/api/products/${editingProduct?._id}` : `${apiUrl}/api/products`;
      const method = isEdit ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Operation failed');

      alert(isEdit ? 'Spice updated successfully!' : 'Spice added successfully!');
      setIsModalOpen(false);
      fetchProducts();
    } catch (err: any) {
      alert(err.message || 'Failed to save product');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this spice product?')) return;

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/api/products/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to delete');

      alert('Spice deleted successfully.');
      fetchProducts();
    } catch (err: any) {
      alert(err.message || 'Delete failed');
    }
  };

  if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}>Loading products management...</div>;
  if (error) return <div style={{ color: 'var(--error)', padding: '20px', textAlign: 'center' }}>{error}</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ fontSize: '20px', fontWeight: 800 }}>मसाले व्यवस्थापन (Product CRUD)</h3>
        <button onClick={openAddModal} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Plus size={18} /> Add New Spice
        </button>
      </div>

      {/* Grid List */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: '20px'
      }}>
        {products.map((product) => (
          <div key={product._id} className="glass-panel" style={{
            borderRadius: 'var(--radius-md)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            border: '1px solid var(--gray-light)'
          }}>
            <div style={{ width: '100%', height: '180px', position: 'relative', backgroundColor: 'var(--gray-light)' }}>
              <img src={product.image} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <span style={{ position: 'absolute', top: '10px', left: '10px' }} className={`badge ${product.inStock ? 'badge-success' : 'badge-danger'}`}>
                {product.inStock ? 'In Stock' : 'Out of Stock'}
              </span>
            </div>

            <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px', flexGrow: 1 }}>
              <div>
                <span style={{ fontSize: '11px', color: 'var(--primary)', fontWeight: 700, textTransform: 'uppercase' }}>{product.category}</span>
                <h4 style={{ fontSize: '15px', fontWeight: 700, marginTop: '2px' }}>{product.name}</h4>
              </div>

              {/* Weight Prices Display */}
              <div style={{ backgroundColor: 'var(--light)', padding: '8px 12px', borderRadius: 'var(--radius-sm)', fontSize: '12px' }}>
                <span style={{ fontWeight: 600, color: 'var(--gray)' }}>WEIGHT VARIANT PRICES:</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginTop: '4px' }}>
                  {product.weightOptions.map(opt => (
                    <div key={opt.label} style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>{opt.label}:</span>
                      <span style={{ fontWeight: 700 }}>₹{opt.price}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div style={{
                display: 'flex',
                gap: '8px',
                marginTop: 'auto',
                paddingTop: '12px',
                borderTop: '1px solid var(--gray-light)'
              }}>
                <button
                  onClick={() => openEditModal(product)}
                  className="btn btn-secondary"
                  style={{ flex: 1, padding: '8px 0', fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                >
                  <Edit2 size={14} /> Edit
                </button>
                <button
                  onClick={() => handleDeleteProduct(product._id)}
                  className="btn"
                  style={{
                    backgroundColor: 'rgba(211, 47, 47, 0.1)',
                    color: 'var(--error)',
                    flex: 1,
                    padding: '8px 0',
                    fontSize: '13px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '4px'
                  }}
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* CRUD MODAL */}
      {isModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(0,0,0,0.5)',
          backdropFilter: 'blur(4px)',
          zIndex: 200,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }} onClick={() => setIsModalOpen(false)}>
          
          <div style={{
            width: '100%',
            maxWidth: '550px',
            maxHeight: '90vh',
            overflowY: 'auto',
            backgroundColor: 'var(--white)',
            borderRadius: 'var(--radius-md)',
            padding: '24px',
            position: 'relative'
          }} onClick={(e) => e.stopPropagation()}>
            
            <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '20px' }}>
              {editingProduct ? 'Edit Spice Catalog Item' : 'Add New Spice Catalog Item'}
            </h3>

            <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              
              {/* Product Name */}
              <div className="form-group">
                <label className="form-label">Spice Name (मसाल्याचे नाव)</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="form-input"
                  placeholder="e.g. स्पेशल मटण मसाला"
                  required
                />
              </div>

              {/* Description */}
              <div className="form-group">
                <label className="form-label">Description (माहिती)</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  className="form-input"
                  placeholder="Describe flavour, ingredients..."
                  style={{ minHeight: '60px' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                {/* Category */}
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                    className="form-input"
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                {/* Base price */}
                <div className="form-group">
                  <label className="form-label">Base Price (INR)</label>
                  <input
                    type="number"
                    value={formData.basePrice}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setFormData(prev => ({ ...prev, basePrice: val }));
                    }}
                    className="form-input"
                    required
                  />
                </div>
              </div>

              {/* Stock Status toggle */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <input
                  type="checkbox"
                  id="inStockCheck"
                  checked={formData.inStock}
                  onChange={(e) => setFormData(prev => ({ ...prev, inStock: e.target.checked }))}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                />
                <label htmlFor="inStockCheck" style={{ fontWeight: 600, fontSize: '14px', cursor: 'pointer' }}>
                  Product in Stock (उपलब्ध आहे)
                </label>
              </div>

              {/* Image upload */}
              <div className="form-group">
                <label className="form-label">Spice Photo</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="form-input"
                  style={{ padding: '8px' }}
                />
                {formData.image && (
                  <div style={{ marginTop: '10px', height: '100px', width: '100px', borderRadius: '4px', overflow: 'hidden', border: '1px solid var(--gray-light)' }}>
                    <img src={formData.image} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                )}
              </div>

              {/* Weight Prices Edit options */}
              <div style={{ borderTop: '1px solid var(--gray-light)', paddingTop: '16px' }}>
                <span className="form-label">Adjust Weight Variant Prices:</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
                  {weightOptions.map((opt) => (
                    <div key={opt.label} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontWeight: 700, width: '60px' }}>{opt.label}:</span>
                      <input
                        type="number"
                        value={opt.price}
                        onChange={(e) => handleWeightPriceChange(opt.label, Number(e.target.value))}
                        className="form-input"
                        style={{ padding: '8px 12px' }}
                        placeholder="Price"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Submit Buttons */}
              <div style={{ display: 'flex', gap: '12px', borderTop: '1px solid var(--gray-light)', paddingTop: '16px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                >
                  Save Changes
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
