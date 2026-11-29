require('dotenv').config();
const express = require('express');
const db = require('./db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());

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

//Regisztráció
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

//Bejelentkezés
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

const verifyToken = (req, res, next) => {
	const authHeader = req.headers['authorization'];
	const token = authHeader && authHeader.split(' ')[1];

	if (!token) {
		return res.status(401).json({ error: 'Hiányzó hitelesítési token. Jelentkezz be!' });
	}

	jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
		if (err) {
			return res.status(403).json({ error: 'Érvénytelen vagy lejárt token.' });
		}
		req.user = decoded;
		next();
	});
};

//Bejelentkezett felhasználó megszerzett achievement ID-jainak lekérése
app.get('/api/user/achievements', verifyToken, async (req, res) => {
	const userId = req.user.id;

	try {
		const [rows] = await db.query(
			'SELECT achievement_id FROM user_achievements WHERE user_id = ?',
			[userId],
		);

		const unlockedIds = rows.map((row) => Number(row.achievement_id));
		res.json(unlockedIds);
	} catch (error) {
		console.error(error);
		res.status(500).json({
			error: 'Nem sikerült lekérni a megszerzett achievementeket.',
		});
	}
});

//Achievement kipipálása
app.post('/api/achievements/:achievementId/toggle', verifyToken, async (req, res) => {
	const userId = req.user.id;
	const { achievementId } = req.params;

	try {
		const [existing] = await db.query(
			'SELECT * FROM user_achievements WHERE user_id = ? AND achievement_id = ?',
			[userId, achievementId],
		);

		if (existing.length > 0) {
			await db.query('DELETE FROM user_achievements WHERE user_id = ? AND achievement_id = ?', [
				userId,
				achievementId,
			]);
			return res.json({
				achievementId: Number(achievementId),
				unlocked: false,
				message: 'Achievement visszavonva.',
			});
		} else {
			await db.query('INSERT INTO user_achievements (user_id, achievement_id) VALUES (?, ?)', [
				userId,
				achievementId,
			]);
			return res.status(201).json({
				achievementId: Number(achievementId),
				unlocked: true,
				message: 'Achievement megszerezve!',
			});
		}
	} catch (error) {
		if (error.code === 'ER_NO_REFERENCED_ROW_2') {
			return res.status(404).json({ error: 'A megadott achievement nem létezik.' });
		}
		console.error(error);
		res.status(500).json({ error: 'Adatbázis hiba történt a mentés során.' });
	}
});

// Adott játék achievementetk lekérése
app.get('/api/games/:id', async (req, res) => {
	const { id } = req.params;

	try {
		const [gameRows] = await db.query('SELECT * FROM games WHERE id = ?', [id]);

		if (gameRows.length === 0) {
			return res.status(404).json({ error: 'A keresett játék nem található.' });
		}

		const [achievementRows] = await db.query(
			'SELECT * FROM achievements WHERE game_id = ? ORDER BY id ASC',
			[id],
		);

		res.json({
			game: gameRows[0],
			achievements: achievementRows,
		});
	} catch (error) {
		console.error(error);
		res.status(500).json({
			error: 'Adatbázis hiba történt a játék adatainak lekérésekor.',
		});
	}
});

//Felhasználó profil és megszerzett achievementek
app.get('/api/user/profile', verifyToken, async (req, res) => {
	const userId = req.user.id;

	try {
		//Felhasználó alapadatai
		const [userRows] = await db.query('SELECT id, username, email FROM users WHERE id = ?', [
			userId,
		]);

		if (userRows.length === 0) {
			return res.status(404).json({ error: 'A felhasználó nem található.' });
		}

		//Játékonkénti haladás (összes vs. megszerzett achievement)
		const [gamesProgress] = await db.query(
			`SELECT 
				g.id,
				g.title,
				g.cover_image_url,
				g.release_year,
				COUNT(a.id) AS total_achievements,
				COUNT(ua.achievement_id) AS unlocked_achievements
			FROM games g
			LEFT JOIN achievements a ON a.game_id = g.id
			LEFT JOIN user_achievements ua ON ua.achievement_id = a.id AND ua.user_id = ?
			GROUP BY g.id, g.title, g.cover_image_url, g.release_year
			ORDER BY g.title ASC`,
			[userId],
		);

		//Összes megszerzett achievement részletei
		const [unlockedAchievements] = await db.query(
			`SELECT 
				a.id,
				a.title,
				a.description,
				a.icon_url,
				g.id AS game_id,
				g.title AS game_title
			FROM user_achievements ua
			INNER JOIN achievements a ON ua.achievement_id = a.id
			INNER JOIN games g ON a.game_id = g.id
			WHERE ua.user_id = ?
			ORDER BY g.title ASC, a.id ASC`,
			[userId],
		);

		res.json({
			user: userRows[0],
			gamesProgress,
			unlockedAchievements,
		});
	} catch (error) {
		console.error(error);
		res.status(500).json({
			error: 'Adatbázis hiba történt a profiladatok lekérésekor.',
		});
	}
});

// Server start
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
	console.log(`Server running on http://localhost:${PORT}`);
});
