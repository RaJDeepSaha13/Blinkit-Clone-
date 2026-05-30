const S = {
  card: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: '16px 10px',
    borderRadius: 16,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    border: '1.5px solid transparent',
    minWidth: 90,
    flexShrink: 0,
  },
  image: { width: 50, height: 50, objectFit: 'contain' },
  name: {
    fontSize: 12,
    fontWeight: 600,
    textAlign: 'center',
    lineHeight: 1.3,
  },
};

export default function CategoryCard({ category, active, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        ...S.card,
        background: active ? category.color + '22' : category.bg,
        borderColor: active ? category.color : 'transparent',
        transform: active ? 'scale(1.05)' : 'scale(1)',
        boxShadow: active ? `0 4px 16px ${category.color}40` : 'none',
      }}
      onMouseEnter={(e) => {
        if (!active) {
          e.currentTarget.style.borderColor = category.color + '66';
          e.currentTarget.style.transform = 'scale(1.05)';
        }
      }}
      onMouseLeave={(e) => {
        if (!active) {
          e.currentTarget.style.borderColor = 'transparent';
          e.currentTarget.style.transform = 'scale(1)';
        }
      }}
    >
      <img src={category.image} alt={category.name} style={S.image} />
      <span style={{ ...S.name, color: category.color }}>{category.name}</span>
    </div>
  );
}
