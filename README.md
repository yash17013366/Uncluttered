<div align="center">

# 🚀 Uncluttered

### Lightweight Student Project Management Platform

[![React](https://img.shields.io/badge/React-19-blue?logo=react)]()
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)]()
[![Node.js](https://img.shields.io/badge/Node.js-Express-green?logo=node.js)]()
[![MongoDB](https://img.shields.io/badge/MongoDB-Database-green?logo=mongodb)]()
[![JWT](https://img.shields.io/badge/Auth-JWT-orange)]()
[![License](https://img.shields.io/badge/License-MIT-purple)]()

**A lightweight, analytics-driven project management platform built specifically for students, academic teams, clubs, and small development groups.**

</div>

---

## 📖 Overview

Uncluttered is a modern task and project management platform inspired by Jira but designed specifically for students and small teams.

Traditional project management platforms often overwhelm users with enterprise-focused features, steep learning curves, and unnecessary complexity.

Uncluttered focuses on what student teams actually need:

✅ Project Management  
✅ Task Tracking  
✅ Team Collaboration  
✅ Progress Monitoring  
✅ Analytics & Reporting  
✅ Performance Insights

All within a clean and intuitive interface.

---

## 🎯 Problem Statement

Existing project management tools such as Jira are often too complex, expensive, and difficult to adopt for students and small academic teams.

Students need a solution that allows them to:

- Organize projects efficiently
- Track tasks and issues
- Collaborate with teammates
- Monitor project progress
- Evaluate team contributions

without enterprise-level overhead.

**Uncluttered bridges this gap by delivering a simple yet powerful project management experience with built-in analytics and reporting.**

---

## ✨ Key Features

| Category | Features |
|-----------|------------|
| 🔐 Authentication | JWT Authentication, Secure Login & Registration |
| 📁 Projects | Create Projects, Team Management, Role Assignment |
| 📝 Issue Tracking | Tasks, Bugs, Stories, Priorities, Status Workflow |
| 👥 Collaboration | Comments, Discussions, File Attachments |
| 🔎 Search | Advanced Search & Saved Filters |
| 📊 Analytics | Interactive Dashboards & Reports |
| 📈 Performance Insights | Workload Analysis & Contributor Tracking |
| 🌙 User Experience | Responsive UI, Dark Mode, Clean Interface |

---

## 🏗️ System Architecture

```text
┌─────────────────────────────┐
│      React + TypeScript     │
│     Vite + Tailwind CSS     │
└──────────────┬──────────────┘
               │
               ▼
┌─────────────────────────────┐
│      Node.js + Express      │
│        REST API Layer       │
└──────────────┬──────────────┘
               │
               ▼
┌─────────────────────────────┐
│      MongoDB + Mongoose     │
│        Database Layer       │
└─────────────────────────────┘
```

---

## 📊 Analytics & Reporting

One of Uncluttered's standout features is its Business Intelligence inspired reporting system.

The Reports Module transforms project activity into meaningful insights for:

- 👨‍💼 Team Leads
- 👩‍🏫 Faculty Mentors
- 📋 Coordinators
- 👨‍💻 Contributors

---

### 🏆 Contributor Leaderboard

Track:

- Issues Resolved
- Resolution Speed
- Comment Activity
- Weekly Performance Trends

Provides:

- Top Performer Identification
- Team Ranking
- Contributor Comparison

---

### 📈 Project Charts

Visualize:

- Weekly Throughput
- Created vs Resolved Issues
- Sprint Progress
- Burndown Tracking

Answers questions like:

- Are we meeting sprint goals?
- Are issues being resolved efficiently?
- Is the workload increasing?

---

### 📉 Performance Trends

Monitor:

- Monthly Efficiency Scores
- Historical Performance
- Team Target Comparison
- Growth & Decline Trends

---

### 👥 Team Overview

Analyze:

- Workload Distribution
- Task Status Breakdown
- Issue Type Distribution
- Team Balance

Identify:

- Overloaded Contributors
- Bottlenecks
- Uneven Work Distribution

---

### ⭐ Employee Performance Appraisals

Evaluate contributors using:

- Efficiency
- Speed
- Quality
- Engagement
- Consistency

Includes:

- Radar Chart Analysis
- Historical Trends
- Performance Categories
- Monthly Score Tracking

---

## 🎯 Why Uncluttered?

### Benefits

✅ Easy to Learn

✅ Student Friendly

✅ Modern User Interface

✅ Data-Driven Insights

✅ Better Team Accountability

✅ Faster Team Adoption

✅ Faculty-Friendly Reporting

✅ Lightweight Alternative to Jira

---

## 🛠️ Technical Highlights

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- React Big Calendar
- Recharts
- Lucide React

### Backend

- Node.js
- Express.js
- TypeScript
- MongoDB
- Mongoose

### Security

- JWT Authentication
- bcrypt Password Hashing
- Helmet Security Middleware
- Rate Limiting
- Input Validation
- XSS Protection

---

## 📂 Project Structure

```text
Uncluttered
│
├── backend
│   ├── controllers
│   ├── middleware
│   ├── models
│   ├── routes
│   └── services
│
├── frontend
│   ├── api
│   ├── pages
│   ├── components
│   ├── hooks
│   └── utils
│
└── README.md
```

---

## 💻 Technology Stack

| Layer | Technologies |
|---------|-------------|
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| Backend | Node.js, Express.js, TypeScript |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| Charts | Recharts |
| Deployment | Render, Railway, Vercel |

---

## 🚀 Setup & Installation

### Prerequisites

- Node.js (Latest LTS)
- MongoDB

---

### Backend Setup

```bash
cd backend
npm install
```

Create `.env`

```env
PORT=4000
MONGO_URI=mongodb://127.0.0.1:27017/uncluttered
JWT_SECRET=your-secret-key
CORS_ORIGIN=http://localhost:5173
```

Run Backend

```bash
npm run dev
```

Backend URL:

```text
http://localhost:4000
```

---

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

---

## 🔌 API Overview

### Authentication

```text
/auth/register
/auth/login
/auth/me
```

### Users

```text
/ users
/ users/:id
/ users/search/email
```

### Projects

```text
/ projects
/ projects/:id
/ projects/:id/members
```

### Issues

```text
/ projects/:id/issues
/ issues/:id
/ issues/:id/status
/ issues/:id/assignee
/ issues/:id/comments
/ issues/timeline
```

### Reports

```text
/ reports/summary
/ reports/throughput
```

---

## 👥 Intended Users

### 👨‍🎓 Students

- Assignment Management
- Group Projects
- Sprint Planning

### 👨‍💼 Team Leads

- Task Assignment
- Progress Monitoring
- Workload Management

### 👩‍🏫 Faculty & Mentors

- Team Evaluation
- Contribution Tracking
- Performance Analysis

---

## 📊 Project Metrics

Built Using:

- ⚛️ React + TypeScript Frontend
- 🚀 Node.js + Express Backend
- 🍃 MongoDB Database
- 🔐 JWT Authentication
- 📡 REST APIs
- 📊 Interactive Reporting Dashboard
- 👥 Team Management System
- 📈 Business Intelligence Inspired Analytics
- 🎯 Role-Based Collaboration

---

## 🔮 Future Enhancements

- Real-Time Notifications
- WebSocket Collaboration
- AI Task Recommendations
- Predictive Sprint Analytics
- Mobile Application
- Calendar Synchronization
- Faculty Review Workflows
- Automated Report Generation

---

## 🌟 About

**Uncluttered** is a lightweight, modern, and analytics-driven project management platform that empowers students and academic teams to collaborate efficiently without the complexity of enterprise software.

By combining intuitive task management with Business Intelligence-inspired reporting, Uncluttered helps teams stay organized, productive, and data-driven.

---

<div align="center">

### ⭐ If you like this project, consider giving it a star!

Made by Yash Gaikwad and Purva Jadhav under the guidance and mentorship of Prof Aparna Torade


</div>
