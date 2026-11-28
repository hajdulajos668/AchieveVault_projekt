require('dotenv').config();
const express = require('express');
const db = require('./db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());

//lekérdezés gyak string/json
app.get('/', (req, res) => {
	res.send('HELLO SERVER!');
	//res.json({ message: 'Server is running succesfully', sender: 'Lajos' });
});

//Minden game lekérdezés
app.get('/api/games', async (req, res) => {
	try {
		const [rows] = await db.query('SELECT * FROM games');
		res.json(rows);
	} catch (error) {
		console.error(error);
		res.status(500).json({ error: 'Database error' });
	}
});

// REGISZTRÁCIÓ
app.post('/api/register', async (req, res) => {
	const { username, email, password } = req.body;

	if (!username || !email || !password) {
		return res.status(400).json({ error: 'Minden mező kitöltése kötelező.' });
	}

	if (password.length < 6) {
		return res
			.status(400)
			.json({ error: 'A jelszónak legalább 6 karakter hosszúnak kell lennie.' });
	}

	try {
		const [results] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
		if (results.length > 0) {
			return res.status(409).json({ error: 'This email is already in use!' });
		}
		const saltRounds = 10;
		const passwordHash = await bcrypt.hash(password, saltRounds);

		const [result] = await db.query(
			'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
			[username, email, passwordHash],
		);

		res.status(201).json({
			message: 'Profile successfully created!',
			user: {
				id: result.insertId,
				username: username.trim(),
				email: email.trim(),
			},
		});
	} catch (error) {
		if (error.code === 'ER_DUP_ENTRY') {
			return res.status(409).json({
				error: 'Email or username is already in use.',
			});
		}
		console.error(error);
		res.status(500).json({ error: 'Database error during registering.' });
	}
});

// BEJELENTKEZÉS
app.post('/api/login', async (req, res) => {
	const { email, password } = req.body;

	if (!email || !password) {
		return res.status(400).json({ error: 'Email and passwordd required.' });
	}

	try {
		const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email.trim()]);

		if (rows.length === 0) {
			return res.status(401).json({ error: 'Wrong email or password.' });
		}

		const user = rows[0];
		const isPasswordValid = await bcrypt.compare(password, user.password_hash);

		if (!isPasswordValid) {
			return res.status(401).json({ error: 'Wrong email or password.' });
		}

		const token = jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET, {
			expiresIn: '7d',
		});

		res.json({
			token,
			user: {
				id: user.id,
				username: user.username,
				email: user.email,
			},
		});
	} catch (error) {
		console.error(error);
		res.status(500).json({ error: 'Database error durig login.' });
	}
});

// Server start
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
	console.log(`Server running on http://localhost:${PORT}`);
});
