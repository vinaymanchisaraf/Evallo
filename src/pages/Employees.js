import React, { useState, useEffect } from 'react';
import { employeeService } from '../services/employeeService';
import { teamService } from '../services/teamService';
import './Management.css';

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [teams, setTeams] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [assigningEmployee, setAssigningEmployee] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    position: '',
    department: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [employeesData, teamsData] = await Promise.all([
        employeeService.getAll(),
        teamService.getAll()
      ]);
      setEmployees(employeesData);
      setTeams(teamsData);
    } catch (error) {
      console.error('Error loading data:', error);
      alert('Error loading data');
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
      if (editingEmployee) {
        await employeeService.update(editingEmployee.id, formData);
      } else {
        await employeeService.create(formData);
      }
      
      resetForm();
      await loadData();
    } catch (error) {
      console.error('Error saving employee:', error);
      alert(error.response?.data?.error || 'Error saving employee');
    }
    
    setLoading(false);
  };

  const resetForm = () => {
    setFormData({ name: '', email: '', position: '', department: '' });
    setShowForm(false);
    setEditingEmployee(null);
  };

  const handleEdit = (employee) => {
    setFormData({
      name: employee.name,
      email: employee.email,
      position: employee.position,
      department: employee.department || ''
    });
    setEditingEmployee(employee);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      try {
        await employeeService.delete(id);
        await loadData();
      } catch (error) {
        console.error('Error deleting employee:', error);
        alert('Error deleting employee');
      }
    }
  };

  const handleAssignToTeam = async (employeeId, teamId) => {
    try {
      await employeeService.assignToTeam(employeeId, teamId);
      await loadData();
      setAssigningEmployee(null);
    } catch (error) {
      console.error('Error assigning to team:', error);
      alert('Error assigning to team');
    }
  };

  const handleRemoveFromTeam = async (employeeId, teamId) => {
    try {
      await employeeService.removeFromTeam(employeeId, teamId);
      await loadData();
    } catch (error) {
      console.error('Error removing from team:', error);
      alert('Error removing from team');
    }
  };

  return (
    <div className="management-container">
      <div className="management-header">
        <h1>Employees</h1>
        <button 
          className="btn-primary"
          onClick={() => setShowForm(true)}
        >
          Add Employee
        </button>
      </div>

      {showForm && (
        <div className="form-modal">
          <div className="form-content">
            <h2>{editingEmployee ? 'Edit Employee' : 'Add Employee'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Name:</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Email:</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Position:</label>
                <input
                  type="text"
                  name="position"
                  value={formData.position}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Department:</label>
                <input
                  type="text"
                  name="department"
                  value={formData.department}
                  onChange={handleInputChange}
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
        {employees.map(employee => (
          <div key={employee.id} className="item-card">
            <div className="item-header">
              <h3>{employee.name}</h3>
              <div className="item-actions">
                <button 
                  className="btn-secondary"
                  onClick={() => handleEdit(employee)}
                >
                  Edit
                </button>
                <button 
                  className="btn-danger"
                  onClick={() => handleDelete(employee.id)}
                >
                  Delete
                </button>
              </div>
            </div>
            
            <div className="item-details">
              <p><strong>Email:</strong> {employee.email}</p>
              <p><strong>Position:</strong> {employee.position}</p>
              {employee.department && (
                <p><strong>Department:</strong> {employee.department}</p>
              )}
            </div>

            <div className="team-section">
              <div className="section-header">
                <h4>Teams</h4>
                <button 
                  className="btn-secondary btn-small"
                  onClick={() => setAssigningEmployee(employee)}
                >
                  Assign to Team
                </button>
              </div>
              
              {employee.Teams && employee.Teams.length > 0 ? (
                <div className="team-list">
                  {employee.Teams.map(team => (
                    <div key={team.id} className="team-item">
                      <span>{team.name}</span>
                      <button 
                        className="btn-danger btn-small"
                        onClick={() => handleRemoveFromTeam(employee.id, team.id)}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="no-teams">Not assigned to any teams</p>
              )}
            </div>

            {assigningEmployee?.id === employee.id && (
              <div className="assignment-modal">
                <div className="assignment-content">
                  <h4>Assign to Team</h4>
                  <div className="teams-grid">
                    {teams.map(team => (
                      <button
                        key={team.id}
                        className="btn-secondary btn-small"
                        onClick={() => handleAssignToTeam(employee.id, team.id)}
                      >
                        {team.name}
                      </button>
                    ))}
                  </div>
                  <button 
                    className="btn-danger btn-small"
                    onClick={() => setAssigningEmployee(null)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Employees;