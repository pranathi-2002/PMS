import React, { useState, useEffect } from 'react';
import { employeeAPI, selfReviewAPI } from '../services/api';

const SelfReviewForm = () => {
  const [employees, setEmployees] = useState([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [selfReviews, setSelfReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    employeeId: '',
    reviewCycle: '',
    strengths: '',
    weaknesses: '',
    goals: '',
    overallRating: '',
  });

  useEffect(() => {
    fetchEmployees();
  }, []);

  useEffect(() => {
    if (selectedEmployeeId) {
      fetchSelfReviews(selectedEmployeeId);
    } else {
      setSelfReviews([]);
    }
  }, [selectedEmployeeId]);

  const fetchEmployees = async () => {
    try {
      const response = await employeeAPI.getAll();
      setEmployees(response.data || []);
    } catch (err) {
      setError('Failed to fetch employees');
    }
  };

  const fetchSelfReviews = async (employeeId) => {
    try {
      setLoading(true);
      const response = await selfReviewAPI.getByEmployee(employeeId);
      setSelfReviews(response.data || []);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to fetch self reviews');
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

  const handleEmployeeChange = (e) => {
    const employeeId = e.target.value;
    setSelectedEmployeeId(employeeId);
    setFormData((prev) => ({
      ...prev,
      employeeId,
    }));
  };

  const validateForm = () => {
    if (!formData.employeeId) {
      setError('Please select an employee');
      return false;
    }
    if (!formData.reviewCycle.trim()) {
      setError('Review cycle is required');
      return false;
    }
    if (formData.overallRating) {
      const rating = parseFloat(formData.overallRating);
      if (isNaN(rating) || rating < 0 || rating > 5) {
        setError('Rating must be between 0 and 5');
        return false;
      }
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
      const reviewData = {
        employeeId: parseInt(formData.employeeId),
        reviewCycle: formData.reviewCycle.trim(),
        strengths: formData.strengths.trim() || null,
        weaknesses: formData.weaknesses.trim() || null,
        goals: formData.goals.trim() || null,
        overallRating: formData.overallRating
          ? parseFloat(formData.overallRating)
          : null,
      };

      await selfReviewAPI.create(reviewData);
      setSuccess('Self review submitted successfully!');
      setFormData({
        employeeId: formData.employeeId,
        reviewCycle: '',
        strengths: '',
        weaknesses: '',
        goals: '',
        overallRating: '',
      });
      fetchSelfReviews(formData.employeeId);
    } catch (err) {
      setError(err.message || 'Failed to submit self review');
    }
  };

  const getEmployeeName = (employeeId) => {
    const employee = employees.find((emp) => emp.id === parseInt(employeeId));
    return employee ? employee.name : 'Unknown';
  };

  return (
    <div className="container">
      <div className="page-header">
        <h2>Employee Self Review</h2>
        <p className="text-muted">Submit your performance self-assessment</p>
      </div>

      <div className="row">
        <div className="col-md-6">
          <div className="card">
            <div className="card-header">Submit Self Review</div>
            <div className="card-body">
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Employee *</label>
                  <select
                    className="form-select"
                    name="employeeId"
                    value={formData.employeeId}
                    onChange={handleEmployeeChange}
                    required
                  >
                    <option value="">Select Employee</option>
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name} - {emp.department}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label">Review Cycle *</label>
                  <input
                    type="text"
                    className="form-control"
                    name="reviewCycle"
                    value={formData.reviewCycle}
                    onChange={handleInputChange}
                    placeholder="e.g., Q1-2024, Annual-2024"
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Strengths</label>
                  <textarea
                    className="form-control"
                    name="strengths"
                    value={formData.strengths}
                    onChange={handleInputChange}
                    rows="4"
                    placeholder="Describe your strengths..."
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Weaknesses / Areas for Improvement</label>
                  <textarea
                    className="form-control"
                    name="weaknesses"
                    value={formData.weaknesses}
                    onChange={handleInputChange}
                    rows="4"
                    placeholder="Describe areas for improvement..."
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Goals</label>
                  <textarea
                    className="form-control"
                    name="goals"
                    value={formData.goals}
                    onChange={handleInputChange}
                    rows="4"
                    placeholder="Describe your goals..."
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Overall Rating (0-5)</label>
                  <input
                    type="number"
                    className="form-control"
                    name="overallRating"
                    value={formData.overallRating}
                    onChange={handleInputChange}
                    min="0"
                    max="5"
                    step="0.1"
                    placeholder="Enter rating between 0 and 5"
                  />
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

                <button type="submit" className="btn btn-primary">
                  Submit Review
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card">
            <div className="card-header">
              Previous Self Reviews
              {selectedEmployeeId && (
                <span className="ms-2 text-light">
                  - {getEmployeeName(selectedEmployeeId)}
                </span>
              )}
            </div>
            <div className="card-body p-0">
              {!selectedEmployeeId ? (
                <div className="empty-state">
                  Select an employee to view their reviews
                </div>
              ) : loading ? (
                <div className="loading">Loading reviews...</div>
              ) : selfReviews.length === 0 ? (
                <div className="empty-state">No reviews found</div>
              ) : (
                <div className="list-group list-group-flush">
                  {selfReviews.map((review) => (
                    <div key={review.id} className="list-group-item">
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <h6 className="mb-0">{review.reviewCycle}</h6>
                        {review.overallRating !== null && (
                          <span className="rating-display">
                            {review.overallRating}/5
                          </span>
                        )}
                      </div>
                      {review.strengths && (
                        <div className="mb-2">
                          <strong>Strengths:</strong> {review.strengths}
                        </div>
                      )}
                      {review.weaknesses && (
                        <div className="mb-2">
                          <strong>Weaknesses:</strong> {review.weaknesses}
                        </div>
                      )}
                      {review.goals && (
                        <div className="mb-2">
                          <strong>Goals:</strong> {review.goals}
                        </div>
                      )}
                      {review.managerReview && (
                        <div className="mt-2 p-2 bg-light rounded">
                          <strong>Manager Review:</strong>
                          {review.managerReview.managerComments && (
                            <div>{review.managerReview.managerComments}</div>
                          )}
                          {review.managerReview.finalRating !== null && (
                            <div className="rating-display mt-1">
                              Final Rating: {review.managerReview.finalRating}/5
                            </div>
                          )}
                        </div>
                      )}
                      <small className="text-muted">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </small>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SelfReviewForm;
