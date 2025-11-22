import React, { useState, useEffect } from 'react';
import { logService } from '../services/logService';
import './Logs.css';

const Logs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0
  });

  useEffect(() => {
    loadLogs();
  }, [pagination.page]);

  const loadLogs = async () => {
    try {
      setLoading(true);
      const response = await logService.getAll(pagination.page);
      setLogs(response.logs);
      setPagination(prev => ({
        ...prev,
        totalPages: response.totalPages,
        total: response.total
      }));
    } catch (error) {
      console.error('Error loading logs:', error);
      alert('Error loading logs');
    } finally {
      setLoading(false);
    }
  };

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };

  const getActionColor = (action) => {
    if (action.includes('created')) return '#27ae60';
    if (action.includes('updated')) return '#3498db';
    if (action.includes('deleted')) return '#e74c3c';
    if (action.includes('login')) return '#9b59b6';
    if (action.includes('logout')) return '#95a5a6';
    return '#2c3e50';
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      setPagination(prev => ({ ...prev, page: newPage }));
    }
  };

  if (loading) {
    return <div className="loading">Loading logs...</div>;
  }

  return (
    <div className="logs-container">
      <div className="logs-header">
        <h1>Activity Log</h1>
        <p>Total activities: {pagination.total}</p>
      </div>

      <div className="logs-list">
        {logs.length === 0 ? (
          <div className="no-logs">No activity logs found</div>
        ) : (
          logs.map(log => (
            <div key={log.id} className="log-item">
              <div className="log-timestamp">
                {formatTimestamp(log.timestamp)}
              </div>
              <div 
                className="log-action"
                style={{ color: getActionColor(log.action) }}
              >
                {log.action}
              </div>
              <div className="log-details">
                {log.details && (
                  <details>
                    <summary>Details</summary>
                    <pre>{JSON.stringify(JSON.parse(log.details), null, 2)}</pre>
                  </details>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {pagination.totalPages > 1 && (
        <div className="pagination">
          <button 
            onClick={() => handlePageChange(pagination.page - 1)}
            disabled={pagination.page === 1}
          >
            Previous
          </button>
          
          <span className="page-info">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          
          <button 
            onClick={() => handlePageChange(pagination.page + 1)}
            disabled={pagination.page === pagination.totalPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default Logs;