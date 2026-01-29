import React, { useState, useEffect } from 'react';
import { employeeAPI, selfReviewAPI, managerReviewAPI } from '../services/api';

const ReportsPage = () => {
  const [employees, setEmployees] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (employees.length > 0) {
      generateReports();
    }
  }, [employees, selectedDepartment]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await employeeAPI.getAll();
      setEmployees(response.data || []);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const generateReports = async () => {
    try {
      const filteredEmployees = selectedDepartment
        ? employees.filter((emp) => emp.department === selectedDepartment)
        : employees;

      const reportsData = await Promise.all(
        filteredEmployees.map(async (employee) => {
          try {
            // Get self reviews
            const selfReviewsResponse = await selfReviewAPI.getByEmployee(
              employee.id
            );
            const selfReviews = selfReviewsResponse.data || [];

            // Calculate average self rating
            const selfRatings = selfReviews
              .map((r) => r.overallRating)
              .filter((r) => r !== null && r !== undefined);
            const avgSelfRating =
              selfRatings.length > 0
                ? selfRatings.reduce((a, b) => a + b, 0) / selfRatings.length
                : null;

            // Get manager reviews for this employee's self reviews
            const managerRatings = [];
            for (const selfReview of selfReviews) {
              if (selfReview.managerReview) {
                if (selfReview.managerReview.finalRating !== null) {
                  managerRatings.push(selfReview.managerReview.finalRating);
                }
              }
            }
            const avgManagerRating =
              managerRatings.length > 0
                ? managerRatings.reduce((a, b) => a + b, 0) /
                  managerRatings.length
                : null;

            return {
              employee,
              totalReviews: selfReviews.length,
              avgSelfRating: avgSelfRating ? avgSelfRating.toFixed(2) : null,
              avgManagerRating: avgManagerRating
                ? avgManagerRating.toFixed(2)
                : null,
              completedReviews: managerRatings.length,
            };
          } catch (err) {
            return {
              employee,
              totalReviews: 0,
              avgSelfRating: null,
              avgManagerRating: null,
              completedReviews: 0,
            };
          }
        })
      );

      setReports(reportsData);
    } catch (err) {
      setError('Failed to generate reports');
    }
  };

  const departments = [
    ...new Set(employees.map((emp) => emp.department)),
  ].sort();

  const getRatingColor = (rating) => {
    if (!rating) return 'text-muted';
    const num = parseFloat(rating);
    if (num >= 4) return 'text-success';
    if (num >= 3) return 'text-warning';
    return 'text-danger';
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">Loading reports...</div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-header">
        <h2>Performance Reports</h2>
        <p className="text-muted">View employee performance metrics</p>
      </div>

      <div className="row mb-4">
        <div className="col-md-4">
          <div className="card">
            <div className="card-body">
              <label className="form-label">Filter by Department</label>
              <select
                className="form-select"
                value={selectedDepartment}
                onChange={(e) => setSelectedDepartment(e.target.value)}
              >
                <option value="">All Departments</option>
                {departments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <div className="card">
        <div className="card-header">
          Employee Performance Summary
          {selectedDepartment && (
            <span className="ms-2 text-light">- {selectedDepartment}</span>
          )}
        </div>
        <div className="card-body p-0">
          {reports.length === 0 ? (
            <div className="empty-state">No data available</div>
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
                    <th>Total Reviews</th>
                    <th>Avg Self Rating</th>
                    <th>Avg Manager Rating</th>
                    <th>Completed Reviews</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map((report) => (
                    <tr key={report.employee.id}>
                      <td>{report.employee.id}</td>
                      <td>{report.employee.name}</td>
                      <td>{report.employee.email}</td>
                      <td>{report.employee.department}</td>
                      <td>{report.employee.designation}</td>
                      <td>{report.totalReviews}</td>
                      <td>
                        {report.avgSelfRating ? (
                          <span
                            className={`rating-display ${getRatingColor(
                              report.avgSelfRating
                            )}`}
                          >
                            {report.avgSelfRating}/5
                          </span>
                        ) : (
                          <span className="text-muted">N/A</span>
                        )}
                      </td>
                      <td>
                        {report.avgManagerRating ? (
                          <span
                            className={`rating-display ${getRatingColor(
                              report.avgManagerRating
                            )}`}
                          >
                            {report.avgManagerRating}/5
                          </span>
                        ) : (
                          <span className="text-muted">N/A</span>
                        )}
                      </td>
                      <td>{report.completedReviews}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {reports.length > 0 && (
        <div className="row mt-4">
          <div className="col-md-4">
            <div className="card">
              <div className="card-body">
                <h6>Summary Statistics</h6>
                <div className="mt-3">
                  <strong>Total Employees:</strong> {reports.length}
                </div>
                <div className="mt-2">
                  <strong>Employees with Reviews:</strong>{' '}
                  {reports.filter((r) => r.totalReviews > 0).length}
                </div>
                <div className="mt-2">
                  <strong>Avg Self Rating (All):</strong>{' '}
                  {(() => {
                    const ratings = reports
                      .map((r) => parseFloat(r.avgSelfRating))
                      .filter((r) => !isNaN(r));
                    const avg =
                      ratings.length > 0
                        ? (
                            ratings.reduce((a, b) => a + b, 0) / ratings.length
                          ).toFixed(2)
                        : 'N/A';
                    return avg;
                  })()}
                  /5
                </div>
                <div className="mt-2">
                  <strong>Avg Manager Rating (All):</strong>{' '}
                  {(() => {
                    const ratings = reports
                      .map((r) => parseFloat(r.avgManagerRating))
                      .filter((r) => !isNaN(r));
                    const avg =
                      ratings.length > 0
                        ? (
                            ratings.reduce((a, b) => a + b, 0) / ratings.length
                          ).toFixed(2)
                        : 'N/A';
                    return avg;
                  })()}
                  /5
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportsPage;
