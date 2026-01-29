const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';

// Helper function for API calls
const apiCall = async (endpoint, options = {}) => {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || data.message || 'An error occurred');
    }

    return data;
  } catch (error) {
    throw error;
  }
};

// Employee API
export const employeeAPI = {
  // Get all employees
  getAll: () => apiCall('/employees'),

  // Create employee
  create: (employeeData) =>
    apiCall('/employees', {
      method: 'POST',
      body: JSON.stringify(employeeData),
    }),

  // Update employee
  update: (id, employeeData) =>
    apiCall(`/employees/${id}`, {
      method: 'PUT',
      body: JSON.stringify(employeeData),
    }),
};

// Self Review API
export const selfReviewAPI = {
  // Get self reviews by employee ID
  getByEmployee: (employeeId) =>
    apiCall(`/self-reviews/${employeeId}`),

  // Create self review
  create: (reviewData) =>
    apiCall('/self-reviews', {
      method: 'POST',
      body: JSON.stringify(reviewData),
    }),
};

// Manager Review API
export const managerReviewAPI = {
  // Get manager reviews by manager ID
  getByManager: (managerId) =>
    apiCall(`/manager-reviews/${managerId}`),

  // Create manager review
  create: (reviewData) =>
    apiCall('/manager-reviews', {
      method: 'POST',
      body: JSON.stringify(reviewData),
    }),
};
