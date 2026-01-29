import React, { useState, useEffect } from 'react';
import { employeeAPI, selfReviewAPI } from '../services/api';

const SelfReviewForm = () => {
  const [employees, setEmployees] = useState([]);
  const [selfReviews, setSelfReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [formData, setFormData] = useState({
    employeeId: '',
    reviewCycle: '',
    strengths: '',
    weaknesses: '',
    goals: '',
    overallRating: '',
  });
  const [validationErrors, setValidationErrors] = useState({});

  useEffect(() => {
    fetchEmployees();
  }, []);

  useEffect(() => {
    if (selectedEmployeeId) {
      fetchSelfReviews(selectedEmployeeId);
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

  const validateForm = () => {
    const errors = {};

    if (!formData.employeeId) {
      errors.employeeId = 'Please select an employee';
    }

    if (!formData.reviewCycle.trim()) {
      errors.reviewCycle = 'Review cycle is required';
    }

    if (formData.overallRating && (isNaN(formData.overallRating) || formData.overallRating < 0 || formData.overallRating > 5)) {
      errors.overallRating = 'Rating must be a number between 0 and 5';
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
        employeeId: parseInt(formData.employeeId),
        reviewCycle: formData.reviewCycle,
        strengths: formData.strengths || null,
        weaknesses: formData.weaknesses || null,
        goals: formData.goals || null,
        overallRating: formData.overallRating ? parseFloat(formData.overallRating) : null,
      };

      await selfReviewAPI.create(payload);
      setSuccess('Self review submitted successfully');
      setFormData({
        employeeId: '',
        reviewCycle: '',
        strengths: '',
        weaknesses: '',
        goals: '',
        overallRating: '',
      });
      if (selectedEmployeeId) {
        fetchSelfReviews(selectedEmployeeId);
      }
    } catch (err) {
      setError(err.message || 'Failed to submit self review');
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

  const handleEmployeeSelect = (e) => {
    const employeeId = e.target.value;
    setSelectedEmployeeId(employeeId);
    setFormData((prev) => ({
      ...prev,
      employeeId: employeeId,
    }));
  };

  return (
    <div className="self-review-form">
      <h2 className="mb-4">Employee Self Review</h2>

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
              <h5 className="mb-0">Submit Self Review</h5>
            </div>
            <div className="card-body">
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="employeeId" className="form-label">
                    Employee <span className="text-danger">*</span>
                  </label>
                  <select
                    className={`form-select ${validationErrors.employeeId ? 'is-invalid' : ''}`}
                    id="employeeId"
                    name="employeeId"
                    value={formData.employeeId}
                    onChange={handleEmployeeSelect}
                  >
                    <option value="">Select an employee</option>
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name} - {emp.designation}
                      </option>
                    ))}
                  </select>
                  {validationErrors.employeeId && (
                    <div className="invalid-feedback">{validationErrors.employeeId}</div>
                  )}
                </div>

                <div className="mb-3">
                  <label htmlFor="reviewCycle" className="form-label">
                    Review Cycle <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    className={`form-control ${validationErrors.reviewCycle ? 'is-invalid' : ''}`}
                    id="reviewCycle"
                    name="reviewCycle"
                    value={formData.reviewCycle}
                    onChange={handleChange}
                    placeholder="e.g., Q1-2024, H1-2024"
                  />
                  {validationErrors.reviewCycle && (
                    <div className="invalid-feedback">{validationErrors.reviewCycle}</div>
                  )}
                </div>

                <div className="mb-3">
                  <label htmlFor="strengths" className="form-label">
                    Strengths
                  </label>
                  <textarea
                    className="form-control"
                    id="strengths"
                    name="strengths"
                    rows="4"
                    value={formData.strengths}
                    onChange={handleChange}
                    placeholder="Describe your strengths..."
                  ></textarea>
                </div>

                <div className="mb-3">
                  <label htmlFor="weaknesses" className="form-label">
                    Weaknesses / Areas for Improvement
                  </label>
                  <textarea
                    className="form-control"
                    id="weaknesses"
                    name="weaknesses"
                    rows="4"
                    value={formData.weaknesses}
                    onChange={handleChange}
                    placeholder="Describe areas for improvement..."
                  ></textarea>
                </div>

                <div className="mb-3">
                  <label htmlFor="goals" className="form-label">
                    Goals
                  </label>
                  <textarea
                    className="form-control"
                    id="goals"
                    name="goals"
                    rows="4"
                    value={formData.goals}
                    onChange={handleChange}
                    placeholder="Describe your goals..."
                  ></textarea>
                </div>

                <div className="mb-3">
                  <label htmlFor="overallRating" className="form-label">
                    Overall Rating (0-5)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="5"
                    className={`form-control ${validationErrors.overallRating ? 'is-invalid' : ''}`}
                    id="overallRating"
                    name="overallRating"
                    value={formData.overallRating}
                    onChange={handleChange}
                    placeholder="Enter rating (0-5)"
                  />
                  {validationErrors.overallRating && (
                    <div className="invalid-feedback">{validationErrors.overallRating}</div>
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
              <h5 className="mb-0">Previous Self Reviews</h5>
            </div>
            <div className="card-body">
              {!selectedEmployeeId ? (
                <p className="text-muted text-center py-4">
                  Select an employee to view their reviews
                </p>
              ) : loading ? (
                <div className="text-center py-4">
                  <div className="spinner-border" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                </div>
              ) : selfReviews.length === 0 ? (
                <p className="text-muted text-center py-4">No reviews found for this employee</p>
              ) : (
                <div className="list-group">
                  {selfReviews.map((review) => (
                    <div key={review.id} className="list-group-item">
                      <div className="d-flex w-100 justify-content-between mb-2">
                        <h6 className="mb-1">{review.reviewCycle}</h6>
                        {review.overallRating !== null && (
                          <span className="badge bg-primary">
                            Rating: {review.overallRating}
                          </span>
                        )}
                      </div>
                      {review.strengths && (
                        <p className="mb-1">
                          <strong>Strengths:</strong> {review.strengths}
                        </p>
                      )}
                      {review.weaknesses && (
                        <p className="mb-1">
                          <strong>Weaknesses:</strong> {review.weaknesses}
                        </p>
                      )}
                      {review.goals && (
                        <p className="mb-1">
                          <strong>Goals:</strong> {review.goals}
                        </p>
                      )}
                      {review.managerReview && (
                        <div className="mt-2 p-2 bg-light rounded">
                          <small>
                            <strong>Manager Review:</strong> {review.managerReview.managerComments || 'No comments'}
                            {review.managerReview.finalRating !== null && (
                              <span className="ms-2 badge bg-success">
                                Final: {review.managerReview.finalRating}
                              </span>
                            )}
                          </small>
                        </div>
                      )}
                      <small className="text-muted">
                        Created: {new Date(review.createdAt).toLocaleDateString()}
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
