import React, { useState, useEffect } from 'react';
import { employeeAPI, selfReviewAPI, managerReviewAPI } from '../services/api';

const ReportsPage = () => {
  const [employees, setEmployees] = useState([]);
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [departments, setDepartments] = useState([]);

  useEffect(() => {
    fetchEmployees();
  }, []);

  useEffect(() => {
    filterEmployees();
  }, [selectedDepartment, employees]);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const response = await employeeAPI.getAll();
      const employeesData = response.data || [];
      setEmployees(employeesData);

      // Extract unique departments
      const uniqueDepartments = [...new Set(employeesData.map(emp => emp.department))];
      setDepartments(uniqueDepartments);

      // Fetch ratings for each employee
      const employeesWithRatings = await Promise.all(
        employeesData.map(async (employee) => {
          try {
            // Get self reviews
            const selfReviewsResponse = await selfReviewAPI.getByEmployee(employee.id);
            const selfReviews = selfReviewsResponse.data || [];

            // Get manager reviews (if manager)
            let managerReviews = [];
            try {
              const managerReviewsResponse = await managerReviewAPI.getByManager(employee.id);
              managerReviews = managerReviewsResponse.data || [];
            } catch (err) {
              // Not a manager or no reviews
            }

            // Calculate average self rating
            const selfRatings = selfReviews
              .map(review => review.overallRating)
              .filter(rating => rating !== null && rating !== undefined);
            const avgSelfRating = selfRatings.length > 0
              ? selfRatings.reduce((sum, rating) => sum + rating, 0) / selfRatings.length
              : null;

            // Calculate average final rating (from manager reviews given)
            const finalRatings = managerReviews
              .map(review => review.finalRating)
              .filter(rating => rating !== null && rating !== undefined);
            const avgFinalRating = finalRatings.length > 0
              ? finalRatings.reduce((sum, rating) => sum + rating, 0) / finalRatings.length
              : null;

            // Calculate average rating received (from manager reviews on their self reviews)
            const receivedRatings = selfReviews
              .map(review => review.managerReview?.finalRating)
              .filter(rating => rating !== null && rating !== undefined);
            const avgReceivedRating = receivedRatings.length > 0
              ? receivedRatings.reduce((sum, rating) => sum + rating, 0) / receivedRatings.length
              : null;

            return {
              ...employee,
              selfReviewCount: selfReviews.length,
              avgSelfRating: avgSelfRating ? parseFloat(avgSelfRating.toFixed(2)) : null,
              avgFinalRating: avgFinalRating ? parseFloat(avgFinalRating.toFixed(2)) : null,
              avgReceivedRating: avgReceivedRating ? parseFloat(avgReceivedRating.toFixed(2)) : null,
            };
          } catch (err) {
            return {
              ...employee,
              selfReviewCount: 0,
              avgSelfRating: null,
              avgFinalRating: null,
              avgReceivedRating: null,
            };
          }
        })
      );

      setEmployees(employeesWithRatings);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to fetch employees');
    } finally {
      setLoading(false);
    }
  };

  const filterEmployees = () => {
    if (!selectedDepartment) {
      setFilteredEmployees(employees);
    } else {
      setFilteredEmployees(employees.filter(emp => emp.department === selectedDepartment));
    }
  };

  const handleDepartmentChange = (e) => {
    setSelectedDepartment(e.target.value);
  };

  const getRatingColor = (rating) => {
    if (rating === null || rating === undefined) return 'text-muted';
    if (rating >= 4) return 'text-success';
    if (rating >= 3) return 'text-warning';
    return 'text-danger';
  };

  const getRatingBadge = (rating) => {
    if (rating === null || rating === undefined) return 'secondary';
    if (rating >= 4) return 'success';
    if (rating >= 3) return 'warning';
    return 'danger';
  };

  return (
    <div className="reports-page">
      <h2 className="mb-4">Performance Reports</h2>

      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          {error}
          <button
            type="button"
            className="btn-close"
            onClick={() => setError('')}
          ></button>
        </div>
      )}

      <div className="card mb-4">
        <div className="card-body">
          <div className="row align-items-end">
            <div className="col-md-4">
              <label htmlFor="departmentFilter" className="form-label">
                Filter by Department
              </label>
              <select
                className="form-select"
                id="departmentFilter"
                value={selectedDepartment}
                onChange={handleDepartmentChange}
              >
                <option value="">All Departments</option>
                {departments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-8">
              <div className="d-flex gap-2 flex-wrap">
                <span className="badge bg-primary">
                  Total Employees: {filteredEmployees.length}
                </span>
                <span className="badge bg-info">
                  Departments: {selectedDepartment ? '1' : departments.length}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h5 className="mb-0">Employee Performance Summary</h5>
        </div>
        <div className="card-body">
          {loading ? (
            <div className="text-center py-4">
              <div className="spinner-border" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : filteredEmployees.length === 0 ? (
            <p className="text-muted text-center py-4">No employees found</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-striped table-hover">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Department</th>
                    <th>Designation</th>
                    <th>Manager</th>
                    <th>Self Reviews</th>
                    <th>Avg Self Rating</th>
                    <th>Avg Received Rating</th>
                    <th>Avg Given Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEmployees.map((employee) => (
                    <tr key={employee.id}>
                      <td>{employee.id}</td>
                      <td>{employee.name}</td>
                      <td>{employee.email}</td>
                      <td>{employee.department}</td>
                      <td>{employee.designation}</td>
                      <td>
                        {employee.manager ? (
                          <span>
                            {employee.manager.name}
                          </span>
                        ) : (
                          <span className="text-muted">No Manager</span>
                        )}
                      </td>
                      <td>
                        <span className="badge bg-secondary">
                          {employee.selfReviewCount || 0}
                        </span>
                      </td>
                      <td>
                        {employee.avgSelfRating !== null ? (
                          <span className={`badge bg-${getRatingBadge(employee.avgSelfRating)}`}>
                            {employee.avgSelfRating}
                          </span>
                        ) : (
                          <span className="text-muted">N/A</span>
                        )}
                      </td>
                      <td>
                        {employee.avgReceivedRating !== null ? (
                          <span className={`badge bg-${getRatingBadge(employee.avgReceivedRating)}`}>
                            {employee.avgReceivedRating}
                          </span>
                        ) : (
                          <span className="text-muted">N/A</span>
                        )}
                      </td>
                      <td>
                        {employee.avgFinalRating !== null ? (
                          <span className={`badge bg-${getRatingBadge(employee.avgFinalRating)}`}>
                            {employee.avgFinalRating}
                          </span>
                        ) : (
                          <span className="text-muted">N/A</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <div className="card mt-4">
        <div className="card-body">
          <h6 className="card-title">Rating Legend</h6>
          <div className="d-flex gap-3 flex-wrap">
            <span className="badge bg-success">4.0 - 5.0 (Excellent)</span>
            <span className="badge bg-warning">3.0 - 3.9 (Good)</span>
            <span className="badge bg-danger">0.0 - 2.9 (Needs Improvement)</span>
            <span className="badge bg-secondary">N/A (No Rating)</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
