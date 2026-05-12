import React, { useState, useMemo } from 'react';
import { useCryptoData } from '../hooks/useCryptoData';
import KpiCard from './KpiCard';
import PriceChart from './PriceChart';
import AllocationChart from './AllocationChart';
import CoinTable from './CoinTable';
import Navbar from './Navbar';
import './Dashboard.css';

const fmt = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: n < 1 ? 4 : n < 100 ? 2 : 0 }).format(n);
const fmtB = (n) => { if (n >= 1e12) return '$' + (n/1e12).toFixed(2) + 'T'; if (n >= 1e9) return '$' + (n/1e9).toFixed(1) + 'B'; return '$' + (n/1e6).toFixed(0) + 'M'; };

export default function Dashboard() {
  const { coins, globalData, chartData, loading, error, lastUpdated, usingFallback } = useCryptoData();
  const [selectedCoin, setSelectedCoin] = useState('bitcoin');
  const [range, setRange] = useState(30);

  const RANGES = [
    { label: '7D', days: 7 },
    { label: '30D', days: 30 },
    { label: '90D', days: 90 },
  ];

  const btc = coins.find(c => c.id === 'bitcoin');
  const eth = coins.find(c => c.id === 'ethereum');

  const filteredChart = useMemo(() => {
    const data = chartData[selectedCoin];
    if (!data) return [];
    const pts = data.slice(-range);
    return pts.map(([ts, price]) => ({
      time: new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      price: parseFloat(price.toFixed(2)),
    }));
  }, [chartData, selectedCoin, range]);

  const selectedCoinData = coins.find(c => c.id === selectedCoin);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner" />
        <p className="loading-text">Fetching market data<span className="dots">...</span></p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <Navbar lastUpdated={lastUpdated} usingFallback={usingFallback} error={error} />

      {error && (
        <div className="error-banner">
          <span className="error-icon">⚠</span> {error}
        </div>
      )}

      <div className="dashboard-body">
        {/* KPI Row */}
        <div className="kpi-grid">
          <KpiCard
            label="Total Market Cap"
            value={globalData ? fmtB(globalData.total_market_cap.usd) : '—'}
            change={globalData?.market_cap_change_percentage_24h_usd}
            sub="24h change"
          />
          <KpiCard
            label="Bitcoin"
            value={btc ? fmt(btc.current_price) : '—'}
            change={btc?.price_change_percentage_24h}
            sub="24h change"
            icon={btc?.image}
          />
          <KpiCard
            label="Ethereum"
            value={eth ? fmt(eth.current_price) : '—'}
            change={eth?.price_change_percentage_24h}
            sub="24h change"
            icon={eth?.image}
          />
          <KpiCard
            label="24h Volume"
            value={globalData ? fmtB(globalData.total_volume.usd) : '—'}
            change={null}
            sub={`${globalData?.active_cryptocurrencies?.toLocaleString() ?? '—'} active coins`}
          />
        </div>

        {/* Charts Row */}
        <div className="charts-row">
          <div className="chart-card main-chart">
            <div className="chart-header">
              <div className="coin-selector">
                {coins.slice(0, 4).map(coin => (
                  <button
                    key={coin.id}
                    className={`coin-tab ${selectedCoin === coin.id ? 'active' : ''}`}
                    onClick={() => setSelectedCoin(coin.id)}
                  >
                    <img src={coin.image} alt={coin.symbol} width={16} height={16} />
                    {coin.symbol.toUpperCase()}
                  </button>
                ))}
              </div>
              <div className="range-selector">
                {RANGES.map(r => (
                  <button
                    key={r.days}
                    className={`range-btn ${range === r.days ? 'active' : ''}`}
                    onClick={() => setRange(r.days)}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
            {selectedCoinData && (
              <div className="chart-price-header">
                <span className="chart-price">{fmt(selectedCoinData.current_price)}</span>
                <span className={`chart-change ${selectedCoinData.price_change_percentage_24h >= 0 ? 'up' : 'down'}`}>
                  {selectedCoinData.price_change_percentage_24h >= 0 ? '▲' : '▼'} {Math.abs(selectedCoinData.price_change_percentage_24h).toFixed(2)}%
                </span>
              </div>
            )}
            <PriceChart data={filteredChart} positive={selectedCoinData?.price_change_percentage_24h >= 0} />
          </div>

          <div className="chart-card alloc-card">
            <div className="chart-header">
              <span className="chart-label">Market Dominance</span>
            </div>
            <AllocationChart coins={coins.slice(0, 6)} globalData={globalData} />
          </div>
        </div>

        {/* Table */}
        <div className="table-card">
          <div className="table-header">
            <span className="chart-label">All Assets</span>
            <span className="table-hint">Click a row to view chart</span>
          </div>
          <CoinTable coins={coins} onSelect={setSelectedCoin} selectedId={selectedCoin} />
        </div>
      </div>
    </div>
  );
}
