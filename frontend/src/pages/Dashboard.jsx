import { useState, useEffect, useCallback } from 'react';
import { getMyUrls } from '../services/api';
import UrlForm from '../components/UrlForm';
import UrlList from '../components/UrlList';

const Dashboard = () => {
  const [urls, setUrls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const fetchUrls = useCallback(async (targetPage = page) => {
    setLoading(true);
    try {
      const { data } = await getMyUrls(targetPage, 10);
      setUrls(data.data);
      setPages(data.pages || 1);
      setPage(data.page || 1);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    fetchUrls(1);
  }, [fetchUrls]);

  return (
    <div className="container">
      <div className="dashboard-header">
        <h2 style={{ margin: 0 }}>Your Links</h2>
      </div>

      <UrlForm onCreated={() => fetchUrls(1)} />

      {loading ? (
        <div className="loading">Loading your links...</div>
      ) : (
        <>
          <UrlList urls={urls} onChange={() => fetchUrls(page)} />
          {pages > 1 && (
            <div className="pagination">
              <button
                className="btn btn-secondary"
                disabled={page <= 1}
                onClick={() => fetchUrls(page - 1)}
              >
                Previous
              </button>
              <span style={{ alignSelf: 'center', color: 'var(--text-muted)' }}>
                Page {page} of {pages}
              </span>
              <button
                className="btn btn-secondary"
                disabled={page >= pages}
                onClick={() => fetchUrls(page + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Dashboard;
