# Dental Clinic Management System — Frontend

## Overview

The Dental Clinic Management System is a web application designed to help dental clinics manage their daily activities and patient records.

This repository contains the frontend application built with React, Vite, and Tailwind CSS.

The frontend communicates with a REST API backend to manage clinic information.

## Technologies Used

- React
- Vite
- JavaScript
- Tailwind CSS
- React Router
- Axios
- Context API
- Lucide React

## Main Features

- User login and authentication.
- Role-based access to application features.
- Dashboard with statistics.
- Patient management.
- Appointment management.
- Treatment management.
- Interactive dental chart.
- Prescription management.
- Medical document management.
- User management.
- Responsive user interface.

## Project Structure

```text
dental-clinic-frontend/
├── public/
├── src/
│   ├── components/
│   ├── context/
│   ├── pages/
│   ├── routes/
│   ├── services/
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
git clone YOUR_FRONTEND_GITHUB_REPOSITORY_URL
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

Backend repository: `dental-clinic-backend`

Production API:

https://dental-clinic-backend-f7uu.onrender.com

## Deployment

- Frontend hosting: Vercel
- Backend hosting: Render
- Database: MongoDB Atlas
- Version control: GitHub

## Authentication

The application uses JWT authentication.

The authentication system manages:

- User login.
- Protected routes.
- User roles.
- Authentication context.
- Session management.

## Author

Dental Clinic Management System — Full Stack Web Development Project.
