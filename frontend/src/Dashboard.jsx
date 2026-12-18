
import { useEffect, useState } from 'react';
import './Dashboard.css';

const API = 'https://assest-tracker-backend.onrender.com/api';

function Dashboard({ onLogout }) {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const isAdmin = user.role === 'ADMIN';

  const [assets, setAssets] = useState([]);
  const [requests, setRequests] = useState([]);
  const [assignments, setAssignments] = useState([]);

  const [assetName, setAssetName] = useState('');
  const [assetType, setAssetType] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('assets');

  // COMMON API FUNCTION
  const apiCall = async (endpoint, options = {}) => {
    const response = await fetch(`${API}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...options.headers
      }
    });

    const text = await response.text();

    let data;

    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      throw new Error(
        `Server returned an invalid response (${response.status}). Check the API route and backend server.`
      );
    }

    if (!response.ok) {
      throw new Error(data.message || 'API request failed');
    }

    return data;
  };

  // LOAD DASHBOARD DATA
  const loadData = async () => {
    setLoading(true);
    setError('');

    try {
      const assetData = await apiCall('/assets');

      setAssets(assetData.assets || []);

      if (isAdmin) {
        const [requestData, assignmentData] = await Promise.all([
          apiCall('/requests'),
          apiCall('/assignments')
        ]);

        setRequests(requestData.requests || []);
        setAssignments(assignmentData.assignments || []);

      } else {
        const assignmentData = await apiCall('/assignments/my');

        setAssignments(assignmentData.assignments || []);
      }

    } catch (err) {
      console.error('Dashboard error:', err);
      setError(err.message);

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // ADMIN: ADD ASSET
  const handleAddAsset = async (e) => {
    e.preventDefault();

    try {
      await apiCall('/assets', {
        method: 'POST',
        body: JSON.stringify({
          name: assetName,
          type: assetType
        })
      });

      setAssetName('');
      setAssetType('');

      alert('Asset created successfully!');

      await loadData();

    } catch (err) {
      alert(err.message);
    }
  };

  // USER: REQUEST ASSET
  const handleRequest = async (assetId) => {
    try {
      await apiCall('/requests', {
        method: 'POST',
        body: JSON.stringify({ assetId })
      });

      alert('Asset request submitted successfully!');

      await loadData();

    } catch (err) {
      alert(err.message);
    }
  };

  // ADMIN: APPROVE REQUEST
  const handleApprove = async (id) => {
    try {
      await apiCall(`/requests/${id}/approve`, {
        method: 'PUT'
      });

      alert('Request approved and asset assigned!');

      await loadData();

    } catch (err) {
      alert(err.message);
    }
  };

  // ADMIN: REJECT REQUEST
  const handleReject = async (id) => {
    try {
      await apiCall(`/requests/${id}/reject`, {
        method: 'PUT'
      });

      alert('Request rejected successfully!');

      await loadData();

    } catch (err) {
      alert(err.message);
    }
  };

  // USER: RETURN ASSET
  const handleReturn = async (id) => {
    if (!window.confirm('Are you sure you want to return this asset?')) {
      return;
    }

    try {
      await apiCall(`/assignments/${id}/return`, {
        method: 'PUT'
      });

      alert('Asset returned successfully!');

      await loadData();

    } catch (err) {
      alert(err.message);
    }
  };

  // ADMIN: UNASSIGN ASSET
  const handleUnassign = async (id) => {
    if (!window.confirm('Are you sure you want to unassign this asset?')) {
      return;
    }

    try {
      await apiCall(`/assignments/${id}/unassign`, {
        method: 'PUT'
      });

      alert('Asset unassigned successfully!');

      await loadData();

    } catch (err) {
      alert(err.message);
    }
  };

  const available = assets.filter(
    asset => asset.status === 'Available'
  ).length;

  const assigned = assets.filter(
    asset => asset.status === 'Assigned'
  ).length;

  const maintenance = assets.filter(
    asset => asset.status === 'Maintenance'
  ).length;

  const buttonStyle = {
    padding: '9px 15px',
    borderRadius: '6px',
    border: 'none',
    cursor: 'pointer',
    margin: '4px',
    fontWeight: '600'
  };

  const tabs = isAdmin
    ? ['assets', 'requests', 'assignments']
    : ['assets', 'assignments'];

  return (
    <div className="dashboard">

      <header className="dashboard-header">
        <div>
          <h1>AssetTrack</h1>
          <p>
            {isAdmin ? 'Admin Dashboard' : 'User Dashboard'}
          </p>
        </div>

        <div className="header-user">
          <span>
            Welcome, {user.name || 'User'} ({user.role})
          </span>

          <button onClick={onLogout}>
            Logout
          </button>
        </div>
      </header>

      <main className="dashboard-content">

        <h2>Dashboard Overview</h2>

        <div className="stats-grid">

          <div className="stat-card total">
            <h3>Total Assets</h3>
            <p>{assets.length}</p>
          </div>

          <div className="stat-card available">
            <h3>Available</h3>
            <p>{available}</p>
          </div>

          <div className="stat-card assigned">
            <h3>Assigned</h3>
            <p>{assigned}</p>
          </div>

          <div className="stat-card maintenance">
            <h3>Maintenance</h3>
            <p>{maintenance}</p>
          </div>

        </div>

        <div style={{ margin: '25px 0' }}>

          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                ...buttonStyle,
                background:
                  activeTab === tab ? '#2563eb' : '#e5e7eb',
                color:
                  activeTab === tab ? 'white' : '#111827'
              }}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}

          <button
            onClick={loadData}
            style={buttonStyle}
          >
            Refresh
          </button>

        </div>

        {loading && <p>Loading dashboard...</p>}

        {error && (
          <p className="error-message">
            {error}
          </p>
        )}

        {!loading && !error && (

          <>

            {/* ASSET MANAGEMENT */}

            {activeTab === 'assets' && (

              <section className="asset-section">

                <h2>
                  {isAdmin ? 'Manage Assets' : 'Available Assets'}
                </h2>

                {isAdmin && (

                  <>
                    <h3>Add New Asset</h3>

                    <form
                      onSubmit={handleAddAsset}
                      className="asset-form"
                    >

                      <input
                        type="text"
                        placeholder="Asset name"
                        value={assetName}
                        onChange={e => setAssetName(e.target.value)}
                        required
                      />

                      <input
                        type="text"
                        placeholder="Asset type"
                        value={assetType}
                        onChange={e => setAssetType(e.target.value)}
                        required
                      />

                      <button type="submit">
                        Add Asset
                      </button>

                    </form>
                  </>

                )}

                <div className="table-wrapper">

                  <table>
                    <thead>
                      <tr>
                        <th>Asset Name</th>
                        <th>Type</th>
                        <th>Status</th>
                        {!isAdmin && <th>Action</th>}
                      </tr>
                    </thead>

                    <tbody>

                      {assets.map(asset => (

                        <tr key={asset._id}>
                          <td>{asset.name}</td>
                          <td>{asset.type}</td>
                          <td>{asset.status}</td>

                          {!isAdmin && (
                            <td>
                              {asset.status === 'Available' ? (

                                <button
                                  style={buttonStyle}
                                  onClick={() => handleRequest(asset._id)}
                                >
                                  Request Asset
                                </button>

                              ) : (
                                'Unavailable'
                              )}
                            </td>
                          )}

                        </tr>

                      ))}

                    </tbody>
                  </table>

                  {assets.length === 0 && (
                    <p>No assets found.</p>
                  )}

                </div>

              </section>

            )}

            {/* REQUEST MANAGEMENT */}

            {activeTab === 'requests' && isAdmin && (

              <section className="asset-section">

                <h2>Manage Asset Requests</h2>

                <div className="table-wrapper">

                  <table>
                    <thead>
                      <tr>
                        <th>User</th>
                        <th>Asset</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>

                      {requests.map(request => (

                        <tr key={request._id}>
                          <td>{request.user?.name || 'Unknown'}</td>
                          <td>{request.asset?.name || 'Unknown'}</td>
                          <td>{request.status}</td>

                          <td>
                            {request.status === 'Pending' && (

                              <>
                                <button
                                  style={{
                                    ...buttonStyle,
                                    background: '#16a34a',
                                    color: 'white'
                                  }}
                                  onClick={() => handleApprove(request._id)}
                                >
                                  Approve
                                </button>

                                <button
                                  style={{
                                    ...buttonStyle,
                                    background: '#dc2626',
                                    color: 'white'
                                  }}
                                  onClick={() => handleReject(request._id)}
                                >
                                  Reject
                                </button>
                              </>

                            )}
                          </td>
                        </tr>

                      ))}

                    </tbody>
                  </table>

                  {requests.length === 0 && (
                    <p>No requests found.</p>
                  )}

                </div>

              </section>

            )}

            {/* ASSIGNMENT MANAGEMENT */}

            {activeTab === 'assignments' && (

              <section className="asset-section">

                <h2>
                  {isAdmin ? 'All Assignments' : 'My Assigned Assets'}
                </h2>

                <div className="table-wrapper">

                  <table>
                    <thead>
                      <tr>
                        {isAdmin && <th>User</th>}
                        <th>Asset</th>
                        <th>Type</th>
                        <th>Status</th>
                        <th>Assigned Date</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>

                      {assignments.map(assignment => (

                        <tr key={assignment._id}>

                          {isAdmin && (
                            <td>
                              {assignment.user?.name || 'Unknown'}
                            </td>
                          )}

                          <td>
                            {assignment.asset?.name || 'Unknown'}
                          </td>

                          <td>
                            {assignment.asset?.type || '-'}
                          </td>

                          <td>{assignment.status}</td>

                          <td>
                            {assignment.assignedAt
                              ? new Date(
                                  assignment.assignedAt
                                ).toLocaleDateString()
                              : '-'}
                          </td>

                          <td>

                            {assignment.status === 'Assigned' && (

                              isAdmin ? (

                                <button
                                  style={{
                                    ...buttonStyle,
                                    background: '#dc2626',
                                    color: 'white'
                                  }}
                                  onClick={() =>
                                    handleUnassign(assignment._id)
                                  }
                                >
                                  Unassign
                                </button>

                              ) : (

                                <button
                                  style={{
                                    ...buttonStyle,
                                    background: '#16a34a',
                                    color: 'white'
                                  }}
                                  onClick={() =>
                                    handleReturn(assignment._id)
                                  }
                                >
                                  Return Asset
                                </button>

                              )

                            )}

                          </td>

                        </tr>

                      ))}

                    </tbody>
                  </table>

                  {assignments.length === 0 && (
                    <p>No assignments found.</p>
                  )}

                </div>

              </section>

            )}

          </>

        )}

      </main>
    </div>
  );
}

export default Dashboard;
