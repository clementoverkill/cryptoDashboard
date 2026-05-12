import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const BASE = 'https://api.coingecko.com/api/v3';

const COINS = ['bitcoin','ethereum','solana','binancecoin','ripple','cardano','avalanche-2','dogecoin'];

const FALLBACK_COINS = [
  { id:'bitcoin', symbol:'BTC', name:'Bitcoin', current_price:67420, price_change_percentage_24h:2.4, price_change_percentage_7d_in_currency:8.1, market_cap:1320000000000, total_volume:28000000000, image:'https://assets.coingecko.com/coins/images/1/small/bitcoin.png' },
  { id:'ethereum', symbol:'ETH', name:'Ethereum', current_price:3540, price_change_percentage_24h:-0.8, price_change_percentage_7d_in_currency:4.2, market_cap:425000000000, total_volume:14000000000, image:'https://assets.coingecko.com/coins/images/279/small/ethereum.png' },
  { id:'solana', symbol:'SOL', name:'Solana', current_price:178, price_change_percentage_24h:5.1, price_change_percentage_7d_in_currency:14.3, market_cap:82000000000, total_volume:4200000000, image:'https://assets.coingecko.com/coins/images/4128/small/solana.png' },
  { id:'binancecoin', symbol:'BNB', name:'BNB', current_price:591, price_change_percentage_24h:-1.2, price_change_percentage_7d_in_currency:-2.1, market_cap:88000000000, total_volume:1800000000, image:'https://assets.coingecko.com/coins/images/825/small/bnb-icon2_2x.png' },
  { id:'ripple', symbol:'XRP', name:'XRP', current_price:0.62, price_change_percentage_24h:0.5, price_change_percentage_7d_in_currency:1.8, market_cap:34000000000, total_volume:1200000000, image:'https://assets.coingecko.com/coins/images/44/small/xrp-symbol-white-128.png' },
  { id:'cardano', symbol:'ADA', name:'Cardano', current_price:0.48, price_change_percentage_24h:-2.1, price_change_percentage_7d_in_currency:-5.2, market_cap:17000000000, total_volume:580000000, image:'https://assets.coingecko.com/coins/images/975/small/cardano.png' },
  { id:'avalanche-2', symbol:'AVAX', name:'Avalanche', current_price:38, price_change_percentage_24h:3.2, price_change_percentage_7d_in_currency:6.8, market_cap:15600000000, total_volume:420000000, image:'https://assets.coingecko.com/coins/images/12559/small/Avalanche_Circle_RedWhite_Trans.png' },
  { id:'dogecoin', symbol:'DOGE', name:'Dogecoin', current_price:0.162, price_change_percentage_24h:1.8, price_change_percentage_7d_in_currency:-3.4, market_cap:23200000000, total_volume:1100000000, image:'https://assets.coingecko.com/coins/images/5/small/dogecoin.png' },
];

function genHistory(base, days, volatility) {
  const now = Date.now();
  const pts = [];
  let val = base * (0.75 + Math.random() * 0.1);
  for (let i = days; i >= 0; i--) {
    val = Math.max(val * 0.5, val + (Math.random() - 0.46) * volatility);
    pts.push([now - i * 86400000, parseFloat(val.toFixed(2))]);
  }
  pts[pts.length - 1][1] = base;
  return pts;
}

export function useCryptoData() {
  const [coins, setCoins] = useState([]);
  const [globalData, setGlobalData] = useState(null);
  const [chartData, setChartData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [usingFallback, setUsingFallback] = useState(false);

  const fetchCoins = useCallback(async () => {
    try {
      const res = await axios.get(`${BASE}/coins/markets`, {
        params: {
          vs_currency: 'usd',
          ids: COINS.join(','),
          order: 'market_cap_desc',
          per_page: 8,
          page: 1,
          sparkline: false,
          price_change_percentage: '24h,7d',
        },
        timeout: 8000,
      });
      setCoins(res.data);
      setUsingFallback(false);
      setError(null);
      return res.data;
    } catch (err) {
      setCoins(FALLBACK_COINS);
      setUsingFallback(true);
      setError('Live data unavailable — showing demo data');
      return FALLBACK_COINS;
    }
  }, []);

  const fetchGlobal = useCallback(async () => {
    try {
      const res = await axios.get(`${BASE}/global`, { timeout: 8000 });
      setGlobalData(res.data.data);
    } catch {
      setGlobalData({
        total_market_cap: { usd: 2420000000000 },
        market_cap_change_percentage_24h_usd: 1.8,
        total_volume: { usd: 82400000000 },
        market_cap_percentage: { btc: 52.1, eth: 17.4 },
        active_cryptocurrencies: 13200,
      });
    }
  }, []);

  const fetchChartData = useCallback(async (coinData) => {
    const results = {};
    const top4 = coinData.slice(0, 4);
    await Promise.all(
      top4.map(async (coin) => {
        try {
          const res = await axios.get(`${BASE}/coins/${coin.id}/market_chart`, {
            params: { vs_currency: 'usd', days: 30 },
            timeout: 8000,
          });
          results[coin.id] = res.data.prices;
        } catch {
          const dayMap = { bitcoin: 67420, ethereum: 3540, solana: 178, binancecoin: 591 };
          const vol = { bitcoin: 3000, ethereum: 200, solana: 20, binancecoin: 30 };
          results[coin.id] = genHistory(dayMap[coin.id] || 100, 30, vol[coin.id] || 10);
        }
      })
    );
    setChartData(results);
  }, []);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      const coinData = await fetchCoins();
      await Promise.all([fetchGlobal(), fetchChartData(coinData)]);
      setLastUpdated(new Date());
      setLoading(false);
    };
    init();
    const interval = setInterval(async () => {
      await fetchCoins();
      await fetchGlobal();
      setLastUpdated(new Date());
    }, 60000);
    return () => clearInterval(interval);
  }, [fetchCoins, fetchGlobal, fetchChartData]);

  return { coins, globalData, chartData, loading, error, lastUpdated, usingFallback };
}
