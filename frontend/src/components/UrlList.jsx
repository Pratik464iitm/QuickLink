import { useState } from 'react';
import { Link } from 'react-router-dom';
import { deleteUrl, updateUrl } from '../services/api';

const UrlList = ({ urls, onChange }) => {
  const [copiedId, setCopiedId] = useState(null);

  const handleCopy = (shortUrl, id) => {
    navigator.clipboard.writeText(shortUrl);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleToggleActive = async (url) => {
    await updateUrl(url._id, { isActive: !url.isActive });
    onChange();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this short link permanently?')) return;
    await deleteUrl(id);
    onChange();
  };

  if (urls.length === 0) {
    return (
      <div className="empty-state">
        <p>No short links yet. Create your first one above.</p>
      </div>
    );
  }

  return (
    <div className="url-list">
      {urls.map((url) => (
        <div className="url-item" key={url._id}>
          <div className="url-info">
            <div className="short-link">{url.shortUrl}</div>
            <div className="original-link">{url.originalUrl}</div>
            <div className="meta">
              <span>{url.clicks} clicks</span>
              <span className={`badge ${url.isActive ? 'badge-active' : 'badge-inactive'}`}>
                {url.isActive ? 'Active' : 'Inactive'}
              </span>
              {url.expiresAt && <span>Expires {new Date(url.expiresAt).toLocaleDateString()}</span>}
            </div>
          </div>
          <div className="actions">
            <button className="btn btn-secondary" onClick={() => handleCopy(url.shortUrl, url._id)}>
              {copiedId === url._id ? 'Copied!' : 'Copy'}
            </button>
            <Link className="btn btn-secondary" to={`/analytics/${url._id}`}>
              Analytics
            </Link>
            <button className="btn btn-secondary" onClick={() => handleToggleActive(url)}>
              {url.isActive ? 'Disable' : 'Enable'}
            </button>
            <button className="btn btn-danger" onClick={() => handleDelete(url._id)}>
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default UrlList;
