const db = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const createAccount = async (req, res) => {
    const { first_name, last_name, username, phone_number, password } = req.body;

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const sql = 'INSERT INTO users (first_name, last_name, username, phone_number, password_hash) VALUES (?, ?, ?, ?, ?)';
        
        db.query(sql, [first_name, last_name, username, phone_number, hashedPassword], (err, result) => {
            if (err) return res.status(500).json({ error: 'Registration failed', err });
            return res.status(201).json({ message: 'Account created successfully' });
        });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};

const login = (req, res) => {
    const { username, password } = req.body;

    const sql = 'SELECT * FROM users WHERE username = ?';
    db.query(sql, [username], async (err, results) => {
        if (err || results.length === 0) {
            return res.status(401).json({ error: 'Invalid username or password' });
        }

        const user = results[0];

        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid username or password' });
        }

        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
            expiresIn: process.env.JWT_EXPIRES_IN
        });

        res.json({ 
            message: 'Login successful', 
            token: token,
            user: {
                id: user.id,
                first_name: user.first_name,
                last_name: user.last_name,
                username: user.username,
                phone_number: user.phone_number
            }
        });
    });
};

module.exports = { createAccount, login };