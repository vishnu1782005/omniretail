import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { metaAdsAPI } from '../services/api';
import KpiCard from '../components/shared/KpiCard';
import {
  Zap, RefreshCw, Unplug, ExternalLink,
  TrendingUp, Eye, MousePointer, DollarSign,
  CheckCircle, XCircle, PauseCircle,
} from 'lucide-react';

const STATUS_COLORS = {
  ACTIVE:   'text-green-600 bg-green-50',
  PAUSED:   'text-yellow-600 bg-yellow-50',
  DELETED:  'text-red-500 bg-red-50',
  ARCHIVED: 'text-gray-500 bg-gray-100',
};

const DATE_PRESETS = [
  { label: 'Last 7 days',  value: 'last_7d' },
  { label: 'Last 30 days', value: 'last_30d' },
  { label: 'This month',   value: 'this_month' },
  { label: 'Last month',   value: 'last_month' },
];

function fmt(n, decimals = 2) {
  const num = parseFloat(n);
  return isNaN(num) ? '—' : num.toFixed(decimals);
}

function fmtCurrency(n, currency = 'USD') {
  const num = parseFloat(n);
  if (isNaN(num)) return '—';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 2 }).format(num / 100);
}

function fmtNum(n) {
  const num = parseInt(n);
  return isNaN(num) ? '—' : num.toLocaleString();
}

