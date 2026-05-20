require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 5000;
const JWT_SECRET = process.env.JWT_SECRET;

// db setup
const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('db error', err);
    } else {
        console.log('Connected to SQLite database');
        
        // create tables if they arent there
        db.serialize(() => {
            db.run(`CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE,
                password_hash TEXT,
                role TEXT DEFAULT 'user'
            )`);

            // seed admin user so we don't have to keep registering it
            db.get(`SELECT * FROM users WHERE username = ?`, ['admin'], async (err, row) => {
                if (!row) {
                    const hashedPassword = await bcrypt.hash('admin', 10);
                    db.run(`INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)`, ['admin', hashedPassword, 'admin']);
                }
            });
            
            db.run(`CREATE TABLE IF NOT EXISTS expenses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                userId INTEGER,
                description TEXT,
                amount REAL,
                category TEXT,
                type TEXT,
                date TEXT DEFAULT CURRENT_TIMESTAMP
            )`);

            db.run(`CREATE TABLE IF NOT EXISTS activities (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                userId INTEGER,
                action TEXT,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
            )`);
        });
    }
});

// jwt verification middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (token == null) return res.status(401).json({ message: "No token provided" });
    
    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ message: "Invalid token" });
        req.user = user;
        next();
    });
};

// block regular users from admin stuff
const isAdmin = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
    }
    next();
};

// auth endpoints
app.post('/api/auth/register', async (req, res) => {
    const { username, password } = req.body;
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // if they choose admin as username, make them admin for convenience
        const role = username.toLowerCase() === 'admin' ? 'admin' : 'user';

        db.run(
            `INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)`,
            [username, hashedPassword, role],
            function(err) {
                if (err) {
                    return res.status(500).json({ message: "Error registering user" });
                }
                const userId = this.lastID;
                db.run(`INSERT INTO activities (userId, action) VALUES (?, ?)`, [userId, 'REGISTER']);
                res.status(201).json({ message: "User registered successfully" });
            }
        );
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;
    db.get(`SELECT * FROM users WHERE username = ?`, [username], async (err, user) => {
        if (err) return res.status(500).json({ message: "Database error" });
        if (!user) return res.status(400).json({ message: "User not found" });
        
        const validPassword = await bcrypt.compare(password, user.password_hash);
        if (!validPassword) return res.status(401).json({ message: "Invalid credentials" });
        
        const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET);
        
        db.run(`INSERT INTO activities (userId, action) VALUES (?, ?)`, [user.id, 'LOGIN']);
        
        res.json({
            token,
            user: { id: user.id, username: user.username, role: user.role }
        });
    });
});

app.post('/api/auth/logout', authenticateToken, (req, res) => {
    db.run(`INSERT INTO activities (userId, action) VALUES (?, ?)`, [req.user.id, 'LOGOUT']);
    res.json({ message: "Logged out successfully" });
});

// admin panel endpoints
app.get('/api/admin/users', authenticateToken, isAdmin, (req, res) => {
    db.all(`SELECT id, username, role FROM users`, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ message: "Database read error" });
        }
        res.json(rows);
    });
});

app.delete('/api/admin/users/:id', authenticateToken, isAdmin, (req, res) => {
    db.run(`DELETE FROM users WHERE id = ?`, [req.params.id], function(err) {
        if (err) {
            return res.status(500).json({ message: "Database delete error" });
        }
        res.json({ message: "User deleted successfully" });
    });
});

app.get('/api/admin/activities', authenticateToken, isAdmin, (req, res) => {
    db.all(`SELECT * FROM activities ORDER BY timestamp DESC`, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ message: "Database read error" });
        }
        res.json(rows);
    });
});

// expense endpoints
app.get('/api/transactions', authenticateToken, (req, res) => {
    db.all(`SELECT * FROM expenses WHERE userId = ? ORDER BY date DESC`, [req.user.id], (err, rows) => {
        if (err) {
            return res.status(500).json({ message: "Database read error" });
        }
        res.json(rows);
    });
});

app.post('/api/transactions', authenticateToken, (req, res) => {
    const { description, amount, category, type, date } = req.body;
    const userId = req.user.id;
    
    if (amount <= 0) return res.status(400).json({ message: "Amount must be greater than 0" });
    
    db.run(
        `INSERT INTO expenses (userId, description, amount, category, type, date) VALUES (?, ?, ?, ?, ?, ?)`,
        [userId, description, amount, category, type, date],
        function(err) {
            if (err) {
                return res.status(500).json({ message: "Database write error" });
            }
            const expenseId = this.lastID;
            
            db.run(`INSERT INTO activities (userId, action) VALUES (?, ?)`, [userId, 'CREATE_EXPENSE']);
            
            res.status(201).json({
                id: expenseId,
                userId,
                description,
                amount,
                category,
                type,
                date
            });
        }
    );
});

app.put('/api/transactions/:id', authenticateToken, (req, res) => {
    const { description, amount, category, type, date } = req.body;
    const userId = req.user.id;
    
    if (amount <= 0) return res.status(400).json({ message: "Amount must be greater than 0" });
    
    db.run(
        `UPDATE expenses SET description = ?, amount = ?, category = ?, type = ?, date = ? WHERE id = ? AND userId = ?`,
        [description, amount, category, type, date, req.params.id, userId],
        function(err) {
            if (err) {
                return res.status(500).json({ message: "Database update error" });
            }
            if (this.changes === 0) {
                return res.status(404).json({ message: "Not found or not authorized" });
            }
            
            db.run(`INSERT INTO activities (userId, action) VALUES (?, ?)`, [userId, 'UPDATE_EXPENSE']);
            
            db.get(`SELECT * FROM expenses WHERE id = ?`, [req.params.id], (err, row) => {
                if (err) {
                    return res.status(500).json({ message: "Error fetching updated transaction" });
                }
                res.json(row);
            });
        }
    );
});

app.delete('/api/transactions/:id', authenticateToken, (req, res) => {
    const userId = req.user.id;
    
    db.run(`DELETE FROM expenses WHERE id = ? AND userId = ?`, [req.params.id, userId], function(err) {
        if (err) {
            return res.status(500).json({ message: "Database delete error" });
        }
        if (this.changes === 0) {
            return res.status(404).json({ message: "Not found or not authorized" });
        }
        
        db.run(`INSERT INTO activities (userId, action) VALUES (?, ?)`, [userId, 'DELETE_EXPENSE']);
        
        res.json({ message: "Deleted successfully" });
    });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});