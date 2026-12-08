# ClientPortal - Client Portal System (CRM)

Frontend-only web app for the Free Web Development Internship, Task WD-CRM-006.
Built by Dhikshitha S.V (Student ID: DAS015423).

## Features
**Client:** personal dashboard (notifications, quick actions, recent activity), profile management, project tracking with milestones and deliverables, document center (upload and download), support tickets, invoice viewing and payment history, messages with the account manager, login / register.

**Admin:** analytics dashboard, client management, project management (add projects, tick milestones), document upload for clients, ticket management (Open / In Progress / Resolved), invoice generation, replies to client messages.

**Bonus:** dark mode toggle, responsive layout with sidebar and hamburger menu.

## Tech
HTML5, CSS3, JavaScript. No database: data is kept in JavaScript objects and saved in localStorage.
Colors: Blue #0EA5E9, White #FFFFFF, Light Gray #F4F9FD.

## Demo accounts
- Client: client@demo.com / demo123
- Admin: admin@portal.com / Portal#Admin26
- Or create a new client account from the login page.

## Pages (separate files)
`index.html` = login / register page. After login: `dashboard.html`, `profile.html` (client), `projects.html`, `documents.html`, `tickets.html`, `invoices.html`, `messages.html`, `clients.html` (admin). All pages share `style.css` and `script.js`.

## Run
Keep all files in one folder and open `index.html` in a browser.

## Live demo
Add your GitHub Pages / Netlify / Vercel link here.
