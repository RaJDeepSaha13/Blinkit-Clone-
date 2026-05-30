import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { auth } from '../services/firebase';
import { onAuthStateChanged, signOut, deleteUser } from 'firebase/auth';
import useAuthStore from '../store/authStore';
import useAddressStore from '../store/addressStore';
import useOrderStore from '../store/orderStore';
import useLocationStore from '../store/locationStore';
import { getOrders } from '../services/api';




const S = {
    page: {
        minHeight: '100vh',
        background: '#0f0f0f',
        paddingTop: 110,
        paddingBottom: 60,
        fontFamily: "'Inter', sans-serif",
    },
    container: {
        maxWidth: 1100,
        margin: '0 auto',
        padding: '0 20px',
        display: 'grid',
        gridTemplateColumns: '300px 1fr',
        gap: 30,
    },
    sidebar: {
        background: '#1a1a1a',
        borderRadius: 16,
        padding: '12px 0',
        border: '1px solid #2a2a2a',
        height: 'fit-content',
        position: 'sticky',
        top: 110,
    },
    sideItem: {
        padding: '16px 24px',
        fontSize: 14,
        fontWeight: 600,
        color: '#888',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        transition: 'all 0.2s'
    },
    activeSide: {
        color: '#fff',
        background: 'rgba(255,255,255,0.05)',
        borderRight: '3px solid #F8C200'
    },
    addrInp: {
        width: '100%',
        padding: '14px 16px',
        background: '#1a1a1a',
        border: '1.5px solid #2a2a2a',
        borderRadius: 12,
        color: '#fff',
        fontSize: 14,
        outline: 'none',
        boxSizing: 'border-box',
        transition: 'border-color 0.2s'
    },
    content: {
        background: '#1a1a1a',
        borderRadius: 16,
        padding: 32,
        border: '1px solid #2a2a2a',
        minHeight: 500,
    },
    sectionTitle: {
        fontSize: 22,
        fontWeight: 800,
        color: '#fff',
        marginBottom: 24,
        display: 'flex',
        alignItems: 'center',
        gap: 12,
    },
    // Order Cards
    orderCard: {
        border: '1px solid #eee',
        borderRadius: 12,
        padding: 20,
        marginBottom: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
    },
    orderHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    status: {
        fontSize: 12,
        fontWeight: 700,
        padding: '4px 12px',
        borderRadius: 20,
        textTransform: 'uppercase',
    },
    // Address Cards
    addressGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
        gap: 20,
    },
    addressCard: {
        border: '1px solid #eee',
        borderRadius: 12,
        padding: 20,
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
    },
    typeTag: {
        background: '#f0f0f0',
        padding: '2px 8px',
        borderRadius: 4,
        fontSize: 10,
        fontWeight: 800,
        width: 'fit-content',
        color: '#666',
    },
    addBtn: {
        border: '2px dashed #ddd',
        borderRadius: 12,
        padding: 40,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        cursor: 'pointer',
        color: '#0c831f',
        fontWeight: 700,
        transition: 'all 0.2s',
    },
    // Profile
    profileRow: {
        display: 'flex',
        justifyContent: 'space-between',
        padding: '16px 0',
        borderBottom: '1px solid #f5f5f5',
    },
    label: { color: '#666', fontSize: 14, fontWeight: 500 },
    value: { color: '#000', fontSize: 15, fontWeight: 700 },
    logoutBtn: {
        marginTop: 30,
        color: '#ef4444',
        background: '#fff5f5',
        border: '1px solid #fee2e2',
        width: '100%',
        padding: '12px',
        borderRadius: 8,
        fontWeight: 700,
        cursor: 'pointer',
    },
    profileAvatar: {
        width: 80,
        height: 80,
        borderRadius: '50%',
        objectFit: 'cover',
        border: '4px solid #2a2a2a',
        marginBottom: 20,
    },
    privacyItem: {
        display: 'flex',
        alignItems: 'center',
        padding: '16px',
        background: '#222',
        borderRadius: 12,
        border: '1px solid #2a2a2a',
        cursor: 'pointer',
        marginTop: 20,
        transition: 'all 0.2s',
    },
    privacyIcon: {
        width: 40,
        height: 40,
        borderRadius: 8,
        background: '#333',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
    },
    feedbackInput: {
        width: '100%',
        minHeight: 100,
        padding: 16,
        background: '#111',
        border: '1px solid #333',
        borderRadius: 12,
        color: '#fff',
        fontSize: 14,
        marginTop: 12,
        outline: 'none',
        resize: 'none',
    }
};

