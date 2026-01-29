import React, { useState, useEffect } from 'react';
import { employeeAPI, selfReviewAPI, managerReviewAPI } from '../services/api';

const ManagerReviewForm = () => {
  const [employees, setEmployees] = useState([]);
  const [managers, setManagers] = useState([]);
  const [selectedManagerId, setSelectedManagerId] = useState('');
  const [selfReviews, setSelfReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    selfReviewId: '',
    managerId: '',
    managerComments: '',
    finalRating: '',
  });

  useEffect(() => {
    fetchEmployees();
  }, []);

  useEffect(() => {
    if (selectedManagerId) {
      fetchSelfReviewsForManager();
    } else {
      setSelfReviews([]);
    }
  }, [selectedManagerId]);

  const fetchEmployees = async () => {
    try {
      const response = await employeeAPI.getAll();
      const allEmployees = response.data || [];
      setEmployees(allEmployees);
      // Filter employees who have direct reports (managers)
      const managersList = allEmployees.filter(
        (emp) => emp._count && emp._count.employees > 0
      );
      setManagers(managersList.length > 0 ? managersList : allEmployees);
    } catch (err) {
      setError('Failed to fetch employees');
    }
  };

  const fetchSelfReviewsForManager = async () => {
    try {
      setLoading(true);
      // Get all employees under this manager
      const managerEmployees = employees.filter(
        (emp) => emp.managerId === parseInt(selectedManagerId)
      );
      const employeeIds = managerEmployees.map((emp) => emp.id);

      // Fetch self reviews for all employees under this manager
      const allReviews = [];
      for (const empId of employeeIds) {
        try {
          const response = await selfReviewAPI.getByEmployee(empId);
          const reviews = response.data || [];
          // Filter out reviews that already have manager reviews
          const pendingReviews = reviews.filter(
            (review) => !review.managerReview
          );
          allReviews.push(...pendingReviews);
        } catch (err) {
          // Continue if employee has no reviews
        }
      }
      setSelfReviews(allReviews);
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

  const handleManagerChange = (e) => {
    const managerId = e.target.value;
    setSelectedManagerId(managerId);
    setFormData((prev) => ({
      ...prev,
      managerId,
      selfReviewId: '', // Reset self review selection
    }));
  };

  const handleSelfReviewSelect = (reviewId) => {
    setFormData((prev) => ({
      ...prev,
      selfReviewId: reviewId.toString(),
    }));
  };

  const validateForm = () => {
    if (!formData.managerId) {
      setError('Please select a manager');
      return false;
    }
    if (!formData.selfReviewId) {
      setError('Please select a self review to review');
      return false;
    }
    if (formData.finalRating) {
      const rating = parseFloat(formData.finalRating);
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
        selfReviewId: parseInt(formData.selfReviewId),
        managerId: parseInt(formData.managerId),
        managerComments: formData.managerComments.trim() || null,
        finalRating: formData.finalRating
          ? parseFloat(formData.finalRating)
          : null,
      };

      await managerReviewAPI.create(reviewData);
      setSuccess('Manager review submitted successfully!');
      setFormData({
        selfReviewId: '',
        managerId: formData.managerId,
        managerComments: '',
        finalRating: '',
      });
      fetchSelfReviewsForManager();
    } catch (err) {
      setError(err.message || 'Failed to submit manager review');
    }
  };

  const getEmployeeName = (employeeId) => {
    const employee = employees.find((emp) => emp.id === employeeId);
    return employee ? employee.name : 'Unknown';
  };

  const getManagerName = (managerId) => {
    const manager = employees.find((emp) => emp.id === parseInt(managerId));
    return manager ? manager.name : 'Unknown';
  };

  const selectedReview = selfReviews.find(
    (r) => r.id === parseInt(formData.selfReviewId)
  );

  return (
    <div className="container">
      <div className="page-header">
        <h2>Manager Review</h2>
        <p className="text-muted">Review employee self-assessments</p>
      </div>

      <div className="row">
        <div className="col-md-6">
          <div className="card">
            <div className="card-header">Submit Manager Review</div>
            <div className="card-body">
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Manager *</label>
                  <select
                    className="form-select"
                    name="managerId"
                    value={formData.managerId}
                    onChange={handleManagerChange}
                    required
                  >
                    <option value="">Select Manager</option>
                    {managers.map((manager) => (
                      <option key={manager.id} value={manager.id}>
                        {manager.name} - {manager.designation}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedManagerId && (
                  <>
                    <div className="mb-3">
                      <label className="form-label">Select Self Review to Review *</label>
                      <select
                        className="form-select"
                        name="selfReviewId"
                        value={formData.selfReviewId}
                        onChange={handleInputChange}
                        required
                      >
                        <option value="">Select Self Review</option>
                        {selfReviews.map((review) => (
                          <option key={review.id} value={review.id}>
                            {getEmployeeName(review.employeeId)} -{' '}
                            {review.reviewCycle}
                          </option>
                        ))}
                      </select>
                    </div>

                    {selectedReview && (
                      <div className="mb-3 p-3 bg-light rounded">
                        <h6>Employee Self Review:</h6>
                        <div className="mb-2">
                          <strong>Employee:</strong>{' '}
                          {getEmployeeName(selectedReview.employeeId)}
                        </div>
                        <div className="mb-2">
                          <strong>Review Cycle:</strong> {selectedReview.reviewCycle}
                        </div>
                        {selectedReview.strengths && (
                          <div className="mb-2">
                            <strong>Strengths:</strong> {selectedReview.strengths}
                          </div>
                        )}
                        {selectedReview.weaknesses && (
                          <div className="mb-2">
                            <strong>Weaknesses:</strong> {selectedReview.weaknesses}
                          </div>
                        )}
                        {selectedReview.goals && (
                          <div className="mb-2">
                            <strong>Goals:</strong> {selectedReview.goals}
                          </div>
                        )}
                        {selectedReview.overallRating !== null && (
                          <div className="mb-2">
                            <strong>Self Rating:</strong>{' '}
                            <span className="rating-display">
                              {selectedReview.overallRating}/5
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="mb-3">
                      <label className="form-label">Manager Comments</label>
                      <textarea
                        className="form-control"
                        name="managerComments"
                        value={formData.managerComments}
                        onChange={handleInputChange}
                        rows="5"
                        placeholder="Provide your feedback and comments..."
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label">Final Rating (0-5)</label>
                      <input
                        type="number"
                        className="form-control"
                        name="finalRating"
                        value={formData.finalRating}
                        onChange={handleInputChange}
                        min="0"
                        max="5"
                        step="0.1"
                        placeholder="Enter final rating between 0 and 5"
                      />
                    </div>
                  </>
                )}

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

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={!selectedManagerId || !formData.selfReviewId}
                >
                  Submit Review
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card">
            <div className="card-header">
              Pending Reviews
              {selectedManagerId && (
                <span className="ms-2 text-light">
                  - {getManagerName(selectedManagerId)}
                </span>
              )}
            </div>
            <div className="card-body p-0">
              {!selectedManagerId ? (
                <div className="empty-state">
                  Select a manager to view pending reviews
                </div>
              ) : loading ? (
                <div className="loading">Loading reviews...</div>
              ) : selfReviews.length === 0 ? (
                <div className="empty-state">No pending reviews</div>
              ) : (
                <div className="list-group list-group-flush">
                  {selfReviews.map((review) => (
                    <div
                      key={review.id}
                      className={`list-group-item ${
                        parseInt(formData.selfReviewId) === review.id
                          ? 'active'
                          : ''
                      }`}
                      style={{ cursor: 'pointer' }}
                      onClick={() => handleSelfReviewSelect(review.id)}
                    >
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <h6 className="mb-0">
                          {getEmployeeName(review.employeeId)}
                        </h6>
                        {review.overallRating !== null && (
                          <span className="rating-display">
                            {review.overallRating}/5
                          </span>
                        )}
                      </div>
                      <div className="mb-1">
                        <strong>Cycle:</strong> {review.reviewCycle}
                      </div>
                      {review.strengths && (
                        <div className="mb-1 text-truncate">
                          <strong>Strengths:</strong> {review.strengths}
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

export default ManagerReviewForm;
