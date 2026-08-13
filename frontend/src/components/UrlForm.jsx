import { useState } from 'react';
import { shortenUrl } from '../services/api';

const UrlForm = ({ onCreated }) => {
  const [originalUrl, setOriginalUrl] = useState('');
  const [customAlias, setCustomAlias] = useState('');
  const [expiresIn, setExpiresIn] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const payload = { originalUrl };
      if (customAlias.trim()) payload.customAlias = customAlias.trim();
      if (expiresIn) payload.expiresIn = expiresIn;

      const { data } = await shortenUrl(payload);
      setSuccess(`Short URL created: ${data.data.shortUrl}`);
      setOriginalUrl('');
      setCustomAlias('');
      setExpiresIn('');
      onCreated();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to shorten URL');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>Create a short link</h3>
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Destination URL</label>
          <input
            type="text"
            className="form-control"
            placeholder="https://example.com/very/long/link"
            value={originalUrl}
            onChange={(e) => setOriginalUrl(e.target.value)}
            required
          />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Custom alias (optional)</label>
            <input
              type="text"
              className="form-control"
              placeholder="my-link"
              value={customAlias}
              onChange={(e) => setCustomAlias(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Expires in (days, optional)</label>
            <input
              type="number"
              min="1"
              className="form-control"
              placeholder="30"
              value={expiresIn}
              onChange={(e) => setExpiresIn(e.target.value)}
            />
          </div>
        </div>
        <button className="btn" type="submit" disabled={loading}>
          {loading ? 'Shortening...' : 'Shorten URL'}
        </button>
      </form>
    </div>
  );
};

export default UrlForm;
