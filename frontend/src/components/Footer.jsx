import { Link } from 'react-router-dom';
import { categories } from '../services/api';

const S = {
  footer: {
    background: '#141414',
    borderTop: '1px solid #2a2a2a',
    padding: '64px 0 40px',
    marginTop: 64,
  },
  container: {
    maxWidth: 1280,
    margin: '0 auto',
    padding: '0 20px',
  },
  grid: {
    display: 'grid',
    gap: 64,
    marginBottom: 48,
  },
  heading: {
    fontSize: 18,
    fontWeight: 800,
    marginBottom: 24,
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  },
  seeAll: {
    fontSize: 14,
    color: '#22c55e',
    fontWeight: 600,
    cursor: 'pointer',
    textDecoration: 'none',
  },
  linksGrid: {
    display: 'grid',
    gap: '12px 24px',
  },
  categoriesGrid: {
    display: 'grid',
    gap: '12px 24px',
  },
  link: {
    fontSize: 14,
    color: '#888',
    textDecoration: 'none',
    transition: 'color 0.2s',
  },
  bottomRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 32,
    borderTop: '1px solid #2a2a2a',
    flexWrap: 'wrap',
    gap: 32,
  },
  copyright: {
    fontSize: 14,
    color: '#888',
    lineHeight: 1.5,
  },
  apps: {
    display: 'flex',
    alignItems: 'center',
    gap: 16,
  },
  appBtn: {
    height: 40,
    cursor: 'pointer',
    transition: 'transform 0.2s',
  },
  socials: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  },
  socialIcon: {
    width: 40,
    height: 40,
    borderRadius: '50%',
    background: '#111',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#fff',
    fontSize: 18,
    textDecoration: 'none',
    border: '1px solid #2a2a2a',
    transition: 'all 0.2s',
  },
  disclaimer: {
    fontSize: 12,
    color: '#555',
    marginTop: 40,
    lineHeight: 1.6,
    textAlign: 'center',
  }
};

const usefulLinks = [
  'About', 'Terms', 'Contact', 'Seller', 'Admin'
];

const categoriesList = [
  { name: 'Vegetables & Fruits', id: 1 },
  { name: 'Cold Drinks & Juices', id: 4 },
  { name: 'Bakery & Biscuits', id: 5 },
  { name: 'Dry Fruits, Masala & Oil', id: 1 },
  { name: 'Dairy & Breakfast', id: 2 },
  { name: 'Instant & Frozen Food', id: 6 },
  { name: 'Sauces & Spreads', id: 3 },
  { name: 'Munchies', id: 3 },
  { name: 'Tea, Coffee & Milk Drinks', id: 4 },
  { name: 'Atta, Rice & Dal', id: 1 },
  { name: 'Chicken, Meat & Fish', id: 7 },
  { name: 'Pharma & Wellness', id: 9 },
  { name: 'Personal Care', id: 8 },
  { name: 'Magazines', id: 5 },
  { name: 'Cleaning Essentials', id: 8 },
  { name: 'Pet Care', id: 10 },
  { name: 'Kitchen & Dining', id: 1 },
  { name: 'Baby Care', id: 11 },
  { name: 'Home Furnishing & Decor', id: 1 },
  { name: 'Beauty & Cosmetics', id: 8 },
  { name: 'Fashion & Accessories', id: 8 },
  { name: 'Electronics & Electricals', id: 4 },
  { name: 'Toys & Games', id: 11 },
  { name: 'Stationery Needs', id: 5 },
  { name: 'Books', id: 5 }
];

export default function Footer() {
  const isMobile = window.innerWidth < 768;

  return (
    <footer style={S.footer}>
      <div style={S.container}>
        <div style={{ ...S.grid, gridTemplateColumns: isMobile ? '1fr' : '1fr 2.5fr' }}>

          {/* Useful Links */}
          <div>
            <h3 style={S.heading}>Useful Links</h3>
            <div style={{ ...S.linksGrid, gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))' }}>
              {usefulLinks.map(link => (
                <Link
                  key={link}
                  to={link === 'Admin' ? '/admin' : '#'}
                  style={S.link}
                  onMouseEnter={(e) => e.currentTarget.style.color = '#fff'}
                  onMouseLeave={(e) => e.currentTarget.style.color = '#888'}
                >
                  {link}
                </Link>
              ))}
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 style={S.heading}>
              Categories
            </h3>
            <div style={{ ...S.categoriesGrid, gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(3, 1fr)' }}>
              {categoriesList.map(cat => (
                <Link key={cat.name} to={`/category/${cat.id}`} style={S.link} onMouseEnter={(e) => e.currentTarget.style.color = '#fff'} onMouseLeave={(e) => e.currentTarget.style.color = '#888'}>
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>

        </div>

        {/* Bottom Row */}
        <div style={S.bottomRow}>
          <div style={S.copyright}>
            © Blink Commerce Private Limited, 2016-2026
          </div>

          <div style={S.apps}>
            <span style={{ fontSize: 14, color: '#888', fontWeight: 600, display: isMobile ? 'none' : 'block' }}>Download App</span>
            <a href="https://apps.apple.com/us/app/blinkit-groceries-more/id960335206" target="_blank" rel="noopener noreferrer">
              <img src="https://upload.wikimedia.org/wikipedia/commons/3/3c/Download_on_the_App_Store_Badge.svg" alt="App Store" style={S.appBtn} onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'} />
            </a>
            <a href="https://play.google.com/store/apps/details?id=com.grofers.customerapp" target="_blank" rel="noopener noreferrer">
              <img src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg" alt="Google Play" style={S.appBtn} onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'} />
            </a>
          </div>

          <div style={S.socials}>
            {[
              { icon: 'f', name: 'Facebook', url: 'https://www.facebook.com/blinkit.india' },
              { icon: '𝕏', name: 'Twitter', url: 'https://twitter.com/letsblinkit' },
              { icon: 'IG', name: 'Instagram', url: 'https://www.instagram.com/letsblinkit' },
              { icon: 'YT', name: 'YouTube', url: 'https://www.youtube.com/@letsblinkit' }
            ].map(social => (
              <a
                key={social.name}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                style={S.socialIcon}
                onMouseEnter={(e) => { e.currentTarget.style.background = '#F8C200'; e.currentTarget.style.borderColor = '#F8C200'; e.currentTarget.style.color = '#000'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = '#111'; e.currentTarget.style.borderColor = '#2a2a2a'; e.currentTarget.style.color = '#fff'; }}
              >
                {social.icon}
              </a>
            ))}
          </div>
        </div>

        <div style={S.disclaimer}>
          "Blinkit" is owned & managed by "Blink Commerce Private Limited" and is not related, linked or interconnected in whatsoever manner or nature, to "GROFFR.COM" which is a real estate services business operated by "Redstone Consultancy Services Private Limited".
        </div>
      </div>
    </footer>
  );
}
