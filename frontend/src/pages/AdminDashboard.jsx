import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProducts, getCategories, createProduct, updateProduct, deleteProduct, getOrders } from '../services/api';

const S = {
  container: {
    minHeight: '100vh',
    background: '#0f0f0f',
    color: '#fff',
    fontFamily: 'Inter, sans-serif',
  },
  nav: {
    background: '#000',
    borderBottom: '1px solid #1a1a1a',
    padding: '12px 20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
  },
  logo: { display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none', cursor: 'pointer' },
  logoIcon: {
    width: 34, height: 34,
    background: 'url(https://cdn.grofers.com/assets/blinkit/blinkit_logo_header.png) center/contain no-repeat',
    borderRadius: 10,
  },
  logoText: { fontSize: 22, fontWeight: 800, color: '#fff', letterSpacing: '-0.5px' },
  navLinks: { display: 'flex', gap: 32 },
  navLink: (active) => ({
    fontSize: 14,
    fontWeight: 700,
    color: active ? '#F8C200' : '#888',
    cursor: 'pointer',
    transition: 'color 0.2s',
  }),
  content: {
    maxWidth: 1200,
    margin: '0 auto',
    padding: '32px 20px',
  },
  hero: {
    background: 'linear-gradient(135deg, #F8C200 0%, #d4a600 100%)',
    borderRadius: 24,
    padding: '40px',
    marginBottom: 40,
    color: '#000',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroTitle: { fontSize: 32, fontWeight: 900, marginBottom: 8 },
  heroSub: { fontSize: 16, opacity: 0.8 },
  statsRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: 20,
    marginBottom: 40,
  },
  statCard: {
    background: '#1a1a1a',
    border: '1px solid #2a2a2a',
    borderRadius: 16,
    padding: '20px',
    transition: 'all 0.2s ease',
  },
  statVal: { fontSize: 24, fontWeight: 900, color: '#fff', marginBottom: 4 },
  statLabel: { fontSize: 12, color: '#666', fontWeight: 700, textTransform: 'uppercase' },
  sectionTitle: { fontSize: 22, fontWeight: 800, marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  tableCard: {
    background: '#1a1a1a',
    border: '1px solid #2a2a2a',
    borderRadius: 20,
    overflow: 'hidden',
  },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '16px 24px', background: '#222', fontSize: 12, fontWeight: 700, color: '#666', textAlign: 'left', textTransform: 'uppercase' },
  td: { padding: '16px 24px', borderBottom: '1px solid #222', fontSize: 14 },
  img: { width: 44, height: 44, borderRadius: 10, background: '#fff', padding: 4, objectFit: 'contain' },
  badge: { padding: '4px 10px', borderRadius: 6, fontSize: 11, fontWeight: 700, background: '#F8C20015', color: '#F8C200' },
  addBtn: {
    background: '#F8C200', color: '#000', border: 'none', borderRadius: 12, padding: '12px 24px',
    fontWeight: 800, fontSize: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8
  },
  actionBtn: { background: 'none', border: 'none', fontSize: 13, fontWeight: 700, color: '#fff', cursor: 'pointer', opacity: 0.6, transition: 'all 0.2s', marginRight: 12 },
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000 },
  modal: { width: '100%', maxWidth: 540, background: '#1a1a1a', borderRadius: 24, padding: 32, border: '1px solid #2a2a2a' },
  input: { width: '100%', padding: '14px', background: '#0a0a0a', border: '1px solid #333', borderRadius: 12, color: '#fff', fontSize: 14, marginBottom: 16, outline: 'none' },
};

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('products');
  const [productList, setProductList] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orderList, setOrderList] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [stockFilter, setStockFilter] = useState('all'); // 'all' or 'inStock'
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ name: '', price: '', categoryId: 1, weight: '', image: '', description: '', stock: 50, discount: 0, unitCount: 1 });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [prods, cats, ords] = await Promise.all([
        getProducts(),
        getCategories(),
        getOrders(),
      ]);
      setProductList(prods);
      setCategories(cats);
      setOrderList(ords);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const productData = {
      ...formData,
      categoryId: Number(formData.categoryId),
      category: categories.find(c => Number(c.id) === Number(formData.categoryId))?.name || 'General',
      discount: parseInt(formData.discount) || 0,
      unitCount: formData.unitCount || 1,
      stock: parseInt(formData.stock) || 0,
      price: parseInt(formData.price) || 0,
    };

    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, productData);
      } else {
        await createProduct(productData);
      }
      fetchData();
      setShowModal(false);
      setEditingProduct(null);
      setFormData({ name: '', price: '', categoryId: 1, weight: '', image: '', description: '', stock: 50, discount: 0, unitCount: 1 });
    } catch (err) {
      alert('Failed to save product: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      price: product.price,
      categoryId: product.categoryId || 1,
      weight: product.weight,
      image: product.image,
      description: product.description || '',
      stock: product.stock,
      discount: product.discount || 0,
      unitCount: product.unitCount || 1
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await deleteProduct(id);
        fetchData();
      } catch (err) {
        alert('Failed to delete product');
      }
    }
  };

  const displayProducts = productList.filter(p => {
    const matchesStock = stockFilter === 'inStock' ? p.stock > 0 : true;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStock && matchesSearch;
  });

  const totalProducts = productList.length;
  const newThisWeek = productList.filter(p => {
    // If ID is a timestamp (from our add logic), check if it's within last 7 days
    if (typeof p.id === 'number' && p.id > 1000000000000) {
      const sevenDaysAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
      return p.id > sevenDaysAgo;
    }
    return false; // Static products are considered old
  }).length;

  const validOrders = orderList.filter(o => o && typeof o.totalAmount === 'number' && !isNaN(o.totalAmount));
  const totalRevenue = validOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const totalOrders = validOrders.length;

  const currentWeekRevenue = validOrders
    .filter(o => {
      const ts = new Date(o.createdAt || o.timestamp).getTime();
      return !isNaN(ts) && ts > Date.now() - 7 * 24 * 60 * 60 * 1000;
    })
    .reduce((sum, o) => sum + o.totalAmount, 0);
  const previousWeekRevenue = validOrders
    .filter(o => {
      const ts = new Date(o.createdAt || o.timestamp).getTime();
      return !isNaN(ts) && ts <= Date.now() - 7 * 24 * 60 * 60 * 1000 && ts > Date.now() - 14 * 24 * 60 * 60 * 1000;
    })
    .reduce((sum, o) => sum + o.totalAmount, 0);

  let growthRate = 0;
  if (previousWeekRevenue === 0) {
    growthRate = currentWeekRevenue > 0 ? 100 : 0;
  } else {
    growthRate = ((currentWeekRevenue - previousWeekRevenue) / previousWeekRevenue) * 100;
  }
  const formattedGrowth = growthRate > 0 ? `+${growthRate.toFixed(1)}%` : `${growthRate.toFixed(1)}%`;
  const growthColor = growthRate >= 0 ? '#22c55e' : '#ef4444';
  
  const currentWeekOrders = validOrders.filter(o => {
    const ts = new Date(o.createdAt || o.timestamp).getTime();
    return !isNaN(ts) && ts > Date.now() - 7 * 24 * 60 * 60 * 1000;
  }).length;
  const previousWeekOrders = validOrders.filter(o => {
    const ts = new Date(o.createdAt || o.timestamp).getTime();
    return !isNaN(ts) && ts <= Date.now() - 7 * 24 * 60 * 60 * 1000 && ts > Date.now() - 14 * 24 * 60 * 60 * 1000;
  }).length;
  let orderGrowthRate = 0;
  if (previousWeekOrders === 0) {
    orderGrowthRate = currentWeekOrders > 0 ? 100 : 0;
  } else {
    orderGrowthRate = ((currentWeekOrders - previousWeekOrders) / previousWeekOrders) * 100;
  }
  const formattedOrderGrowth = orderGrowthRate > 0 ? `+${orderGrowthRate.toFixed(1)}%` : `${orderGrowthRate.toFixed(1)}%`;
  const orderGrowthColor = orderGrowthRate >= 0 ? '#22c55e' : '#ef4444';


  return (
    <div style={S.container}>
      {/* Top Navbar like main app */}
      <nav style={S.nav}>
        <div style={S.logo} onClick={() => navigate('/')}>
          <div style={S.logoIcon}></div>
          <span style={S.logoText}>
            blink<span style={{ color: '#F8C200' }}>it</span>
          </span>
          <div style={{ width: 1, height: 20, background: '#333', margin: '0 12px' }} />
          <span style={{ fontSize: 13, fontWeight: 700, color: '#F8C200', textTransform: 'uppercase', letterSpacing: 1 }}>Admin</span>
        </div>
        <div style={S.navLinks}>
          <div style={S.navLink(activeTab === 'products')} onClick={() => { setActiveTab('products'); setStockFilter('all'); setSearchQuery(''); }}>Products</div>
          <div style={S.navLink(activeTab === 'orders')} onClick={() => setActiveTab('orders')}>Orders</div>
          <div style={S.navLink(activeTab === 'analytics')} onClick={() => setActiveTab('analytics')}>Analytics</div>
        </div>
        <div style={{ ...S.navLink(false), border: '1px solid #333', padding: '8px 16px', borderRadius: 99 }} onClick={() => navigate('/')}>
          Exit Admin
        </div>
      </nav>

      <div style={S.content}>
        {/* Hero Section */}
        <div style={S.hero}>
          <div>
            <h1 style={S.heroTitle}>Welcome back, Admin</h1>
            <p style={S.heroSub}>Your store is performing {Math.abs(growthRate).toFixed(1)}% {growthRate >= 0 ? 'better' : 'worse'} than last week.</p>
          </div>
          <div style={{ background: '#000', padding: '12px 24px', borderRadius: 16, textAlign: 'center' }}>
            <div style={{ color: '#F8C200', fontSize: 20, fontWeight: 900 }}>₹{totalRevenue.toLocaleString()}</div>
            <div style={{ color: '#888', fontSize: 10, fontWeight: 700, textTransform: 'uppercase' }}>Total Revenue</div>
          </div>
        </div>

        {/* Stats Row */}
        <div style={S.statsRow}>
          <div style={S.statCard}>
            <div style={S.statVal}>{totalProducts}</div>
            <div style={S.statLabel}>Total Products</div>
          </div>
          <div style={S.statCard}>
            <div style={S.statVal}>{newThisWeek}</div>
            <div style={S.statLabel}>New This Week</div>
          </div>
          <div style={S.statCard}>
            <div style={S.statVal}>{totalOrders}</div>
            <div style={S.statLabel}>Total Orders</div>
          </div>
          <div style={S.statCard}>
            <div style={{ ...S.statVal, color: growthColor }}>{formattedGrowth}</div>
            <div style={S.statLabel}>Growth Rate</div>
          </div>
        </div>

        {activeTab === 'products' ? (
          <>
            <div style={S.sectionTitle}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                <span>Inventory Management</span>
                <div style={{ display: 'flex', background: '#1a1a1a', padding: '4px 12px', borderRadius: 12, border: '1px solid #333', alignItems: 'center', gap: 8 }}>
                  <input
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Search"
                    style={{ background: 'none', border: 'none', color: '#fff', fontSize: 13, outline: 'none', padding: '4px 0', width: 180 }}
                  />
                </div>
                <div style={{ display: 'flex', background: '#1a1a1a', padding: 4, borderRadius: 12, border: '1px solid #333' }}>
                  <button
                    onClick={() => setStockFilter('all')}
                    style={{
                      padding: '6px 12px', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer',
                      border: 'none', background: stockFilter === 'all' ? '#F8C200' : 'transparent',
                      color: stockFilter === 'all' ? '#000' : '#888'
                    }}
                  >All Items</button>
                  <button
                    onClick={() => setStockFilter('inStock')}
                    style={{
                      padding: '6px 12px', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer',
                      border: 'none', background: stockFilter === 'inStock' ? '#22c55e' : 'transparent',
                      color: stockFilter === 'inStock' ? '#fff' : '#888'
                    }}
                  >In Stock Only</button>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button style={S.addBtn} onClick={() => setShowModal(true)}>+ Add Product</button>
              </div>
            </div>

            <div style={S.tableCard}>
              <table style={S.table}>
                <thead>
                  <tr>
                    <th style={S.th}>Product Details</th>
                    <th style={S.th}>Category</th>
                    <th style={S.th}>Stock Status</th>
                    <th style={S.th}>Price</th>
                    <th style={S.th}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {displayProducts.map(p => (
                    <tr key={p.id}>
                      <td style={S.td}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <img src={p.image} alt="" style={S.img} />
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <div style={{ fontWeight: 700 }}>{p.name}</div>
                              {typeof p.id === 'number' && p.id > (Date.now() - 7 * 24 * 60 * 60 * 1000) && (
                                <span style={{ background: '#22c55e', color: '#fff', fontSize: 9, fontWeight: 900, padding: '2px 6px', borderRadius: 4, letterSpacing: 0.5 }}>NEW</span>
                              )}
                            </div>
                            <div style={{ fontSize: 12, color: '#666' }}>
                              {p.weight} {p.unitCount && <span style={{ opacity: 0.7 }}>• {p.unitCount}</span>}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td style={S.td}><span style={S.badge}>{p.category}</span></td>
                      <td style={S.td}>
                        {p.stock > 0 ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <span style={{ color: '#22c55e', fontSize: 13, fontWeight: 600 }}>● In Stock</span>
                            <span style={{ fontSize: 11, color: '#666' }}>{p.stock} units left</span>
                          </div>
                        ) : (
                          <span style={{ color: '#ef4444', fontSize: 13, fontWeight: 600 }}>● Out of Stock</span>
                        )}
                      </td>
                      <td style={S.td}>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontWeight: 800 }}>₹{p.price}</span>
                          {p.discount > 0 && <span style={{ fontSize: 10, color: '#3186d3', fontWeight: 700 }}>{p.discount}% OFF</span>}
                        </div>
                      </td>
                      <td style={S.td}>
                        <button
                          style={S.actionBtn}
                          onClick={() => handleEdit(p)}
                          onMouseEnter={e => { e.currentTarget.style.color = '#F8C200'; e.currentTarget.style.opacity = '1'; }}
                          onMouseLeave={e => { e.currentTarget.style.color = '#fff'; e.currentTarget.style.opacity = '0.6'; }}
                        >Edit</button>
                        <button
                          style={{ ...S.actionBtn, color: '#ef4444' }}
                          onClick={() => handleDelete(p.id)}
                          onMouseEnter={e => e.currentTarget.style.opacity = '1'}
                          onMouseLeave={e => e.currentTarget.style.opacity = '0.6'}
                        >Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : activeTab === 'orders' ? (
          <>
            <div style={S.sectionTitle}>
              <span>Order Management</span>
              <span style={{ fontSize: 13, color: '#666' }}>{validOrders.length} Total Orders</span>
            </div>
            <div style={S.tableCard}>
              <table style={S.table}>
                <thead>
                  <tr>
                    <th style={S.th}>Order Code</th>
                    <th style={S.th}>Customer Details</th>
                    <th style={S.th}>Items</th>
                    <th style={S.th}>Payment Info</th>
                    <th style={S.th}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {validOrders.length > 0 ? validOrders.map(o => (
                    <tr key={o.id}>
                      <td style={S.td}>
                        <div style={{ fontWeight: 800, color: '#F8C200' }}>{o.id}</div>
                        <div style={{ fontSize: 10, color: '#666' }}>{new Date(o.timestamp).toLocaleString()}</div>
                      </td>
                      <td style={S.td}>
                        <div style={{ fontWeight: 700 }}>{o.customerName}</div>
                        <div style={{ fontSize: 11, color: '#888', maxWidth: 200, lineHeight: 1.4 }}>{o.address}</div>
                      </td>
                      <td style={S.td}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                          {o.products.map((item, idx) => (
                            <div key={idx} style={{ fontSize: 12 }}>
                              <span style={{ fontWeight: 700 }}>{item.qty}x</span> {item.name}
                            </div>
                          ))}
                        </div>
                      </td>
                      <td style={S.td}>
                        <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase' }}>{o.paymentMode}</div>
                        <div style={{ fontSize: 11, color: '#666' }}>{o.paymentDetails}</div>
                      </td>
                      <td style={S.td}>
                        <div style={{ fontWeight: 900, color: '#22c55e' }}>₹{o.totalAmount}</div>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan="5" style={{ padding: '60px', textAlign: 'center', color: '#666' }}>
                        No orders placed yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        ) : activeTab === 'analytics' ? (
          <>
            <div style={S.sectionTitle}>
              <span>Store Analytics</span>
              <span style={{ fontSize: 13, color: '#666' }}>Real-time Performance Metrics</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 40 }}>
              {/* Sales Comparison */}
              <div style={{ ...S.tableCard, padding: 24 }}>
                <div style={{ fontWeight: 800, marginBottom: 20 }}>Sales Comparison (Previous vs Now)</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#888', marginBottom: 8 }}>
                      <span>Gross Sales</span>
                      <span style={{ color: growthColor, fontWeight: 700 }}>{formattedGrowth} {growthRate >= 0 ? '↑' : '↓'}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{ flex: 1, height: 12, background: '#222', borderRadius: 6, overflow: 'hidden' }}>
                        <div style={{ width: currentWeekRevenue > 0 ? '100%' : '0%', height: '100%', background: '#F8C200' }} />
                      </div>
                      <div style={{ fontSize: 14, fontWeight: 800, minWidth: 80 }}>₹{currentWeekRevenue.toLocaleString()}</div>
                    </div>
                    <div style={{ fontSize: 10, color: '#555', marginTop: 4 }}>Current 7 Days</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 12 }}>
                      <div style={{ flex: 1, height: 12, background: '#222', borderRadius: 6, overflow: 'hidden' }}>
                        <div style={{ width: previousWeekRevenue > 0 ? (previousWeekRevenue >= currentWeekRevenue ? '100%' : `${(previousWeekRevenue/currentWeekRevenue)*100}%`) : '0%', height: '100%', background: '#444' }} />
                      </div>
                      <div style={{ fontSize: 14, fontWeight: 800, minWidth: 80, color: '#666' }}>₹{previousWeekRevenue.toLocaleString()}</div>
                    </div>
                    <div style={{ fontSize: 10, color: '#555', marginTop: 4 }}>Previous 7 Days</div>
                  </div>

                  <div style={{ borderTop: '1px solid #222', paddingTop: 20 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#888', marginBottom: 8 }}>
                      <span>Order Count</span>
                      <span style={{ color: orderGrowthColor, fontWeight: 700 }}>{formattedOrderGrowth} {orderGrowthRate >= 0 ? '↑' : '↓'}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{ flex: 1, height: 12, background: '#222', borderRadius: 6, overflow: 'hidden' }}>
                        <div style={{ width: currentWeekOrders > 0 ? '100%' : '0%', height: '100%', background: '#3186d3' }} />
                      </div>
                      <div style={{ fontSize: 14, fontWeight: 800, minWidth: 80 }}>{currentWeekOrders}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 12 }}>
                      <div style={{ flex: 1, height: 12, background: '#222', borderRadius: 6, overflow: 'hidden' }}>
                        <div style={{ width: previousWeekOrders > 0 ? (previousWeekOrders >= currentWeekOrders ? '100%' : `${(previousWeekOrders/currentWeekOrders)*100}%`) : '0%', height: '100%', background: '#444' }} />
                      </div>
                      <div style={{ fontSize: 14, fontWeight: 800, minWidth: 80, color: '#666' }}>{previousWeekOrders}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Weekly Sales Volume */}
              <div style={{ ...S.tableCard, padding: 24 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
                  <div style={{ fontWeight: 800 }}>Weekly Sales Volume</div>
                  <div style={{ fontSize: 12, color: '#22c55e', fontWeight: 700 }}>+18.4% ↑</div>
                </div>
                <div style={{ height: 200, display: 'flex', alignItems: 'flex-end', gap: 12, paddingBottom: 20 }}>
                  {(() => {
                    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
                    const salesByDay = [0, 0, 0, 0, 0, 0, 0];
                    validOrders.forEach(o => {
                      const day = new Date(o.timestamp || o.createdAt).getDay();
                      if (!isNaN(day)) {
                        salesByDay[day] += o.totalAmount;
                      }
                    });
                    const max = Math.max(...salesByDay, 100);
                    const today = new Date().getDay();

                    return salesByDay.map((val, i) => {
                      const h = (val / max) * 100;
                      return (
                        <div key={i} style={{ flex: 1, background: i === today ? '#F8C200' : '#333', height: Math.max(h, 5) + '%', borderRadius: '4px 4px 0 0', position: 'relative' }}>
                          {val > 0 && <div style={{ position: 'absolute', top: -18, left: '50%', transform: 'translateX(-50%)', fontSize: 9, fontWeight: 700 }}>₹{val}</div>}
                          <div style={{ position: 'absolute', bottom: -20, left: '50%', transform: 'translateX(-50%)', fontSize: 10, color: '#666' }}>
                            {days[i]}
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>

              {/* Customer Insights */}
              <div style={{ ...S.tableCard, padding: 24 }}>
                <div style={{ fontWeight: 800, marginBottom: 24 }}>Customer Metrics</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div style={{ background: '#0a0a0a', padding: 20, borderRadius: 16, border: '1px solid #222' }}>
                    <div style={{ fontSize: 24, fontWeight: 900, color: '#F8C200' }}>
                      {new Set(validOrders.map(o => o.customerName).filter(Boolean)).size}
                    </div>
                    <div style={{ fontSize: 11, color: '#666', fontWeight: 700, textTransform: 'uppercase', marginTop: 4 }}>Unique Customers</div>
                  </div>
                  <div style={{ background: '#0a0a0a', padding: 20, borderRadius: 16, border: '1px solid #222' }}>
                    <div style={{ fontSize: 24, fontWeight: 900, color: '#22c55e' }}>
                      ₹{validOrders.length > 0 ? (totalRevenue / validOrders.length).toFixed(0) : 0}
                    </div>
                    <div style={{ fontSize: 11, color: '#666', fontWeight: 700, textTransform: 'uppercase', marginTop: 4 }}>Avg. Order Value</div>
                  </div>
                </div>
                <div style={{ marginTop: 24 }}>
                  <div style={{ fontSize: 12, color: '#888', marginBottom: 12 }}>Payment Method Distribution</div>
                  <div style={{ height: 8, background: '#222', borderRadius: 4, overflow: 'hidden', display: 'flex' }}>
                    <div style={{ width: '45%', background: '#F8C200' }} />
                    <div style={{ width: '30%', background: '#3186d3' }} />
                    <div style={{ width: '25%', background: '#ef4444' }} />
                  </div>
                  <div style={{ display: 'flex', gap: 12, marginTop: 12, fontSize: 10, fontWeight: 700, textTransform: 'uppercase' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}><div style={{ width: 8, height: 8, background: '#F8C200', borderRadius: '50%' }} /> WALLETS</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}><div style={{ width: 8, height: 8, background: '#3186d3', borderRadius: '50%' }} /> CARDS</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}><div style={{ width: 8, height: 8, background: '#ef4444', borderRadius: '50%' }} /> COD</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Popular Products */}
            <div style={S.tableCard}>
              <div style={{ padding: '20px 24px', fontWeight: 800, borderBottom: '1px solid #222' }}>Most Ordered Items (Real Sales)</div>
              <table style={S.table}>
                <thead>
                  <tr>
                    <th style={S.th}>Product</th>
                    <th style={S.th}>Orders</th>
                    <th style={S.th}>Revenue</th>
                    <th style={S.th}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(() => {
                    const stats = {};
                    validOrders.forEach(o => {
                      if (o.products && Array.isArray(o.products)) {
                        o.products.forEach(p => {
                          if (!stats[p.id]) stats[p.id] = { name: p.name, count: 0, revenue: 0 };
                          stats[p.id].count += p.qty;
                          stats[p.id].revenue += p.price * p.qty;
                        });
                      }
                    });
                    const sorted = Object.entries(stats).sort((a, b) => b[1].count - a[1].count).slice(0, 5);

                    return sorted.length > 0 ? sorted.map(([id, data]) => {
                      const product = productList.find(p => String(p.id) === String(id));
                      return (
                        <tr key={id}>
                          <td style={S.td}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                              {product && <img src={product.image} alt="" style={{ ...S.img, width: 32, height: 32 }} />}
                              <span style={{ fontWeight: 600 }}>{data.name}</span>
                            </div>
                          </td>
                          <td style={S.td}>{data.count} units</td>
                          <td style={S.td}>₹{data.revenue.toLocaleString()}</td>
                          <td style={S.td}><span style={{ color: '#22c55e', fontSize: 12 }}>High Demand</span></td>
                        </tr>
                      );
                    }) : (
                      <tr>
                        <td colSpan="4" style={{ padding: '40px', textAlign: 'center', color: '#666' }}>No sales data yet.</td>
                      </tr>
                    );
                  })()}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div style={{ textAlign: 'center', padding: '100px 0', color: '#666' }}>

          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div style={S.modalOverlay} onClick={() => { setShowModal(false); setEditingProduct(null); }}>
          <div style={S.modal} onClick={e => e.stopPropagation()}>
            <h2 style={{ marginBottom: 24, fontSize: 24, fontWeight: 900 }}>{editingProduct ? 'Edit Product' : 'New Product'}</h2>
            <form onSubmit={handleSave}>
              <input style={S.input} value={formData.name} placeholder="Product Name" required onChange={e => setFormData({ ...formData, name: e.target.value })} />
              <div style={{ display: 'flex', gap: 16 }}>
                <input style={S.input} value={formData.price} placeholder="Price (₹)" type="number" required onChange={e => setFormData({ ...formData, price: e.target.value })} />
                <input style={S.input} value={formData.weight} placeholder="Weight (e.g. 500g)" required onChange={e => setFormData({ ...formData, weight: e.target.value })} />
              </div>
              <div style={{ display: 'flex', gap: 16 }}>
                <input style={S.input} value={formData.unitCount} placeholder="Pack Size (e.g. Pack of 1)" onChange={e => setFormData({ ...formData, unitCount: e.target.value })} />
                <input style={S.input} value={formData.stock} placeholder="Initial Stock" type="number" required onChange={e => setFormData({ ...formData, stock: e.target.value })} />
              </div>
              <div style={{ display: 'flex', gap: 16 }}>
                <select style={S.input} value={formData.categoryId} onChange={e => setFormData({ ...formData, categoryId: e.target.value })}>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <input style={S.input} value={formData.discount} placeholder="Discount (%)" type="number" onChange={e => setFormData({ ...formData, discount: e.target.value })} />
              </div>
              <input style={S.input} value={formData.image} placeholder="Image URL" required onChange={e => setFormData({ ...formData, image: e.target.value })} />
              <textarea
                style={{ ...S.input, height: 80, resize: 'none' }}
                value={formData.description}
                placeholder="About Product (Description)"
                required
                onChange={e => setFormData({ ...formData, description: e.target.value })}
              />
              <button style={{ ...S.addBtn, width: '100%', padding: 16, marginTop: 8 }}>{editingProduct ? 'Update Product' : 'Save Product'}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
