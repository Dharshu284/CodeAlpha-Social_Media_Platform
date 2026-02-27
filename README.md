# MiniConnect – Social Media Platform

MiniConnect is a modern, responsive social media platform built with Node.js, Express, MongoDB, and Vanilla JavaScript.

## Features
- **Authentication**: User registration and login with JWT.
- **Feed**: View global posts or filter to only those you follow.
- **Search**: Find other users by username with real-time results.
- **Posts**: Create, edit, and delete text-based posts.
- **Likes**: Like and unlike posts.
- **Comments**: Add comments to posts.
- **Profiles**: View and edit user profiles with bio and profile picture.
- **Social**: Follow and unfollow other users.
- **UI UX**: Mobile-friendly design with loading spinners and notification toasts.

## Tech Stack
- **Frontend**: HTML5, CSS3, JavaScript (ES6+).
- **Backend**: Node.js, Express.js.
- **Database**: MongoDB.
- **Auth**: JWT (JSON Web Tokens), Bcrypt.js.

## Setup Instructions

### Prerequisites
- Node.js installed.
- MongoDB installed and running locally.

### Backend Setup
1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file (one has been provided with defaults):
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/miniconnect
   JWT_SECRET=supersecretkey123
   ```
4. Start the server:
   ```bash
   npm run dev
   ```
5. (Optional) Seed dummy data:
   ```bash
   npm run seed
   ```

### Frontend Setup
1. Simply open `frontend/index.html` in your browser.
2. (Optional) Use a "Live Server" extension in VS Code for a better experience.

## Project Structure
```text
/backend
  /controllers - Business logic
  /models      - Database schemas
  /routes      - API endpoints
  server.js    - Entry point
/frontend
  /css         - Styles
  /js          - Logic
  index.html   - Home/Feed
  login.html   - Auth
  register.html
  profile.html - User page
```
