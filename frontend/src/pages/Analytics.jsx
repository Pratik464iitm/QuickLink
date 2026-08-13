import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getUrlAnalytics } from '../services/api';

const Analytics = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const { data: res } = await getUrlAnalytics(id);
        setData(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load analytics');
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, [id]);

  if (loading) return <div className="loading">Loading analytics...</div>;
  if (error) return <div className="container"><div className="alert alert-error">{error}</div></div>;

  const uniqueIps = new Set(data.clickHistory.map((c) => c.ip)).size;

  return (
    <div className="container">
      <Link to="/dashboard" className="btn btn-secondary" style={{ marginBottom: 20 }}>
        &larr; Back to dashboard
      </Link>
      <h2>Analytics</h2>
      <p style={{ color: 'var(--text-muted)', wordBreak: 'break-all' }}>{data.originalUrl}</p>

      <div className="analytics-grid">
        <div className="stat-card">
          <div className="stat-value">{data.totalClicks}</div>
          <div className="stat-label">Total Clicks</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{uniqueIps}</div>
          <div className="stat-label">Unique Visitors</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{new Date(data.createdAt).toLocaleDateString()}</div>
          <div className="stat-label">Created</div>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Recent Clicks</h3>
        {data.clickHistory.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No clicks recorded yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[...data.clickHistory].reverse().map((click, idx) => (
              <div
                key={idx}
                style={{
                  padding: '10px 14px',
                  background: 'var(--surface-light)',
                  borderRadius: 8,
                  fontSize: '0.85rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 8
                }}
              >
                <span>{new Date(click.timestamp).toLocaleString()}</span>
                <span style={{ color: 'var(--text-muted)' }}>{click.referrer || 'direct'}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Analytics;
