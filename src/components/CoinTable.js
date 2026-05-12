import React from 'react';
import './CoinTable.css';

const fmt = (n) => new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD',
  minimumFractionDigits: n < 1 ? 4 : n < 100 ? 2 : 0,
  maximumFractionDigits: n < 1 ? 4 : n < 100 ? 2 : 0,
}).format(n);

const fmtB = (n) => {
  if (n >= 1e12) return '$' + (n / 1e12).toFixed(2) + 'T';
  if (n >= 1e9) return '$' + (n / 1e9).toFixed(1) + 'B';
  return '$' + (n / 1e6).toFixed(0) + 'M';
};

const Change = ({ val }) => {
  if (val == null) return <span style={{ color: '#4a5a73' }}>—</span>;
  const up = val >= 0;
  return (
    <span className={`change-badge ${up ? 'up' : 'down'}`}>
      {up ? '▲' : '▼'} {Math.abs(val).toFixed(2)}%
    </span>
  );
};

export default function CoinTable({ coins, onSelect, selectedId }) {
  return (
    <div className="coin-table-wrap">
      <table className="coin-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Asset</th>
            <th>Price</th>
            <th>24h</th>
            <th>7d</th>
            <th>Market Cap</th>
            <th>Volume (24h)</th>
          </tr>
        </thead>
        <tbody>
          {coins.map((coin, i) => (
            <tr
              key={coin.id}
              className={`coin-row ${selectedId === coin.id ? 'selected' : ''}`}
              onClick={() => onSelect(coin.id)}
            >
              <td className="rank">{i + 1}</td>
              <td>
                <div className="coin-name">
                  <img src={coin.image} alt={coin.symbol} width={22} height={22} />
                  <div>
                    <div className="coin-sym">{coin.symbol?.toUpperCase()}</div>
                    <div className="coin-full">{coin.name}</div>
                  </div>
                </div>
              </td>
              <td className="mono">{fmt(coin.current_price)}</td>
              <td><Change val={coin.price_change_percentage_24h} /></td>
              <td><Change val={coin.price_change_percentage_7d_in_currency} /></td>
              <td className="mono muted">{fmtB(coin.market_cap)}</td>
              <td className="mono muted">{fmtB(coin.total_volume)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
