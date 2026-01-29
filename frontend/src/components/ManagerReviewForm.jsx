import React, { useState, useEffect } from 'react';
import { employeeAPI, selfReviewAPI, managerReviewAPI } from '../services/api';

const ManagerReviewForm = () => {
  const [managers, setManagers] = useState([]);
  const [selfReviews, setSelfReviews] = useState([]);
  const [managerReviews, setManagerReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedManagerId, setSelectedManagerId] = useState('');
  const [formData, setFormData] = useState({
    selfReviewId: '',
    managerId: '',
    managerComments: '',
    finalRating: '',
  });
  const [validationErrors, setValidationErrors] = useState({});

  useEffect(() => {
    fetchManagers();
  }, []);

  useEffect(() => {
    if (selectedManagerId) {
      fetchManagerReviews(selectedManagerId);
    }
  }, [selectedManagerId]);

  const fetchManagers = async () => {
    try {
      const response = await employeeAPI.getAll();
      setManagers(response.data || []);
    } catch (err) {
      setError('Failed to fetch managers');
    }
  };

  const fetchSelfReviews = async () => {
    try {
      setLoading(true);
      // Fetch all employees to get their self reviews
      const employeesResponse = await employeeAPI.getAll();
      const employees = employeesResponse.data || [];
      
      // Fetch self reviews for all employees
      const allReviews = [];
      for (const emp of employees) {
        try {
          const reviewsResponse = await selfReviewAPI.getByEmployee(emp.id);
          const reviews = reviewsResponse.data || [];
          // Filter out reviews that already have manager reviews
          const pendingReviews = reviews.filter(review => !review.managerReview);
          allReviews.push(...pendingReviews);
        } catch (err) {
          // Skip if employee has no reviews
        }
      }
      
      setSelfReviews(allReviews);
    } catch (err) {
      setError('Failed to fetch self reviews');
    } finally {
      setLoading(false);
    }
  };

  const fetchManagerReviews = async (managerId) => {
    try {
      setLoading(true);
      const response = await managerReviewAPI.getByManager(managerId);
      setManagerReviews(response.data || []);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to fetch manager reviews');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSelfReviews();
  }, []);

  const validateForm = () => {
    const errors = {};

    if (!formData.selfReviewId) {
      errors.selfReviewId = 'Please select a self review';
    }

    if (!formData.managerId) {
      errors.managerId = 'Please select a manager';
    }

    if (formData.finalRating && (isNaN(formData.finalRating) || formData.finalRating < 0 || formData.finalRating > 5)) {
      errors.finalRating = 'Rating must be a number between 0 and 5';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      const payload = {
        selfReviewId: parseInt(formData.selfReviewId),
        managerId: parseInt(formData.managerId),
        managerComments: formData.managerComments || null,
        finalRating: formData.finalRating ? parseFloat(formData.finalRating) : null,
      };

      await managerReviewAPI.create(payload);
      setSuccess('Manager review submitted successfully');
      setFormData({
        selfReviewId: '',
        managerId: '',
        managerComments: '',
        finalRating: '',
      });
      fetchSelfReviews();
      if (selectedManagerId) {
        fetchManagerReviews(selectedManagerId);
      }
    } catch (err) {
      setError(err.message || 'Failed to submit manager review');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear validation error for this field
    if (validationErrors[name]) {
      setValidationErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleManagerSelect = (e) => {
    const managerId = e.target.value;
    setSelectedManagerId(managerId);
    setFormData((prev) => ({
      ...prev,
      managerId: managerId,
    }));
  };

  return (
    <div className="manager-review-form">
      <h2 className="mb-4">Manager Review</h2>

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

      {success && (
        <div className="alert alert-success alert-dismissible fade show" role="alert">
          {success}
          <button
            type="button"
            className="btn-close"
            onClick={() => setSuccess('')}
          ></button>
        </div>
      )}

      <div className="row">
        <div className="col-lg-6">
          <div className="card mb-4">
            <div className="card-header">
              <h5 className="mb-0">Submit Manager Review</h5>
            </div>
            <div className="card-body">
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="managerId" className="form-label">
                    Manager <span className="text-danger">*</span>
                  </label>
                  <select
                    className={`form-select ${validationErrors.managerId ? 'is-invalid' : ''}`}
                    id="managerId"
                    name="managerId"
                    value={formData.managerId}
                    onChange={handleManagerSelect}
                  >
                    <option value="">Select a manager</option>
                    {managers.map((manager) => (
                      <option key={manager.id} value={manager.id}>
                        {manager.name} - {manager.designation}
                      </option>
                    ))}
                  </select>
                  {validationErrors.managerId && (
                    <div className="invalid-feedback">{validationErrors.managerId}</div>
                  )}
                </div>

                <div className="mb-3">
                  <label htmlFor="selfReviewId" className="form-label">
                    Self Review <span className="text-danger">*</span>
                  </label>
                  <select
                    className={`form-select ${validationErrors.selfReviewId ? 'is-invalid' : ''}`}
                    id="selfReviewId"
                    name="selfReviewId"
                    value={formData.selfReviewId}
                    onChange={handleChange}
                  >
                    <option value="">Select a self review</option>
                    {selfReviews.map((review) => (
                      <option key={review.id} value={review.id}>
                        {review.employee.name} - {review.reviewCycle} 
                        {review.overallRating !== null && ` (Rating: ${review.overallRating})`}
                      </option>
                    ))}
                  </select>
                  {validationErrors.selfReviewId && (
                    <div className="invalid-feedback">{validationErrors.selfReviewId}</div>
                  )}
                  {formData.selfReviewId && (
                    <div className="mt-2 p-2 bg-light rounded">
                      {(() => {
                        const selectedReview = selfReviews.find(r => r.id === parseInt(formData.selfReviewId));
                        return selectedReview ? (
                          <div>
                            <small>
                              <strong>Employee:</strong> {selectedReview.employee.name}<br />
                              <strong>Review Cycle:</strong> {selectedReview.reviewCycle}<br />
                              {selectedReview.strengths && (
                                <>
                                  <strong>Strengths:</strong> {selectedReview.strengths}<br />
                                </>
                              )}
                              {selectedReview.weaknesses && (
                                <>
                                  <strong>Weaknesses:</strong> {selectedReview.weaknesses}<br />
                                </>
                              )}
                              {selectedReview.goals && (
                                <>
                                  <strong>Goals:</strong> {selectedReview.goals}<br />
                                </>
                              )}
                              {selectedReview.overallRating !== null && (
                                <>
                                  <strong>Self Rating:</strong> {selectedReview.overallRating}
                                </>
                              )}
                            </small>
                          </div>
                        ) : null;
                      })()}
                    </div>
                  )}
                </div>

                <div className="mb-3">
                  <label htmlFor="managerComments" className="form-label">
                    Manager Comments
                  </label>
                  <textarea
                    className="form-control"
                    id="managerComments"
                    name="managerComments"
                    rows="5"
                    value={formData.managerComments}
                    onChange={handleChange}
                    placeholder="Provide your feedback and comments..."
                  ></textarea>
                </div>

                <div className="mb-3">
                  <label htmlFor="finalRating" className="form-label">
                    Final Rating (0-5)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="5"
                    className={`form-control ${validationErrors.finalRating ? 'is-invalid' : ''}`}
                    id="finalRating"
                    name="finalRating"
                    value={formData.finalRating}
                    onChange={handleChange}
                    placeholder="Enter final rating (0-5)"
                  />
                  {validationErrors.finalRating && (
                    <div className="invalid-feedback">{validationErrors.finalRating}</div>
                  )}
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                >
                  {loading ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">Previous Manager Reviews</h5>
            </div>
            <div className="card-body">
              {!selectedManagerId ? (
                <p className="text-muted text-center py-4">
                  Select a manager to view their reviews
                </p>
              ) : loading ? (
                <div className="text-center py-4">
                  <div className="spinner-border" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                </div>
              ) : managerReviews.length === 0 ? (
                <p className="text-muted text-center py-4">No reviews found for this manager</p>
              ) : (
                <div className="list-group">
                  {managerReviews.map((review) => (
                    <div key={review.id} className="list-group-item">
                      <div className="d-flex w-100 justify-content-between mb-2">
                        <h6 className="mb-1">
                          {review.selfReview.employee.name} - {review.selfReview.reviewCycle}
                        </h6>
                        {review.finalRating !== null && (
                          <span className="badge bg-success">
                            Final: {review.finalRating}
                          </span>
                        )}
                      </div>
                      {review.selfReview.overallRating !== null && (
                        <p className="mb-1">
                          <strong>Self Rating:</strong> {review.selfReview.overallRating}
                        </p>
                      )}
                      {review.managerComments && (
                        <p className="mb-1">
                          <strong>Comments:</strong> {review.managerComments}
                        </p>
                      )}
                      <small className="text-muted">
                        Reviewed: {new Date(review.createdAt).toLocaleDateString()}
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
