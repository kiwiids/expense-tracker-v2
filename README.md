# Expense Tracker Web App (Assignment 2)

## 1. Problem Summary
Entering expenses into budgeting apps is usually super annoying because you have to fill out long forms with multiple fields. To make it way quicker, I built a smart single text input that parses the amount and category dynamically from what you type (like "$15 for lunch today"). This makes adding transactions extremely fast.

For this second assignment, I also added full user registration and login, password hashing for security, a search bar to filter transactions, and an admin view with activity logs so you can audit what users are doing.

## 2. Technical Stack
I built this project using a decoupled stack:
* **Frontend**: Built with React.js using Tailwind CSS for clean styling. I structured it as a single-page application (SPA) so it dynamically rewrites pages rather than reloading them from a server.
* **Backend**: Node.js with Express.js that acts as the API server.
* **Database**: I used SQLite to save all user, expense, and activity log data locally inside a single database file.

## 3. Features
* **Smart Natural Language Input**: You can type normal sentences like "$12 for coffee" and it parses out the amount, figures out the category, and cleans up the description for you.
* **User Authentication**: Secure register and login views. It hashes passwords using bcrypt and keeps you logged in with JWT auth tokens.
* **Activity Auditing**: The backend automatically tracks logins, logouts, and all transaction updates or deletions to log user history.
* **Admin Dashboard**: If you log in as an admin, you can see a list of all registered accounts (with the option to delete them) and look at the live activity log feed.
* **Live Search**: You can filter transactions in real time as you type.
* **Weekly Spend Chart**: The dashboard shows a simple visual bar chart representing the last 7 days of actual transactions.
* **Theme Toggle**: Easy dark and light mode toggle.

## 4. How to Run

1. **Start the Backend**:
   Navigate to the `server/` directory and run:
   ```bash
   npm install
   node server.js
   ```
   The backend will run on `http://localhost:5000` and automatically create the SQLite database file if it is not there.

2. **Start the Frontend**:
   Go to the root directory and run:
   ```bash
   npm install
   npm run dev
   ```
   Open the browser at the local URL (usually `http://localhost:5173`).

3. **Admin Account Setup**:
   On startup, the backend automatically seeds a default admin account. You can log in using:
   - **Username**: `admin`
   - **Password**: `admin`

## 5. Folder Structure
```text
Website Assignment/
├── package.json               # Frontend dependencies and scripts
├── vite.config.js             # Vite config
├── tailwind.config.js         # Tailwind settings
├── index.html                 # Main HTML entry point
├── src/
│   ├── App.jsx                # Main orchestrator component
│   ├── main.jsx               # React app mount
│   ├── index.css              # Tailwind imports
│   └── components/            # Extracted UI components
│       ├── Auth.jsx           # Handles login and sign up
│       ├── AdminPanel.jsx     # Handles user deletion and logs
│       ├── Dashboard.jsx      # Summary totals and spend chart
│       ├── SmartInput.jsx     # Natural language parsing bar
│       └── TransactionList.jsx# Lists transactions with inline editing
└── server/
    ├── package.json           # Backend dependencies
    ├── server.js              # Express API server
    └── database.sqlite        # SQLite local database file
```

## 6. Challenges Overcome
When I first started, I used a remote MongoDB Atlas database. But the university wifi blocked the connection because of firewall rules, and I kept getting 'ECONNREFUSED' errors. I realized the marker might have similar problems on their network. So I decided to rewrite the backend to use SQLite. It saves everything locally to a single database file, which completely bypassed all network restrictions and made it super simple to run anywhere.