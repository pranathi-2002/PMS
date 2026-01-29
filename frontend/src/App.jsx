import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import EmployeeSetup from './components/EmployeeSetup';
import SelfReviewForm from './components/SelfReviewForm';
import ManagerReviewForm from './components/ManagerReviewForm';
import ReportsPage from './components/ReportsPage';
import './styles/App.css';

function App() {
  return (
    <Router>
      <div className="app-container">
        <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
          <div className="container-fluid">
            <Link className="navbar-brand" to="/">
              Performance Management System
            </Link>
            <button
              className="navbar-toggler"
              type="button"
              data-bs-toggle="collapse"
              data-bs-target="#navbarNav"
              aria-controls="navbarNav"
              aria-expanded="false"
              aria-label="Toggle navigation"
            >
              <span className="navbar-toggler-icon"></span>
            </button>
            <div className="collapse navbar-collapse" id="navbarNav">
              <ul className="navbar-nav ms-auto">
                <li className="nav-item">
                  <Link className="nav-link" to="/">
                    Employee Setup
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/self-review">
                    Self Review
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/manager-review">
                    Manager Review
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/reports">
                    Reports
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </nav>

        <div className="container mt-4">
          <Routes>
            <Route path="/" element={<EmployeeSetup />} />
            <Route path="/self-review" element={<SelfReviewForm />} />
            <Route path="/manager-review" element={<ManagerReviewForm />} />
            <Route path="/reports" element={<ReportsPage />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
