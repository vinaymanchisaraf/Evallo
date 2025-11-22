import React, { useState, useEffect } from 'react';
import { teamService } from '../services/teamService';
import './Management.css';

const Teams = () => {
  const [teams, setTeams] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingTeam, setEditingTeam] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });

  useEffect(() => {
    loadTeams();
  }, []);

  const loadTeams = async () => {
    try {
      const teamsData = await teamService.getAll();
      setTeams(teamsData);
    } catch (error) {
      console.error('Error loading teams:', error);
      alert('Error loading teams');
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editingTeam) {
        await teamService.update(editingTeam.id, formData);
      } else {
        await teamService.create(formData);
      }
      
      resetForm();
      await loadTeams();
    } catch (error) {
      console.error('Error saving team:', error);
      alert(error.response?.data?.error || 'Error saving team');
    }
    
    setLoading(false);
  };

  const resetForm = () => {
    setFormData({ name: '', description: '' });
    setShowForm(false);
    setEditingTeam(null);
  };

  const handleEdit = (team) => {
    setFormData({
      name: team.name,
      description: team.description || ''
    });
    setEditingTeam(team);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this team?')) {
      try {
        await teamService.delete(id);
        await loadTeams();
      } catch (error) {
        console.error('Error deleting team:', error);
        alert('Error deleting team');
      }
    }
  };

  return (
    <div className="management-container">
      <div className="management-header">
        <h1>Teams</h1>
        <button 
          className="btn-primary"
          onClick={() => setShowForm(true)}
        >
          Add Team
        </button>
      </div>

      {showForm && (
        <div className="form-modal">
          <div className="form-content">
            <h2>{editingTeam ? 'Edit Team' : 'Add Team'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Team Name:</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Description:</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows="3"
                />
              </div>
              <div className="form-actions">
                <button type="submit" disabled={loading}>
                  {loading ? 'Saving...' : 'Save'}
                </button>
                <button type="button" onClick={resetForm}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="items-grid">
        {teams.map(team => (
          <div key={team.id} className="item-card">
            <div className="item-header">
              <h3>{team.name}</h3>
              <div className="item-actions">
                <button 
                  className="btn-secondary"
                  onClick={() => handleEdit(team)}
                >
                  Edit
                </button>
                <button 
                  className="btn-danger"
                  onClick={() => handleDelete(team.id)}
                >
                  Delete
                </button>
              </div>
            </div>
            
            {team.description && (
              <div className="item-details">
                <p><strong>Description:</strong> {team.description}</p>
              </div>
            )}

            <div className="team-section">
              <h4>Team Members ({team.Employees?.length || 0})</h4>
              {team.Employees && team.Employees.length > 0 ? (
                <div className="members-list">
                  {team.Employees.map(employee => (
                    <div key={employee.id} className="member-item">
                      <span>{employee.name}</span>
                      <small>{employee.position}</small>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="no-teams">No members in this team</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Teams;