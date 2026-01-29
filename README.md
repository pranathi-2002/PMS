# Performance Management System Backend

A comprehensive backend system for managing employee performance reviews built with Node.js, Express.js, Prisma ORM, and MySQL.

## Features

- **Employee Management**: Create, retrieve, and update employee records with manager relationships
- **Self Reviews**: Employees can create self-assessments with strengths, weaknesses, goals, and ratings
- **Manager Reviews**: Managers can review employee self-assessments and provide feedback

## Tech Stack

- **Node.js**: Runtime environment
- **Express.js**: Web framework
- **Prisma ORM**: Database toolkit and ORM
- **MySQL**: Relational database
- **express-validator**: Input validation

## Project Structure

```
pms/
├── prisma/
│   └── schema.prisma          # Prisma schema with models and relations
├── src/
│   ├── controllers/
│   │   ├── employeeController.js
│   │   ├── selfReviewController.js
│   │   └── managerReviewController.js
│   ├── routes/
│   │   ├── employeeRoutes.js
│   │   ├── selfReviewRoutes.js
│   │   └── managerReviewRoutes.js
│   ├── middleware/
│   │   └── errorHandler.js
│   └── server.js              # Express server setup
├── .env.example               # Environment variables template
├── .gitignore
├── package.json
└── README.md
```

## Database Schema

### Employee
- `id`: Primary key
- `name`: Employee name
- `email`: Unique email address
- `department`: Department name
- `designation`: Job title
- `managerId`: Foreign key to Employee (self-relation)

### SelfReview
- `id`: Primary key
- `employeeId`: Foreign key to Employee
- `reviewCycle`: Review period identifier
- `strengths`: Text field for strengths
- `weaknesses`: Text field for weaknesses
- `goals`: Text field for goals
- `overallRating`: Rating (0-5)

### ManagerReview
- `id`: Primary key
- `selfReviewId`: Foreign key to SelfReview (one-to-one)
- `managerId`: Foreign key to Employee
- `managerComments`: Manager's feedback
- `finalRating`: Final rating (0-5)

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Database Setup

1. Create a MySQL database:
```sql
CREATE DATABASE pms_db;
```

2. Update `.env` file with your database credentials:
```env
DATABASE_URL="mysql://username:password@localhost:3306/pms_db"
PORT=3000
NODE_ENV=development
```

3. Generate Prisma Client:
```bash
npm run prisma:generate
```

4. Run migrations:
```bash
npm run prisma:migrate
```

### 3. Start the Server

Development mode (with nodemon):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

The server will run on `http://localhost:3000` (or the port specified in `.env`).

## API Endpoints

### Employee Endpoints

#### Create Employee
```http
POST /employees
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john.doe@example.com",
  "department": "Engineering",
  "designation": "Software Engineer",
  "managerId": 1  // Optional
}
```

#### Get All Employees
```http
GET /employees
```

#### Update Employee
```http
PUT /employees/:id
Content-Type: application/json

{
  "name": "John Doe Updated",
  "department": "Product Engineering",
  "managerId": 2
}
```

### Self Review Endpoints

#### Create Self Review
```http
POST /self-reviews
Content-Type: application/json

{
  "employeeId": 1,
  "reviewCycle": "Q1-2024",
  "strengths": "Strong problem-solving skills",
  "weaknesses": "Needs improvement in time management",
  "goals": "Complete advanced training",
  "overallRating": 4.5
}
```

#### Get Self Reviews by Employee
```http
GET /self-reviews/:employeeId
```

### Manager Review Endpoints

#### Create Manager Review
```http
POST /manager-reviews
Content-Type: application/json

{
  "selfReviewId": 1,
  "managerId": 2,
  "managerComments": "Excellent performance this quarter",
  "finalRating": 4.8
}
```

#### Get Manager Reviews by Manager
```http
GET /manager-reviews/:managerId
```

## Validation

All endpoints include input validation:
- Required fields are validated
- Email format validation
- Integer validation for IDs
- Rating validation (0-5 range)
- Unique constraint checks

## Error Handling

The API includes comprehensive error handling:
- 400: Bad Request (validation errors)
- 404: Not Found (resource doesn't exist)
- 409: Conflict (duplicate entries)
- 500: Internal Server Error

## Development

### Prisma Studio
View and edit your database using Prisma Studio:
```bash
npm run prisma:studio
```

### Database Migrations
Create a new migration:
```bash
npm run prisma:migrate
```

## License

ISC
