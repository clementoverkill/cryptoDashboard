import React from 'react';

const COLORS = ['#3b82f6','#00d68f','#f59e0b','#ff4d6a','#a78bfa','#22d3ee'];

export default function AllocationChart({ coins, globalData }) {
  if (!coins.length) return null;

  const total = coins.reduce((s, c) => s + (c.market_cap || 0), 0);
  const slices = coins.map((coin, i) => ({
    name: coin.symbol?.toUpperCase(),
    pct: total > 0 ? ((coin.market_cap / total) * 100) : 0,
    color: COLORS[i % COLORS.length],
    image: coin.image,
  }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
      {slices.map((s, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <img src={s.image} alt={s.name} width={16} height={16} style={{ borderRadius: '50%', flexShrink: 0 }} />
          <span style={{
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: 11,
            color: '#7a8fa8',
            width: 36,
            flexShrink: 0,
          }}>{s.name}</span>
          <div style={{ flex: 1, background: 'rgba(255,255,255,0.05)', borderRadius: 4, height: 5, overflow: 'hidden' }}>
            <div style={{
              width: `${s.pct.toFixed(1)}%`,
              height: '100%',
              background: s.color,
              borderRadius: 4,
              transition: 'width 0.6s ease',
            }} />
          </div>
          <span style={{
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: 11,
            color: '#4a5a73',
            width: 38,
            textAlign: 'right',
            flexShrink: 0,
          }}>{s.pct.toFixed(1)}%</span>
        </div>
      ))}

      {globalData && (
        <div style={{
          marginTop: 12,
          paddingTop: 12,
          borderTop: '1px solid rgba(255,255,255,0.06)',
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontFamily: "'IBM Plex Mono', monospace" }}>
            <span style={{ color: '#4a5a73' }}>BTC Dominance</span>
            <span style={{ color: '#3b82f6' }}>{globalData.market_cap_percentage?.btc?.toFixed(1)}%</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontFamily: "'IBM Plex Mono', monospace" }}>
            <span style={{ color: '#4a5a73' }}>ETH Dominance</span>
            <span style={{ color: '#00d68f' }}>{globalData.market_cap_percentage?.eth?.toFixed(1)}%</span>
          </div>
        </div>
      )}
    </div>
  );
}
