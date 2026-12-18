# Personal Portfolio
**A full-stack portfolio management system built using Next.js, MongoDB Atlas, Cloudinary, and Tailwind CSS.**

## Features
- User Authentication
- Profile Management
- About Section Management
- Project Management (CRUD)
- Skills Management (CRUD)
- Project categories in code (`PROJECT_CATEGORIES` in `app/page.js`)
- Contact Management
- Notification System
- Activity Tracking
- Cloudinary Image Upload & Management
- Search & Filter Projects
- Search & Filter Skills
- Responsive Design
- Loading Indicators
- Empty State Handling
- Toast Notifications


## Installation Guide

### Prerequisites

- Node.js (v18 or later)
- npm
- MongoDB Atlas Account
- Cloudinary Account
- Git

### Clone Repository

```bash
git clone https://github.com/Arham1033/personal_portfolio.git
```

### Navigate to Project

```bash
cd personal_portfolio
```

### Install Dependencies

```bash
npm install
```

### Configure Environment Variables

Create a `.env` file and add the following:

See `.env.example` for the full list. Required:

```env
MONGODB_URI=your_mongodb_connection_string
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
OWNER_EMAIL=you@example.com
OWNER_PASSWORD=choose-a-strong-password
SESSION_SECRET=a-long-random-string-16-plus-characters
```

### Admin login (/admin)

- Log in with `OWNER_EMAIL` + `OWNER_PASSWORD` from `.env`. On first login
  the owner account is created in MongoDB automatically (later logins repair
  the stored password if `OWNER_PASSWORD` changed).
- `SESSION_SECRET` is **not** the login password — it only signs the login
  cookie. Generate one with:
  `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
- Alternative without `OWNER_PASSWORD`: create the account manually with
  `node --env-file=.env scripts/create-owner.mjs "Your Name" you@example.com "your-password"`
- On Vercel, add the same variables in Settings → Environment Variables
  and redeploy after changing them.

### Start Development Server

```bash
npm run dev
```

Visit:

```
http://localhost:3000
```

## Database Design
```text
abouts
contacts
notifications
projects
skills
users
```

## Folder Structure
```text
 portfolio/
 │
 ├── app/
 │   ├── about/
 │   ├── api/
 │   ├── content/
 │   ├── login/
 │   └── preview/
 │   └── profile/
 │   └── register/
 │   └── page.js
 │   └── layout.js
 │
 ├── components/
 │
 ├── context/
 │
 ├── lib/
 │
 ├── models/
 │
 ├── public/
 │
 ├── .env
 │
 ├── package.json
```

## API Documentation

## API Documentation

| Endpoint                 | Method | Description |
|--------------------------|--------|-------------|
| /api/register            | POST   | Register a new user |
| /api/login               | POST   | Authenticate user |
| /api/user/update         | PUT    | Update user profile and password |
| /api/user/stats/:id      | GET    | Retrieve user statistics |
| /api/user/view           | POST   | Increment profile view count |
| /api/projects            | GET    | Retrieve all projects |
| /api/projects            | POST   | Add a new project |
| /api/projects/:id        | PUT    | Update a project |
| /api/projects/:id        | DELETE | Delete a project |
| /api/skills              | GET    | Retrieve all skills |
| /api/skills              | POST   | Add a new skill |
| /api/skills/:id          | PUT    | Update a skill |
| /api/skills/:id          | DELETE | Delete a skill |
| /api/about               | GET    | Retrieve all About sections |
| /api/about               | POST   | Add a new About section |
| /api/about/:id           | PUT    | Update an About section |
| /api/about/:id           | DELETE | Delete an About section |
| /api/contact             | GET    | Retrieve contact information |
| /api/contact             | POST   | Update contact information |
| /api/notifications       | GET    | Retrieve notifications |
| /api/notifications       | POST   | Create a notification |


## Deployment Links

### Live Application
https://personal-portfolio.vercel.app

### GitHub Repository
https://github.com/Arham1033/personal_portfolio


## Technologies Used

- Next.js 16.2.7
- JavaScript (ES6+)
- MongoDB Atlas
- Mongoose
- JWT Authentication
- bcrypt.js
- Tailwind CSS
- HTML5
- CSS3
- Vercel
- Git
- GitHub
- REST API
- Context API
- React Hot Toast


## Author
- Muhammad Arham
- Codiora Software House
- Full Stack Web Development
- July 12, 2026


## License
This project is for educational and portfolio purposes.
### Editing contact info & categories (admin)
- Log in at `/admin`, open `/contact`: an "Edit contact info" panel appears.
  Phone, email, location, YouTube/Instagram/TikTok/GitHub/LinkedIn links and
  the note are all editable there; the WhatsApp "Call me" link follows the
  saved phone number automatically.
- Categories: project categories are NOT stored in MongoDB. They are the
  `PROJECT_CATEGORIES` list in `app/page.js` — edit that list in code and
  redeploy to add or rename a category. The project dropdown and category
  filter both read from it. (The old `categories` collection can be dropped.)
