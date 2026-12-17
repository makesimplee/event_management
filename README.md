# 🎟️ Event Management System

A full-stack Event Management Web Application developed using the **MERN Stack (MongoDB, Express.js, React.js, Node.js)**. The platform provides a centralized system for users to discover and manage events, while administrators can control and monitor event-related activities through a dedicated Admin Dashboard.

## ✨ Key Features

### 👤 User Authentication & Security
- User Registration and Login.
- OTP-based Email Verification.
- JWT (JSON Web Token) based Authentication.
- Secure Password Hashing.
- Protected Routes and Role-Based Authorization.
- Forgot Password and Password Reset functionality.

### 🧑‍💻 User Panel
- User-friendly dashboard.
- Browse and explore available events.
- View detailed event information.
- Register for events.
- Manage personal profile.
- View registered events and booking details.

### 🛡️ Admin Panel
- Dedicated Admin Dashboard.
- Secure Admin Authentication.
- Manage Users.
- Create, Update, and Delete Events.
- View and Manage Event Registrations.
- Monitor overall event activities.
- Control and manage platform operations.

### 📅 Event Management
- Create and publish new events.
- Update existing event details.
- Delete events.
- Manage event descriptions, dates, venues, and other details.
- Display upcoming and available events.
- Track event registrations.

### 🔒 Security & Backend
- RESTful API Architecture.
- JWT-based session authentication.
- Role-based access control (User/Admin).
- Password encryption using bcrypt.
- OTP verification for account security.
- Input validation and error handling.
- MongoDB database integration using Mongoose.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend Development |
| Node.js | Backend Runtime |
| Express.js | Backend Framework |
| MongoDB | Database |
| Mongoose | Database Modeling |
| JWT | Authentication |
| bcrypt | Password Hashing |
| Nodemailer | Email / OTP Verification |
| JavaScript | Application Logic |
| CSS  / Tailwind | UI Styling |

## 📂 Project Architecture


Event-Management-System/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── services/
│   │   └── App.jsx
│   └── package.json
│
├── server/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── config/
│   ├── utils/
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md
