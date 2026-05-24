const axios = require('axios');
const MetaAdsConnection = require('../models/MetaAdsConnection');

const GRAPH = 'https://graph.facebook.com/v19.0';
const APP_ID = process.env.META_APP_ID;
const APP_SECRET = process.env.META_APP_SECRET;
const REDIRECT_URI = process.env.META_REDIRECT_URI || 'http://localhost:5001/api/meta-ads/callback';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

exports.getAuthUrl = (req, res) => {
  if (!APP_ID) return res.status(500).json({ success: false, message: 'META_APP_ID not configured' });
  const scope = 'ads_read,ads_management,business_management';
  const url = `https://www.facebook.com/v19.0/dialog/oauth?client_id=${APP_ID}&redirect_uri=${encodeURIComponent(REDIRECT_URI)}&scope=${scope}&response_type=code`;
  res.json({ success: true, url });
};

exports.callback = async (req, res) => {
  const { code, error } = req.query;
  if (error || !code)
    return res.redirect(`${FRONTEND_URL}/meta-ads?error=${encodeURIComponent(error || 'missing_code')}`);

  try {
    // Exchange code for short-lived token
    const { data: tokenData } = await axios.get(`${GRAPH}/oauth/access_token`, {
      params: { client_id: APP_ID, client_secret: APP_SECRET, redirect_uri: REDIRECT_URI, code },
    });

    // Extend to long-lived token
    const { data: longTokenData } = await axios.get(`${GRAPH}/oauth/access_token`, {
      params: { grant_type: 'fb_exchange_token', client_id: APP_ID, client_secret: APP_SECRET, fb_exchange_token: tokenData.access_token },
    });
    const { access_token, expires_in } = longTokenData;

    // Fetch user identity
    const { data: me } = await axios.get(`${GRAPH}/me`, {
      params: { access_token, fields: 'id,name' },
    });

    // Fetch ad accounts
    const { data: accountsData } = await axios.get(`${GRAPH}/me/adaccounts`, {
      params: { access_token, fields: 'id,name,currency,timezone_name', limit: 10 },
    });
    const primary = accountsData.data?.[0];

    await MetaAdsConnection.findOneAndUpdate(
      {},
      {
        accessToken: access_token,
        userId: me.id,
        userName: me.name,
        adAccountId: primary?.id,
        adAccountName: primary?.name,
        currency: primary?.currency,
        timezone: primary?.timezone_name,
        tokenExpiresAt: expires_in ? new Date(Date.now() + expires_in * 1000) : null,
        isActive: true,
      },
      { upsert: true, new: true }
    );

    res.redirect(`${FRONTEND_URL}/meta-ads?connected=true`);
  } catch (err) {
    const msg = err.response?.data?.error?.message || 'OAuth failed';
    console.error('Meta Ads OAuth error:', msg);
    res.redirect(`${FRONTEND_URL}/meta-ads?error=${encodeURIComponent(msg)}`);
  }
};

exports.getStatus = async (req, res) => {
  const conn = await MetaAdsConnection.findOne({ isActive: true }).select('-accessToken');
  res.json({ success: true, connected: !!conn, connection: conn || null });
};

exports.getAdAccounts = async (req, res) => {
  const conn = await MetaAdsConnection.findOne({ isActive: true });
  if (!conn) return res.status(400).json({ success: false, message: 'Not connected to Meta Ads' });

  const { data } = await axios.get(`${GRAPH}/me/adaccounts`, {
    params: { access_token: conn.accessToken, fields: 'id,name,currency,timezone_name,account_status,amount_spent', limit: 25 },
  });
  res.json({ success: true, accounts: data.data || [] });
};

exports.getCampaigns = async (req, res) => {
  const conn = await MetaAdsConnection.findOne({ isActive: true });
  if (!conn) return res.status(400).json({ success: false, message: 'Not connected to Meta Ads' });

  const accountId = req.query.accountId || conn.adAccountId;
  const { data } = await axios.get(`${GRAPH}/${accountId}/campaigns`, {
    params: {
      access_token: conn.accessToken,
      fields: 'id,name,status,objective,daily_budget,lifetime_budget,start_time,stop_time',
      limit: 25,
    },
  });
  res.json({ success: true, campaigns: data.data || [] });
};

exports.getInsights = async (req, res) => {
  const conn = await MetaAdsConnection.findOne({ isActive: true });
  if (!conn) return res.status(400).json({ success: false, message: 'Not connected to Meta Ads' });

  const { accountId, datePreset = 'last_30d' } = req.query;
  const actAccountId = accountId || conn.adAccountId;

  const { data } = await axios.get(`${GRAPH}/${actAccountId}/insights`, {
    params: {
      access_token: conn.accessToken,
      fields: 'spend,impressions,clicks,ctr,cpm,reach',
      date_preset: datePreset,
      level: 'account',
    },
  });
  res.json({ success: true, insights: data.data?.[0] || null });
};

exports.disconnect = async (req, res) => {
  await MetaAdsConnection.updateMany({}, { isActive: false });
  res.json({ success: true, message: 'Disconnected from Meta Ads' });
};