export default function MetaAds() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [connected, setConnected] = useState(false);
  const [connection, setConnection] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const [insights, setInsights] = useState(null);
  const [datePreset, setDatePreset] = useState('last_30d');
  const [loading, setLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);
  const [connecting, setConnecting] = useState(false);

  const loadStatus = useCallback(async () => {
    try {
      const res = await metaAdsAPI.getStatus();
      setConnected(res.connected);
      setConnection(res.connection);
      return res.connected;
    } catch {
      setConnected(false);
      return false;
    }
  }, []);

  const loadData = useCallback(async () => {
    setDataLoading(true);
    try {
      const [campRes, insRes] = await Promise.all([
        metaAdsAPI.getCampaigns(),
        metaAdsAPI.getInsights(undefined, datePreset),
      ]);
      setCampaigns(campRes.campaigns || []);
      setInsights(insRes.insights || null);
    } catch (err) {
      toast.error(err?.message || 'Failed to load Meta Ads data');
    } finally {
      setDataLoading(false);
    }
  }, [datePreset]);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      const isConnected = await loadStatus();

      // Handle OAuth callback result
      const connectedParam = searchParams.get('connected');
      const errorParam = searchParams.get('error');
      if (connectedParam === 'true') {
        toast.success('Meta Ads account connected!');
        setSearchParams({}, { replace: true });
      } else if (errorParam) {
        toast.error(`Connection failed: ${decodeURIComponent(errorParam)}`);
        setSearchParams({}, { replace: true });
      }

      setLoading(false);
      if (isConnected) loadData();
    };
    init();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (connected) loadData();
  }, [datePreset, connected, loadData]);

  const handleConnect = async () => {
    setConnecting(true);
    try {
      const res = await metaAdsAPI.getAuthUrl();
      window.location.href = res.url;
    } catch (err) {
      toast.error(err?.message || 'Could not get OAuth URL');
      setConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    if (!window.confirm('Disconnect from Meta Ads?')) return;
    try {
      await metaAdsAPI.disconnect();
      setConnected(false);
      setConnection(null);
      setCampaigns([]);
      setInsights(null);
      toast.success('Disconnected from Meta Ads');
    } catch {
      toast.error('Failed to disconnect');
    }
  };

  if (loading) {
    return (
      <div className="page-wrap flex items-center justify-center h-full">
        <RefreshCw size={20} className="animate-spin text-gray-400 mr-2" />
        <span className="text-gray-400 text-sm">Loading…</span>
      </div>
    );
  }

  return (
    <div className="page-wrap overflow-y-auto h-full">
      {/* Header */}
      <div className="page-header flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-7 h-7 rounded bg-blue-600 flex items-center justify-center">
              <span className="text-white font-bold text-xs">f</span>
            </div>
            <h1 className="page-title">Meta Ads</h1>
            {connected && (
              <span className="flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                <CheckCircle size={11} /> Connected
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500">
            {connected
              ? `Connected as ${connection?.userName} · Ad Account: ${connection?.adAccountName || connection?.adAccountId}`
              : 'Connect your Facebook / Meta Ads account to view campaign performance.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {connected && (
            <>
              <select
                value={datePreset}
                onChange={e => setDatePreset(e.target.value)}
                className="text-xs border border-gray-200 rounded px-2 py-1.5 bg-white text-gray-700"
              >
                {DATE_PRESETS.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
              </select>
              <button
                onClick={loadData}
                disabled={dataLoading}
                className="btn-ghost flex items-center gap-1.5 text-xs"
              >
                <RefreshCw size={13} className={dataLoading ? 'animate-spin' : ''} />
                Refresh
              </button>
              <button
                onClick={handleDisconnect}
                className="btn-ghost flex items-center gap-1.5 text-xs text-red-500 hover:text-red-600"
              >
                <Unplug size={13} /> Disconnect
              </button>
            </>
          )}
          {!connected && (
            <button
              onClick={handleConnect}
              disabled={connecting}
              className="btn-primary flex items-center gap-2 text-sm"
            >
              {connecting
                ? <RefreshCw size={14} className="animate-spin" />
                : <Zap size={14} />}
              {connecting ? 'Redirecting…' : 'Connect Meta Ads'}
            </button>
          )}
        </div>
      </div>

      {/* Not connected state */}
      {!connected && (
        <div className="card flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center mb-4">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">
              <span className="text-white font-black text-xl">f</span>
            </div>
          </div>
          <h2 className="text-lg font-semibold text-gray-800 mb-2">Connect your Meta Ads account</h2>
          <p className="text-sm text-gray-500 max-w-md mb-6">
            View campaign performance, ad spend, impressions, and click-through rates directly from your POS admin dashboard.
          </p>
          <div className="text-xs text-gray-400 mb-6 space-y-1">
            <div className="flex items-center gap-1.5 justify-center"><CheckCircle size={12} className="text-green-500" /> Campaign performance metrics</div>
            <div className="flex items-center gap-1.5 justify-center"><CheckCircle size={12} className="text-green-500" /> Spend, impressions &amp; CTR</div>
            <div className="flex items-center gap-1.5 justify-center"><CheckCircle size={12} className="text-green-500" /> Active &amp; paused campaign list</div>
          </div>
          <button
            onClick={handleConnect}
            disabled={connecting}
            className="btn-primary flex items-center gap-2"
          >
            {connecting ? <RefreshCw size={14} className="animate-spin" /> : <Zap size={14} />}
            {connecting ? 'Redirecting to Facebook…' : 'Connect with Facebook'}
          </button>
          <p className="mt-3 text-xs text-gray-400">
            You will be redirected to Facebook to authorise access. Requires a Meta Business account.
          </p>
        </div>
      )}

      {/* Connected dashboard */}
      {connected && (
        <>
          {/* KPI Metrics */}
          <div className="kpi-grid-4 mb-5">
            <KpiCard
              label="Total Spend"
              value={insights ? fmtCurrency(insights.spend, connection?.currency) : (dataLoading ? '…' : '—')}
              accent="red"
            />
            <KpiCard
              label="Impressions"
              value={insights ? fmtNum(insights.impressions) : (dataLoading ? '…' : '—')}
              accent="blue"
            />
            <KpiCard
              label="Clicks"
              value={insights ? fmtNum(insights.clicks) : (dataLoading ? '…' : '—')}
              accent="green"
            />
            <KpiCard
              label="CTR"
              value={insights ? `${fmt(insights.ctr, 2)}%` : (dataLoading ? '…' : '—')}
              note={insights?.cpm ? `CPM ${fmtCurrency(insights.cpm, connection?.currency)}` : undefined}
              accent="amber"
            />
          </div>

          {/* Reach row */}
          {insights?.reach && (
            <div className="kpi-grid-4 mb-5">
              <KpiCard label="Reach" value={fmtNum(insights.reach)} accent="blue" />
            </div>
          )}

          {/* Campaigns */}
          <div className="card mb-5">
            <div className="card-header flex items-center justify-between">
              <span className="card-title">Campaigns</span>
              <span className="text-xs text-gray-400">{campaigns.length} campaigns</span>
            </div>

            {dataLoading ? (
              <div className="p-6 flex items-center gap-2 text-gray-400 text-sm">
                <RefreshCw size={14} className="animate-spin" /> Loading campaigns…
              </div>
            ) : campaigns.length === 0 ? (
              <div className="p-6 text-sm text-gray-400">No campaigns found for this ad account.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50">
                      <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500">Campaign</th>
                      <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500">Status</th>
                      <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500">Objective</th>
                      <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500">Budget</th>
                      <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500">Start</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {campaigns.map(c => (
                      <tr key={c.id} className="hover:bg-gray-50/60 transition-colors">
                        <td className="px-4 py-3 font-medium text-gray-800 max-w-xs truncate">{c.name}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[c.status] || 'text-gray-500 bg-gray-100'}`}>
                            {c.status === 'ACTIVE' && <CheckCircle size={10} />}
                            {c.status === 'PAUSED' && <PauseCircle size={10} />}
                            {c.status === 'DELETED' && <XCircle size={10} />}
                            {c.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-500 text-xs">{c.objective?.replace(/_/g, ' ') || '—'}</td>
                        <td className="px-4 py-3 text-gray-600 text-xs">
                          {c.daily_budget
                            ? `${fmtCurrency(c.daily_budget, connection?.currency)}/day`
                            : c.lifetime_budget
                              ? `${fmtCurrency(c.lifetime_budget, connection?.currency)} lifetime`
                              : '—'}
                        </td>
                        <td className="px-4 py-3 text-gray-400 text-xs">
                          {c.start_time ? new Date(c.start_time).toLocaleDateString() : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Help note */}
          <div className="card bg-blue-50 border-blue-100 p-4 flex items-start gap-3">
            <ExternalLink size={15} className="text-blue-500 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-xs font-medium text-blue-700 mb-0.5">Manage campaigns in Meta Ads Manager</p>
              <p className="text-xs text-blue-500">
                This dashboard shows a read-only view. To create or edit campaigns, visit{' '}
                <span className="font-medium">business.facebook.com/adsmanager</span>.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