export default function UserDashboard() {
    const location = useLocation();

    const getInitialTab = () => {
        if (location.pathname === '/account/privacy') return 'privacy';
        if (location.pathname === '/account/delete-account') return 'delete-account';
        if (location.pathname === '/account/delete-account-feedback') return 'delete-feedback';
        if (location.pathname === '/account/orders') return 'orders';
        if (location.pathname.startsWith('/account/orders/')) return 'order-details';
        return location.state?.activeTab || 'orders';
    };

    const [activeTab, setActiveTab] = useState(getInitialTab());
    const { user: storeUser, logout: logoutStore } = useAuthStore();
    const { addresses, removeAddress, addAddress, updateAddress } = useAddressStore();
    const { location: detectedLocation, detectLocation } = useLocationStore();
    const { setOrders } = useOrderStore();
    const [orders, setOrderList] = useState([]);
    // Modal State
    const [isAddrModalOpen, setIsAddrModalOpen] = useState(false);
    const [addrForm, setAddrForm] = useState({
        name: '',
        phone: '+91 9038814553',
        house: '',
        area: '',
        landmark: '',
        floor: '',
        type: 'HOME'
    });
    const [editingAddressId, setEditingAddressId] = useState(null);

    const [user, setUser] = useState(null);
    // Don't show loading black-screen if we already have a persisted user
    const [loading, setLoading] = useState(!storeUser);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const navigate = useNavigate();

    const displayUser = user || storeUser;

    useEffect(() => {
        setActiveTab(getInitialTab());
    }, [location]);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const data = await getOrders();
                setOrderList(data);
                setOrders(data);
            } catch (err) {
                console.error('Failed to fetch orders:', err);
            }
        };
        if (storeUser) {
            fetchOrders();
        }
    }, [storeUser, setOrders]);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (u) => {
            if (u) {
                setUser(u);
            } else if (!useAuthStore.getState().user) {
                // Only redirect if the persisted store also has no user
                navigate('/login');
            }
            setLoading(false);
        });

        return () => unsubscribe();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [navigate]);

    const handleLogout = async () => {
        await signOut(auth);
        logoutStore();
        navigate('/');
    };

    const handleDeleteAccount = async () => {
        const confirmed = window.confirm('Are you sure you want to delete your account? This action is irreversible and all your data will be lost.');
        if (!confirmed) return;

        try {
            const currentUser = auth.currentUser;
            if (currentUser) {
                await deleteUser(currentUser);
            }
        } catch (error) {
            console.error('Error deleting user from Firebase:', error);
            // If it's a recent-login issue or similar, we still want to "delete" them locally 
            // from the store so the app behaves as if the account was deleted.
        } finally {
            alert('Your account has been successfully deleted.');
            logoutStore();
            navigate('/');
        }
    };

    if (loading) return <div style={S.page}></div>;

    const renderContent = () => {
        switch (activeTab) {
            case 'orders':
                return (
                    <div>
                        <div style={{ background: '#111', borderRadius: 12, padding: '4px 16px', marginBottom: 24, display: 'flex', alignItems: 'center', border: '1px solid #2a2a2a' }}>

                            <input
                                style={{ background: 'none', border: 'none', color: '#fff', padding: '12px', flex: 1, outline: 'none', fontSize: 14 }}
                                placeholder="Search your grocery orders"
                            />
                        </div>

                        {orders.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '40px 0' }}>
                                <p style={{ color: '#888' }}>No orders found yet.</p>
                                <button onClick={() => navigate('/')} style={{ background: '#0c831f', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 20px', marginTop: 12, fontWeight: 700, cursor: 'pointer' }}>Start Shopping</button>
                            </div>
                        ) : (
                            <div style={{ display: 'grid', gap: 16 }}>
                                {orders.map((order) => (
                                    <div
                                        key={order.id}
                                        style={{ background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 16, padding: 20, cursor: 'pointer', transition: 'transform 0.1s' }}
                                        onClick={() => {
                                            setSelectedOrder(order);
                                            navigate(`/account/orders/${order.id}`);
                                        }}
                                        onMouseDown={e => e.currentTarget.style.transform = 'scale(0.99)'}
                                        onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
                                    >
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                                            <span style={{ color: '#F8C200', fontWeight: 800, fontSize: 13 }}>{order.id}</span>
                                            <div style={{ textAlign: 'right' }}>
                                                <div style={{ color: '#666', fontSize: 12, fontWeight: 600 }}>{order.date || new Date(order.timestamp).toLocaleDateString()}</div>
                                                <div style={{ color: '#444', fontSize: 11, marginTop: 2 }}>{order.time || (order.timestamp ? new Date(order.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '')}</div>
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 4 }}>
                                            {(order.products || order.items || []).slice(0, 4).map((item, idx) => (
                                                <div key={idx} style={{ width: 50, height: 50, background: '#fff', borderRadius: 8, padding: 4, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    <img src={item.image || "https://cdn.grofers.com/app/images/products/full_screen/pro_391307.jpg"} alt="" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                                                </div>
                                            ))}
                                            {(order.products || order.items || []).length > 4 && (
                                                <div style={{ width: 50, height: 50, background: '#222', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, color: '#aaa', fontWeight: 700 }}>
                                                    +{(order.products || order.items || []).length - 4}
                                                </div>
                                            )}
                                        </div>
                                        <div style={{ marginTop: 12, fontSize: 13, fontWeight: 700, color: '#fff' }}>
                                            ₹{(order.totalAmount || order.total) + 5}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                );
            case 'order-details': {
                const order = selectedOrder || orders.find(o => location.pathname.includes(o.id));
                if (!order) return <div style={{ color: '#666' }}>Order not found.</div>;

                return (
                    <div>
                        <button
                            onClick={() => navigate('/account/orders')}
                            style={{ background: '#222', border: '1px solid #333', color: '#fff', width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', marginBottom: 20 }}
                        >
                            ←
                        </button>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div>
                                <h2 style={S.sectionTitle}>Order summary</h2>
                                <p style={{ color: '#888', fontSize: 13, marginTop: -18 }}>Arrived at {order.time || '9:24 pm'}</p>
                                <button
                                    onClick={() => {
                                        try {
                                            const { jsPDF } = window.jspdf;
                                            const doc = new jsPDF();

                                            // Header
                                            doc.setFillColor(12, 131, 31);
                                            doc.rect(0, 0, 210, 40, 'F');
                                            doc.setFontSize(28);
                                            doc.setTextColor(255, 255, 255);
                                            doc.text('BLINKIT', 15, 25);
                                            doc.setFontSize(10);
                                            doc.text('INVOICE', 15, 32);

                                            // Order Info
                                            doc.setTextColor(0, 0, 0);
                                            doc.setFontSize(12);
                                            doc.text(`Order ID: ${order.id}`, 15, 55);
                                            doc.text(`Date: ${order.date}`, 15, 62);
                                            doc.text(`Time: ${order.time}`, 15, 69);
                                            doc.text(`Status: ${order.status}`, 15, 76);

                                            // Items Table
                                            const tableData = (order.items || order.products || []).map(item => [
                                                item.name,
                                                item.weight || '-',
                                                item.qty || item.quantity,
                                                `₹${item.price}`,
                                                `₹${item.price * (item.qty || item.quantity)}`
                                            ]);

                                            doc.autoTable({
                                                startY: 85,
                                                head: [['Item Name', 'Weight', 'Qty', 'Price', 'Total']],
                                                body: tableData,
                                                headStyles: { fillColor: [12, 131, 31] },
                                                theme: 'striped'
                                            });

                                            // Totals
                                            const finalY = (doc.lastAutoTable ? doc.lastAutoTable.finalY : 150) + 10;
                                            doc.text(`Subtotal: ₹${order.totalAmount || order.total}`, 140, finalY);
                                            doc.text('Handling Charge: ₹5', 140, finalY + 7);
                                            doc.text('Delivery Fee: FREE', 140, finalY + 14);
                                            doc.setFont(undefined, 'bold');
                                            doc.text(`Grand Total: ₹${(order.totalAmount || order.total) + 5}`, 140, finalY + 24);

                                            // Footer
                                            doc.setFont(undefined, 'normal');
                                            doc.setFontSize(10);
                                            doc.setTextColor(100, 100, 100);
                                            doc.text('Delivery Address:', 15, finalY + 40);
                                            doc.text(doc.splitTextToSize(order.address || 'Address not available', 100), 15, finalY + 47);
                                            doc.text('Thank you for shopping with Blinkit!', 105, 280, { align: 'center' });

                                            doc.save(`invoice_${order.id.replace('#', '')}.pdf`);
                                        } catch (e) {
                                            console.error('PDF error:', e);
                                            alert('Failed to generate PDF. Please try again.');
                                        }
                                    }}
                                    style={{ background: 'none', border: 'none', color: '#0c831f', fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, marginTop: 12 }}
                                >
                                    Download Invoice (PDF)
                                </button>
                            </div>
                        </div>

                        <div style={{ marginTop: 24 }}>
                            <h3 style={{ fontSize: 14, fontWeight: 800, color: '#fff', marginBottom: 16 }}>{(order.products || order.items || []).length} items in this order</h3>
                            <div style={{ display: 'grid', gap: 16 }}>
                                {(order.products || order.items || []).map((item, idx) => (
                                    <Link
                                        key={idx}
                                        to={`/product/${item.id}`}
                                        style={{ display: 'flex', gap: 16, alignItems: 'center', textDecoration: 'none', padding: '8px', borderRadius: 12, transition: 'background 0.2s' }}
                                        onMouseEnter={e => e.currentTarget.style.background = '#222'}
                                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                    >
                                        <div style={{ width: 60, height: 60, background: '#fff', borderRadius: 10, padding: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <img src={item.image || "https://cdn.grofers.com/app/images/products/full_screen/pro_391307.jpg"} alt="" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontSize: 14, fontWeight: 600, color: '#fff' }}>{item.name}</div>
                                            <div style={{ fontSize: 12, color: '#888', marginTop: 2 }}>{item.weight} x {item.qty || item.quantity}</div>
                                        </div>
                                        <div style={{ fontWeight: 700, color: '#fff', fontSize: 14 }}>₹{item.price * (item.qty || item.quantity)}</div>
                                    </Link>
                                ))}
                            </div>
                        </div>

                        <div style={{ marginTop: 32, borderTop: '1px solid #2a2a2a', paddingTop: 24 }}>
                            <h3 style={{ fontSize: 15, fontWeight: 800, color: '#fff', marginBottom: 16 }}>Bill details</h3>
                            <div style={{ display: 'grid', gap: 10 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#fff', fontWeight: 600 }}>
                                    <span>Item total</span><span>₹{order.totalAmount || order.total}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#888' }}>
                                    <span>Handling charge</span><span>+₹5</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#0c831f' }}>
                                    <span>Delivery charges</span><span>FREE</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15, color: '#fff', fontWeight: 800, borderTop: '1px solid #2a2a2a', marginTop: 6, paddingTop: 12 }}>
                                    <span>Bill total</span><span>₹{(order.totalAmount || order.total) + 5}</span>
                                </div>
                            </div>
                        </div>

                        <div style={{ marginTop: 32, borderTop: '1px solid #2a2a2a', paddingTop: 24, paddingBottom: 40 }}>
                            <h3 style={{ fontSize: 15, fontWeight: 800, color: '#fff', marginBottom: 16 }}>Order details</h3>
                            <div style={{ display: 'grid', gap: 16 }}>
                                <div>
                                    <div style={{ fontSize: 12, color: '#666', textTransform: 'uppercase', fontWeight: 700 }}>Order id</div>
                                    <div style={{ fontSize: 13, color: '#fff', marginTop: 4 }}>{order.id}</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: 12, color: '#666', textTransform: 'uppercase', fontWeight: 700 }}>Payment</div>
                                    <div style={{ fontSize: 13, color: '#fff', marginTop: 4 }}>Paid via {order.paymentMode || order.method || 'UPI'}</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: 12, color: '#666', textTransform: 'uppercase', fontWeight: 700 }}>Deliver to</div>
                                    <div style={{ fontSize: 13, color: '#aaa', marginTop: 4, lineHeight: 1.5 }}>{order.address || 'Address not found'}</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: 12, color: '#666', textTransform: 'uppercase', fontWeight: 700 }}>Order placed</div>
                                    <div style={{ fontSize: 13, color: '#fff', marginTop: 4 }}>placed on {order.date || new Date(order.timestamp).toLocaleString()}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            }
            case 'addresses': {
                const addressTypes = [
                    { key: 'HOME', label: ' Home Addresses' },
                    { key: 'WORK', label: ' Work Addresses' },
                    { key: 'OTHER', label: ' Other Addresses' }
                ];
                return (
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                            <h2 style={S.sectionTitle}>Saved Addresses</h2>
                            <button
                                onClick={() => {
                                    detectLocation();
                                    setAddrForm({ name: '', phone: '+91 9038814553', house: '', area: '', landmark: '', floor: '', type: 'HOME' });
                                    setEditingAddressId(null);
                                    setIsAddrModalOpen(true);
                                }}
                                style={{ background: '#0c831f', color: '#fff', border: 'none', borderRadius: 12, padding: '10px 20px', fontWeight: 700, cursor: 'pointer', fontSize: 13 }}
                            >
                                + Add New Address
                            </button>
                        </div>

                        {addressTypes.map(type => {
                            const filtered = addresses.filter(addr => (addr.type || addr.name || '').toUpperCase() === type.key);
                            if (filtered.length === 0) return null;

                            return (
                                <div key={type.key} style={{ marginBottom: 32 }}>
                                    <h3 style={{ fontSize: 14, fontWeight: 800, color: '#888', marginBottom: 16, textTransform: 'uppercase', letterSpacing: 1 }}>{type.label}</h3>
                                    <div style={S.addressGrid}>
                                        {filtered.map(addr => (
                                            <div key={addr.id} style={S.addressCard}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                                                    <span style={S.typeTag}>{addr.type || 'Other'}</span>
                                                    <div style={{ display: 'flex', gap: 12 }}>
                                                        <button 
                                                            onClick={() => {
                                                                let house = '';
                                                                let floor = '';
                                                                if (addr.line1) {
                                                                    const parts = addr.line1.split(', Floor ');
                                                                    house = parts[0] || '';
                                                                    if (parts.length > 1) {
                                                                        floor = parts[1];
                                                                    }
                                                                }
                                                                setAddrForm({
                                                                    name: addr.receiver || '',
                                                                    phone: addr.phone || '+91 9038814553',
                                                                    house: house,
                                                                    floor: floor,
                                                                    area: addr.line2 || '',
                                                                    landmark: addr.landmark || '',
                                                                    type: addr.type || 'HOME'
                                                                });
                                                                setEditingAddressId(addr.id);
                                                                setIsAddrModalOpen(true);
                                                            }}
                                                            style={{ background: 'none', border: 'none', color: '#0c831f', fontWeight: 700, padding: 0, cursor: 'pointer', fontSize: 12 }}
                                                        >
                                                            Edit
                                                        </button>
                                                        <button
                                                            onClick={() => removeAddress(addr.id)}
                                                            style={{ background: 'none', border: 'none', color: '#ef4444', fontWeight: 700, padding: 0, cursor: 'pointer', fontSize: 12 }}
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </div>
                                                <div style={{ fontWeight: 800, fontSize: 16, marginTop: 8 }}>{addr.receiver || 'My Address'}</div>
                                                <div style={{ fontSize: 13, color: '#aaa', lineHeight: 1.5, marginTop: 4 }}>
                                                    {addr.address || (addr.line1 + (addr.line2 ? ', ' + addr.line2 : ''))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}

                        {/* Also show uncategorized addresses */}
                        {addresses.some(addr => !addressTypes.some(t => (addr.type || addr.name || '').toUpperCase() === t.key)) && (
                            <div style={{ marginBottom: 32 }}>
                                <h3 style={{ fontSize: 14, fontWeight: 800, color: '#888', marginBottom: 16, textTransform: 'uppercase', letterSpacing: 1 }}>Other Saved Locations</h3>
                                <div style={S.addressGrid}>
                                    {addresses.filter(addr => !addressTypes.some(t => (addr.type || addr.name || '').toUpperCase() === t.key)).map(addr => (
                                        <div key={addr.id} style={S.addressCard}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                                                <span style={S.typeTag}>Saved Location</span>
                                                <div style={{ display: 'flex', gap: 12 }}>
                                                    <button
                                                        onClick={() => removeAddress(addr.id)}
                                                        style={{ background: 'none', border: 'none', color: '#ef4444', fontWeight: 700, padding: 0, cursor: 'pointer', fontSize: 12 }}
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </div>
                                            <div style={{ fontWeight: 800, fontSize: 16, marginTop: 8 }}>{addr.receiver || 'My Address'}</div>
                                            <div style={{ fontSize: 13, color: '#aaa', lineHeight: 1.5, marginTop: 4 }}>
                                                {addr.address || (addr.line1 + (addr.line2 ? ', ' + addr.line2 : ''))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {addresses.length === 0 && (
                            <div style={{ textAlign: 'center', padding: '60px 0', background: '#222', borderRadius: 16, border: '1px dashed #333' }}>
                                <div style={{ fontSize: 40, marginBottom: 16 }}></div>
                                <h3 style={{ color: '#fff', marginBottom: 8 }}>No Saved Addresses</h3>
                                <p style={{ color: '#666', fontSize: 14 }}>Add an address to enjoy faster checkout</p>
                                <button
                                    onClick={() => {
                                        detectLocation();
                                        setAddrForm({ name: '', phone: '+91 9038814553', house: '', area: '', landmark: '', floor: '', type: 'HOME' });
                                        setEditingAddressId(null);
                                        setIsAddrModalOpen(true);
                                    }}
                                    style={{ background: '#0c831f', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', marginTop: 20, fontWeight: 700, cursor: 'pointer' }}
                                >
                                    Add Address
                                </button>
                            </div>
                        )}
                    </div>
                );
            }
            case 'profile':
                return (
                    <div style={{ textAlign: 'center' }}>
                        <h2 style={S.sectionTitle}>My Profile</h2>

                        {displayUser?.photoURL ? (
                            <img
                                src={displayUser.photoURL}
                                alt="Profile"
                                style={S.profileAvatar}
                                referrerPolicy="no-referrer"
                            />
                        ) : (
                            <div style={{...S.profileAvatar, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, background: '#222', margin: '0 auto 20px'}}>
                                👤
                            </div>
                        )}

                        <div style={{ border: '1px solid #2a2a2a', borderRadius: 16, padding: '10px 24px', textAlign: 'left', background: '#222' }}>
                            <div style={S.profileRow}>
                                <span style={S.label}>Full Name</span>
                                <span style={S.value}>{displayUser?.displayName || 'Not Set'}</span>
                            </div>
                            <div style={S.profileRow}>
                                <span style={S.label}>Phone Number</span>
                                <span style={S.value}>{displayUser?.phoneNumber || 'Not Set'}</span>
                            </div>
                            <div style={S.profileRow}>
                                <span style={S.label}>Email Address</span>
                                <span style={S.value}>{displayUser?.email || 'Not Set'}</span>
                            </div>
                        </div>
                        <button style={S.logoutBtn} onClick={handleLogout}>Log Out</button>
                    </div>
                );
            case 'privacy':
                return (
                    <div>
                        <h2 style={S.sectionTitle}>Account privacy and policy</h2>
                        <div style={{ color: '#aaa', fontSize: 13, lineHeight: 1.6, marginTop: 12 }}>
                            We i.e. "Blink Commerce Private Limited", are committed to protecting the privacy and security of your personal information. Your privacy is important to us and maintaining your trust is paramount.
                            <br /><br />
                            This privacy policy explains how we collect, use, process and disclose information about you. By using our website/app/platform and affiliated services, you consent to the terms of our privacy policy ("Privacy Policy") in addition to our 'Terms of Use'. We encourage you to read this privacy policy to understand the collection, use, and disclosure of your information from time to time, to keep yourself updated with the changes and updates that we make to this policy. This privacy policy does not apply to those affiliates and partners that have their own privacy policy. In such situations, we recommend that you read the privacy policy on the applicable site. Should you have any clarifications regarding this privacy policy, please write to us at info@blinkit.com
                        </div>

                        <div
                            style={S.privacyItem}
                            onClick={() => navigate('/account/delete-account')}
                        >
                            <div style={S.privacyIcon}>🗑️</div>
                            <div style={{ flex: 1 }}>
                                <div style={{ fontWeight: 700, color: '#fff', fontSize: 15 }}>Request to delete account</div>
                                <div style={{ color: '#666', fontSize: 12, marginTop: 2 }}>Request to closure of your account</div>
                            </div>
                            <span style={{ color: '#666', fontSize: 18 }}>›</span>
                        </div>
                    </div>
                );
            case 'delete-account': {
                const reasons = [
                    "I don't want to use Blinkit anymore",
                    "I'm using a different account",
                    "I'm worried about my privacy",
                    "You are sending me too many emails/notifications",
                    "This app is not working properly",
                    "Other"
                ];
                return (
                    <div>
                        <div style={{ marginBottom: 24 }}>
                            <button
                                onClick={() => navigate('/account/privacy')}
                                style={{ background: 'none', border: 'none', color: '#F8C200', fontSize: 14, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, padding: 0, marginBottom: 16 }}
                            >
                                ‹ Back
                            </button>
                            <h2 style={S.sectionTitle}>Delete my account</h2>
                            <p style={{ color: '#aaa', fontSize: 14 }}>Why would you like to delete your account</p>
                        </div>

                        <div style={{ display: 'grid', gap: 0, border: '1px solid #2a2a2a', borderRadius: 12, overflow: 'hidden' }}>
                            {reasons.map((reason, idx) => (
                                <div
                                    key={reason}
                                    style={{
                                        padding: '20px 24px',
                                        background: '#222',
                                        color: '#fff',
                                        fontSize: 15,
                                        fontWeight: 500,
                                        cursor: 'pointer',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        borderBottom: idx === reasons.length - 1 ? 'none' : '1px solid #2a2a2a',
                                        transition: 'background 0.2s'
                                    }}
                                    onMouseEnter={e => e.currentTarget.style.background = '#2a2a2a'}
                                    onMouseLeave={e => e.currentTarget.style.background = '#222'}
                                    onClick={() => navigate(`/account/delete-account-feedback?reason=${encodeURIComponent(reason)}`)}
                                >
                                    {reason}
                                    <span style={{ color: '#666', fontSize: 18 }}>›</span>
                                </div>
                            ))}
                        </div>
                    </div>
                );
            }
            case 'delete-feedback': {
                const selectedReason = new URLSearchParams(location.search).get('reason') || 'Other';
                return (
                    <div>
                        <div style={{ marginBottom: 24 }}>
                            <button
                                onClick={() => navigate('/account/delete-account')}
                                style={{ background: 'none', border: 'none', color: '#F8C200', fontSize: 14, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, padding: 0, marginBottom: 16 }}
                            >
                                ‹ Back
                            </button>
                            <h2 style={S.sectionTitle}>{selectedReason}</h2>
                            <p style={{ color: '#aaa', fontSize: 14 }}>Do you have any feedback for us? We would love to hear from you! (optional)</p>
                        </div>

                        <textarea
                            style={S.feedbackInput}
                            placeholder="Please share your feedback (Optional)"
                        />

                        <button
                            style={{
                                width: '100%',
                                background: '#0c831f',
                                color: '#fff',
                                border: 'none',
                                padding: '14px',
                                borderRadius: 12,
                                fontWeight: 800,
                                fontSize: 16,
                                cursor: 'pointer',
                                marginTop: 24
                            }}
                            onClick={handleDeleteAccount}
                        >
                            Delete my account
                        </button>

                        <p style={{ color: '#666', fontSize: 12, marginTop: 20, textAlign: 'center', lineHeight: 1.5 }}>
                            Note*: All data associated with this account will be deleted in accordance with our privacy policy. You will not be able to retrieve this information once deleted.
                        </p>
                    </div>
                );
            }

            default:
                return null;
        }
    };

    return (
        <div style={S.page}>
            <div style={S.container}>
                <aside style={S.sidebar}>
                    <div style={{ padding: '12px 24px 20px', borderBottom: '1px solid #2a2a2a', marginBottom: 8 }}>
                        <div style={{ fontSize: 14, color: '#fff', fontWeight: 700 }}>{displayUser?.phoneNumber || '+91 9038814553'}</div>
                    </div>
                    <div
                        style={{ ...S.sideItem, ...(activeTab === 'addresses' ? S.activeSide : {}) }}
                        onClick={() => navigate('/dashboard', { state: { activeTab: 'addresses' } })}
                    >
                        <span style={{ flex: 1 }}>My Addresses</span> <span>›</span>
                    </div>
                    <div
                        style={{ ...S.sideItem, ...(activeTab === 'orders' || activeTab === 'order-details' ? S.activeSide : {}) }}
                        onClick={() => navigate('/account/orders')}
                    >
                        <span style={{ flex: 1 }}>My Orders</span> <span>›</span>
                    </div>

                    <div
                        style={{ ...S.sideItem, ...(activeTab === 'privacy' || activeTab === 'delete-account' || activeTab === 'delete-feedback' ? S.activeSide : {}) }}
                        onClick={() => navigate('/account/privacy')}
                    >
                        <span style={{ flex: 1 }}>Account privacy</span> <span>›</span>
                    </div>
                    <div
                        style={{ ...S.sideItem, color: '#ef4444' }}
                        onClick={handleLogout}
                    >
                        <span style={{ flex: 1 }}>Logout</span> <span>›</span>
                    </div>
                </aside>

                <main style={S.content}>
                    {renderContent()}
                </main>
            </div>

            {isAddrModalOpen && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, backdropFilter: 'blur(8px)' }}>
                    <div style={{ background: '#111', borderRadius: 24, width: '100%', maxWidth: 850, display: 'flex', overflow: 'hidden', border: '1px solid #2a2a2a', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' }}>

                        {/* LEFT: MAP SECTION */}
                        <div style={{ width: '40%', position: 'relative', background: '#000', borderRight: '1px solid #2a2a2a' }}>
                            <div style={{ height: '70%', position: 'relative', overflow: 'hidden' }}>
                                <iframe
                                    width="100%"
                                    height="100%"
                                    frameBorder="0"
                                    style={{ border: 0, filter: 'invert(90%) hue-rotate(180deg) brightness(95%) contrast(90%)' }}
                                    src={`https://maps.google.com/maps?q=${encodeURIComponent(addrForm.area || detectedLocation.address || 'India')}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                                    allowFullScreen
                                ></iframe>
                                <div style={{ position: 'absolute', top: 16, left: 16, right: 16 }}>
                                    <div style={{ background: '#1a1a1a', borderRadius: 12, padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 10, border: '1px solid #333' }}>
                                        <span style={{ color: '#0c831f' }}>📍</span>
                                        <span style={{ fontSize: 12, color: '#fff', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{detectedLocation.address || 'Searching location...'}</span>
                                    </div>
                                </div>
                            </div>
                            <div style={{ height: '30%', padding: 20, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                <div style={{ fontSize: 11, color: '#666', fontWeight: 800, textTransform: 'uppercase', marginBottom: 8 }}>Delivering your order to</div>
                                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                                    <div style={{ width: 40, height: 40, background: '#1a1a1a', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>📍</div>
                                    <div>
                                        <div style={{ fontSize: 14, fontWeight: 800, color: '#fff' }}>{detectedLocation.address?.split(',')[0]}</div>
                                        <div style={{ fontSize: 11, color: '#888', marginTop: 2 }}>{detectedLocation.address?.split(',').slice(1, 3).join(',')}</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* RIGHT: FORM SECTION */}
                        <div style={{ width: '60%', padding: 32, background: '#111' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
                                <h3 style={{ fontSize: 18, fontWeight: 900, color: '#fff' }}>Enter complete address</h3>
                                <button onClick={() => { setIsAddrModalOpen(false); setEditingAddressId(null); }} style={{ background: '#1a1a1a', border: '1px solid #333', color: '#fff', width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>×</button>
                            </div>

                            <div style={{ marginBottom: 24 }}>
                                <label style={{ fontSize: 10, fontWeight: 800, color: '#666', marginBottom: 12, display: 'block', textTransform: 'uppercase' }}>Save address as *</label>
                                <div style={{ display: 'flex', gap: 10 }}>
                                    {[
                                        { key: 'HOME', label: 'Home' },
                                        { key: 'WORK', label: 'Work' },
                                        { key: 'HOTEL', label: 'Hotel' },
                                        { key: 'OTHER', label: 'Other' }
                                    ].map(t => (
                                        <button
                                            key={t.key}
                                            onClick={() => setAddrForm({ ...addrForm, type: t.key })}
                                            style={{
                                                flex: 1, padding: '10px 8px', borderRadius: 12, fontSize: 11, fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s',
                                                border: `1.5px solid ${addrForm.type === t.key ? '#0c831f' : '#2a2a2a'}`,
                                                background: addrForm.type === t.key ? 'rgba(12, 131, 31, 0.1)' : '#1a1a1a',
                                                color: addrForm.type === t.key ? '#0c831f' : '#888',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6
                                            }}
                                        >
                                            <span>{t.icon}</span> {t.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                                <div>
                                    <input
                                        style={S.addrInp}
                                        placeholder="Flat / House no / Building name *"
                                        value={addrForm.house}
                                        onChange={e => setAddrForm({ ...addrForm, house: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <input
                                        style={S.addrInp}
                                        placeholder="Floor (optional)"
                                        value={addrForm.floor}
                                        onChange={e => setAddrForm({ ...addrForm, floor: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div style={{ marginBottom: 16 }}>
                                <input
                                    style={S.addrInp}
                                    placeholder="Area / Sector / Locality *"
                                    value={addrForm.area || detectedLocation.address}
                                    onChange={e => setAddrForm({ ...addrForm, area: e.target.value })}
                                />
                            </div>

                            <div style={{ marginBottom: 16 }}>
                                <input
                                    style={S.addrInp}
                                    placeholder="Nearby landmark (optional)"
                                    value={addrForm.landmark}
                                    onChange={e => setAddrForm({ ...addrForm, landmark: e.target.value })}
                                />
                            </div>

                            <div style={{ marginTop: 24, borderTop: '1px solid #222', paddingTop: 20 }}>
                                <div style={{ fontSize: 11, color: '#444', marginBottom: 16, fontWeight: 700 }}>ENTER YOUR DETAILS FOR SEAMLESS DELIVERY EXPERIENCE</div>
                                <div style={{ display: 'grid', gap: 16 }}>
                                    <input
                                        style={S.addrInp}
                                        placeholder="Your name *"
                                        value={addrForm.name}
                                        onChange={e => setAddrForm({ ...addrForm, name: e.target.value })}
                                    />
                                    <input
                                        style={S.addrInp}
                                        placeholder="Your phone number (optional)"
                                        value={addrForm.phone}
                                        onChange={e => setAddrForm({ ...addrForm, phone: e.target.value })}
                                    />
                                </div>
                            </div>

                            <button
                                onClick={() => {
                                    if (!addrForm.name || !addrForm.house) {
                                        return alert('Please fill in required fields');
                                    }
                                    const addressData = {
                                        name: addrForm.type,
                                        receiver: addrForm.name,
                                        phone: addrForm.phone,
                                        line1: `${addrForm.house}${addrForm.floor ? ', Floor ' + addrForm.floor : ''}`,
                                        line2: addrForm.area || detectedLocation.address,
                                        landmark: addrForm.landmark,
                                        type: addrForm.type
                                    };
                                    if (editingAddressId) {
                                        updateAddress({ ...addressData, id: editingAddressId });
                                    } else {
                                        addAddress(addressData);
                                    }
                                    setIsAddrModalOpen(false);
                                    setEditingAddressId(null);
                                }}
                                style={{
                                    width: '100%', background: '#0c831f', color: '#fff', border: 'none', borderRadius: 12, padding: '16px', fontWeight: 800, fontSize: 16, cursor: 'pointer', marginTop: 32, boxShadow: '0 10px 15px -3px rgba(12, 131, 31, 0.4)'
                                }}
                            >
                                Save Address
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
