import React from 'react';
import './KpiCard.css';

export default function KpiCard({ label, value, change, sub, icon }) {
  const isUp = change >= 0;
  const hasChange = change !== null && change !== undefined;

  return (
    <div className="kpi-card">
      <div className="kpi-top">
        <span className="kpi-label">{label}</span>
        {icon && <img src={icon} alt={label} width={18} height={18} style={{ borderRadius: '50%' }} />}
      </div>
      <div className="kpi-value">{value}</div>
      <div className="kpi-bottom">
        {hasChange ? (
          <span className={`kpi-change ${isUp ? 'up' : 'down'}`}>
            {isUp ? '▲' : '▼'} {Math.abs(change).toFixed(2)}%
          </span>
        ) : null}
        <span className="kpi-sub">{sub}</span>
      </div>
    </div>
  );
}
