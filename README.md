Instagram Clone – Full Stack Application

A full-stack social media application inspired by Instagram, built using Next.js and TypeScript. The project focuses on clean architecture, separation of concerns, and scalable frontend–backend interaction.

Project Overview

This application supports user authentication, post creation, likes, comments, and follow/unfollow functionality. It is structured as a single Next.js project with clearly separated frontend and backend layers to ensure maintainability and clarity.

The project is suitable for learning, portfolio presentation, and technical interviews.

Project Structure
Backend (/backend)

Contains all server-side logic, authentication, and data handling.

backend/
├── auth/
│ └── auth-utils.ts – Authentication and token utilities
├── database/
│ └── data-store.ts – In-memory data store (demo purpose)
├── services/
│ ├── auth-service.ts – Authentication business logic
│ ├── post-service.ts – Post creation, likes, comments
│ └── user-service.ts – User profiles and follow system
└── types/
└── index.ts – Shared TypeScript types

Frontend (/frontend)

Contains reusable UI components and client-side state management.

frontend/
├── components/
│ ├── header.tsx
│ ├── post-card.tsx
│ └── create-post-dialog.tsx
├── contexts/
│ └── auth-context.tsx
└── lib/
└── utils.ts

API Routes (/app/api)

REST-style API endpoints implemented using the Next.js App Router.

app/api/
├── auth/
│ ├── login
│ ├── signup
│ └── logout
├── posts/
│ └── [id]/
└── users/
└── [id]/

Pages (/app)

Application pages and routing.

app/
├── page.tsx – Home feed
├── login/
├── signup/
├── explore/
├── profile/[id]/
└── post/[id]/

Features
Authentication

User signup and login

Protected routes

Client-side session handling

Posts & Interactions

Create posts with captions

Like and unlike posts

Comment on posts

Feed based on followed users

User Profiles

Public profile pages

Follow and unfollow users

Profile statistics (posts, followers, following)

Live Updates

Periodic polling to reflect likes, comments, and follow changes across users

Tech Stack
Frontend

Next.js (App Router)

React

TypeScript

Tailwind CSS

shadcn/ui

Lucide Icons

Backend

Next.js API Routes

In-memory data store (for demonstration)

TypeScript

Getting Started

Install dependencies:
npm install

Start development server:
npm run dev

Open the application in your browser:
http://localhost:3000

Notes

This project uses an in-memory data store for simplicity.

It is intended for demonstration, learning, and interviews.

The architecture allows easy migration to a real database and external services.

Possible Improvements

Replace in-memory storage with a database (PostgreSQL or MongoDB)

Add WebSockets for real-time updates

Integrate image storage (Cloudinary or AWS S3)

Implement notifications and messaging

Add search and discovery features

License

MIT