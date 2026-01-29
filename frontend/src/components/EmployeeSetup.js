import React, { useState, useEffect } from 'react';
import { employeeAPI } from '../services/api';

const EmployeeSetup = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    department: '',
    designation: '',
    managerId: '',
  });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const response = await employeeAPI.getAll();
      setEmployees(response.data || []);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to fetch employees');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      setError('Name is required');
      return false;
    }
    if (!formData.email.trim()) {
      setError('Email is required');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError('Invalid email format');
      return false;
    }
    if (!formData.department.trim()) {
      setError('Department is required');
      return false;
    }
    if (!formData.designation.trim()) {
      setError('Designation is required');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!validateForm()) {
      return;
    }

    try {
      const employeeData = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        department: formData.department.trim(),
        designation: formData.designation.trim(),
        managerId: formData.managerId ? parseInt(formData.managerId) : undefined,
      };

      if (editingId) {
        await employeeAPI.update(editingId, employeeData);
        setSuccess('Employee updated successfully!');
      } else {
        await employeeAPI.create(employeeData);
        setSuccess('Employee created successfully!');
      }

      setFormData({
        name: '',
        email: '',
        department: '',
        designation: '',
        managerId: '',
      });
      setEditingId(null);
      fetchEmployees();
    } catch (err) {
      setError(err.message || 'Failed to save employee');
    }
  };

  const handleEdit = (employee) => {
    setFormData({
      name: employee.name,
      email: employee.email,
      department: employee.department,
      designation: employee.designation,
      managerId: employee.managerId || '',
    });
    setEditingId(employee.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancel = () => {
    setFormData({
      name: '',
      email: '',
      department: '',
      designation: '',
      managerId: '',
    });
    setEditingId(null);
    setError('');
    setSuccess('');
  };

  const getManagerName = (managerId) => {
    const manager = employees.find((emp) => emp.id === managerId);
    return manager ? manager.name : 'N/A';
  };

  if (loading && employees.length === 0) {
    return <div className="loading">Loading employees...</div>;
  }

  return (
    <div className="container">
      <div className="page-header">
        <h2>Employee Setup</h2>
        <p className="text-muted">Add and manage employees</p>
      </div>

      <div className="row">
        <div className="col-md-4">
          <div className="card">
            <div className="card-header">
              {editingId ? 'Edit Employee' : 'Add New Employee'}
            </div>
            <div className="card-body">
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Email *</label>
                  <input
                    type="email"
                    className="form-control"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    disabled={!!editingId}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Department *</label>
                  <input
                    type="text"
                    className="form-control"
                    name="department"
                    value={formData.department}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Designation *</label>
                  <input
                    type="text"
                    className="form-control"
                    name="designation"
                    value={formData.designation}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Manager</label>
                  <select
                    className="form-select"
                    name="managerId"
                    value={formData.managerId}
                    onChange={handleInputChange}
                  >
                    <option value="">Select Manager</option>
                    {employees
                      .filter((emp) => emp.id !== editingId)
                      .map((emp) => (
                        <option key={emp.id} value={emp.id}>
                          {emp.name} - {emp.designation}
                        </option>
                      ))}
                  </select>
                </div>

                {error && (
                  <div className="alert alert-danger" role="alert">
                    {error}
                  </div>
                )}

                {success && (
                  <div className="alert alert-success" role="alert">
                    {success}
                  </div>
                )}

                <div className="d-flex">
                  <button type="submit" className="btn btn-primary">
                    {editingId ? 'Update' : 'Add'} Employee
                  </button>
                  {editingId && (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={handleCancel}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>

        <div className="col-md-8">
          <div className="card">
            <div className="card-header">Employees List</div>
            <div className="card-body p-0">
              {loading ? (
                <div className="loading">Loading...</div>
              ) : employees.length === 0 ? (
                <div className="empty-state">No employees found</div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover mb-0">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Department</th>
                        <th>Designation</th>
                        <th>Manager</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {employees.map((employee) => (
                        <tr key={employee.id}>
                          <td>{employee.id}</td>
                          <td>{employee.name}</td>
                          <td>{employee.email}</td>
                          <td>{employee.department}</td>
                          <td>{employee.designation}</td>
                          <td>
                            {employee.managerId
                              ? getManagerName(employee.managerId)
                              : 'N/A'}
                          </td>
                          <td>
                            <button
                              className="btn btn-sm btn-outline-primary"
                              onClick={() => handleEdit(employee)}
                            >
                              Edit
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeSetup;
