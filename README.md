# Dental Clinic Management System — Frontend

## Overview

The Dental Clinic Management System is a full-stack web application designed to help dental clinics manage their daily activities, patient records, appointments, treatments, and payments.

This repository contains the frontend application, developed using React, Vite, and Tailwind CSS.

The frontend communicates with a REST API backend to provide a complete clinic management experience for administrators, dentists, assistants, and patients.

## Technologies Used

- React
- Vite
- JavaScript
- Tailwind CSS
- React Router
- Axios
- Context API
- Lucide React
- React Hot Toast

## Main Features

### Authentication and User Management

- User login and authentication using JWT.
- Role-based access control.
- Protected routes.
- User management for administrators.
- Patient self-registration.
- Separate interfaces for staff and patients.

### Dashboard

- Clinic statistics.
- Today's appointments.
- Revenue information.

### Patient Management

- Create, view, update, and delete patient records.
- Search and manage patient information.
- View complete patient medical records.
- Access treatments, dental charts, appointments, prescriptions, and medical documents from the patient profile.

### Appointment Management

- Create and manage appointments.
- View and update appointment statuses.
- Patient appointment booking from home.
- Patient appointment history.
- New patient bookings are submitted with a pending status.
- Staff can review and approve pending appointments.

### Treatment Management

- Create and manage dental treatments.
- Track treatment descriptions, costs, dates, and statuses.
- View treatment history inside patient profiles.

### Interactive Dental Chart

- Interactive dental chart for permanent teeth.
- Record tooth conditions.
- Update and manage dental records inside patient profiles.

### Payment Management

- Record patient payments.
- Track partial and installment payments.
- View payment history.
- Track total amounts paid.

### Prescription Management

- Create and manage patient prescriptions.
- Access prescription records.

### Medical Document Management

- Upload and manage patient medical documents.
- Support for PDF and image files.

### Patient Portal

- Patient account registration.
- Secure patient login.
- Patient dashboard.
- Book dental appointments online.
- View personal appointments and their statuses.

### User Interface

- Responsive design.
- Tailwind CSS styling.
- Reusable React components.
- Toast notifications and form validation.

## Project Structure

```text
dental-clinic-frontend/
├── public/
├── src/
│   ├── api/
│   ├── components/
│   ├── context/
│   ├── hooks/
│   ├── pages/
│   ├── routes/
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
├── vite.config.js
└── .env
```

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/madjidimssaoudene1-dotcom/dental-clinic-frontend
```

### 2. Navigate to the project

```bash
cd dental-clinic-frontend
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the project root:

```env
VITE_API_URL=http://localhost:5000/api
```

For production, configure the deployed backend API URL:

```env
VITE_API_URL=https://dental-clinic-backend-f7uu.onrender.com/api
```

### 5. Start the development server

```bash
npm run dev
```

The frontend will normally be available at:

```text
http://localhost:5173
```

### 6. Build for production

```bash
npm run build
```

The production files will be generated in the `dist` folder.

## Backend Connection

The frontend communicates with the backend through Axios.

- Backend repository: `dental-clinic-backend`
- Production API: [https://dental-clinic-backend-f7uu.onrender.com](https://dental-clinic-backend-f7uu.onrender.com)

## Deployment

- Frontend hosting: Vercel
- Backend hosting: Render
- Database: MongoDB Atlas
- Version control: GitHub

## Authentication and Security

The application uses JWT authentication and role-based authorization.

Supported roles:

- Admin
- Dentist
- Assistant
- Patient

The authentication system manages:

- User login.
- Patient registration.
- Protected routes.
- Role-based access.
- Token management.
- Session handling.

## Author

Dental Clinic Management System — Full Stack Web Development Project.
