# Performance Management System - Frontend

React frontend application for the Performance Management System.

## Features

- **Employee Setup**: Add and manage employees with manager relationships
- **Self Review**: Employees can submit self-assessments
- **Manager Review**: Managers can review employee self-assessments
- **Reports**: View performance metrics and statistics with department filtering

## Tech Stack

- **React 18**: UI library
- **React Router**: Navigation and routing
- **Bootstrap 5**: Responsive UI framework
- **Fetch API**: Backend communication

## Project Structure

```
frontend/
├── public/
│   └── index.html          # HTML template
├── src/
│   ├── components/
│   │   ├── EmployeeSetup.js
│   │   ├── SelfReviewForm.js
│   │   ├── ManagerReviewForm.js
│   │   └── ReportsPage.js
│   ├── services/
│   │   └── api.js          # API service functions
│   ├── App.js              # Main app component with routing
│   ├── App.css
│   ├── index.js            # Entry point
│   └── index.css           # Global styles
├── package.json
└── README.md
```

## Setup Instructions

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Configure API URL

Create a `.env` file in the `frontend` directory (optional):

```env
REACT_APP_API_URL=http://localhost:3000
```

If not set, it defaults to `http://localhost:3000`.

### 3. Start Development Server

```bash
npm start
```

The app will open at `http://localhost:3000` (or next available port).

### 4. Build for Production

```bash
npm run build
```

## API Integration

The frontend uses the Fetch API to communicate with the backend. All API calls are centralized in `src/services/api.js`.

### API Endpoints Used

- `GET /employees` - Fetch all employees
- `POST /employees` - Create employee
- `PUT /employees/:id` - Update employee
- `GET /self-reviews/:employeeId` - Get self reviews by employee
- `POST /self-reviews` - Create self review
- `GET /manager-reviews/:managerId` - Get manager reviews
- `POST /manager-reviews` - Create manager review

## Features

### Employee Setup
- Form validation for required fields
- Email format validation
- Manager selection dropdown
- Employee list table with edit functionality
- Real-time updates after create/update

### Self Review Form
- Employee selection
- Review cycle input
- Text areas for strengths, weaknesses, and goals
- Rating input (0-5)
- View previous reviews for selected employee

### Manager Review Form
- Manager selection
- View pending self reviews from direct reports
- Display employee self review details
- Add manager comments and final rating
- Submit manager review

### Reports Page
- Department filtering
- Average self ratings per employee
- Average manager ratings per employee
- Total reviews count
- Summary statistics
- Color-coded ratings (green/yellow/red)

## Form Validation

- Required field validation
- Email format validation
- Rating range validation (0-5)
- Real-time error messages
- Success notifications

## Responsive Design

- Bootstrap 5 responsive grid
- Mobile-friendly tables
- Collapsible navigation
- Responsive forms and cards

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Development

The app uses `react-scripts` which includes:
- Hot module replacement
- ESLint configuration
- CSS support
- Environment variables

## Notes

- Ensure the backend server is running before starting the frontend
- The proxy is configured in `package.json` to forward API requests to `http://localhost:3000`
- All API calls handle errors gracefully with user-friendly messages
