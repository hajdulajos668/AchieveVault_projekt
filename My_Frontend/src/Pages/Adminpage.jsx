import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';

function Adminpage() {
	const navigate = useNavigate();

	const [activeTab, setActiveTab] = useState('games');
	const [games, setGames] = useState([]);
	const [selectedGameId, setSelectedGameId] = useState('');
	const [achievements, setAchievements] = useState([]);

	const [loading, setLoading] = useState(true);
	const [submitting, setSubmitting] = useState(false);
	const [successMsg, setSuccessMsg] = useState(null);
	const [errorMsg, setErrorMsg] = useState(null);

	const [gameForm, setGameForm] = useState({
		title: '',
		release_year: '',
		cover_image_url: '',
		description: '',
	});

	const [achForm, setAchForm] = useState({
		title: '',
		icon_url: '',
		description: '',
	});

	// Admin jogosultság ellenőrzése
	useEffect(() => {
		const token = localStorage.getItem('token');
		const storedUser = JSON.parse(localStorage.getItem('user') || 'null');

		if (!token || !storedUser?.is_admin) {
			navigate('/');
			return;
		}

		fetchGames();
	}, [navigate]);

	useEffect(() => {
		if (!selectedGameId) {
			setAchievements([]);
			return;
		}

		const fetchGameAchievements = async () => {
			try {
				const res = await api.get(`/api/games/${selectedGameId}`);
				setAchievements(res.data.achievements || []);
			} catch (err) {
				console.error('Something went wrong when loading achievements:', err);
			}
		};

		fetchGameAchievements();
	}, [selectedGameId]);

	const fetchGames = async () => {
		setLoading(true);
		try {
			const res = await api.get('/api/games');
			setGames(res.data);
			if (res.data.length > 0 && !selectedGameId) {
				setSelectedGameId(String(res.data[0].id));
			}
		} catch (err) {
			setErrorMsg('Something went wrong when loading the list of games.');
		} finally {
			setLoading(false);
		}
	};

	const clearMessages = () => {
		setSuccessMsg(null);
		setErrorMsg(null);
	};

	// Új játék mentése
	const handleAddGame = async (e) => {
		e.preventDefault();
		clearMessages();
		setSubmitting(true);

		try {
			const payload = {
				title: gameForm.title.trim(),
				release_year: gameForm.release_year ? Number(gameForm.release_year) : null,
				cover_image_url: gameForm.cover_image_url.trim() || null,
				description: gameForm.description.trim() || null,
			};

			const res = await api.post('/api/games', payload);
			setSuccessMsg(res.data.message || 'Game successfully added!');
			setGameForm({
				title: '',
				release_year: '',
				cover_image_url: '',
				description: '',
			});
			await fetchGames();
		} catch (err) {
			setErrorMsg(err.response?.data?.error || 'Something went wrong when adding a game.');
		} finally {
			setSubmitting(false);
		}
	};

	// Játék törlése
	const handleDeleteGame = async (gameId, gameTitle) => {
		if (
			!window.confirm(
				`Are you sure you want to delete "${gameTitle}" game and it's achievements?`,
			)
		) {
			return;
		}

		clearMessages();
		try {
			await api.delete(`/api/games/${gameId}`);
			setSuccessMsg(`"${gameTitle}" deleted successfully.`);
			if (String(gameId) === selectedGameId) {
				setSelectedGameId('');
			}
			await fetchGames();
		} catch (err) {
			setErrorMsg(err.response?.data?.error || 'Something went wrong when deleting game.');
		}
	};

	// Új achievement mentése
	const handleAddAchievement = async (e) => {
		e.preventDefault();
		if (!selectedGameId) {
			setErrorMsg('Choose a game to add achievements!');
			return;
		}

		clearMessages();
		setSubmitting(true);

		try {
			const payload = {
				game_id: Number(selectedGameId),
				title: achForm.title.trim(),
				description: achForm.description.trim() || null,
				icon_url: achForm.icon_url.trim() || null,
			};

			const res = await api.post('/api/achievements', payload);
			setSuccessMsg(res.data.message || 'Achievement added successfully!');
			setAchForm({
				title: '',
				description: '',
				icon_url: '',
			});

			const gameRes = await api.get(`/api/games/${selectedGameId}`);
			setAchievements(gameRes.data.achievements || []);
		} catch (err) {
			setErrorMsg(
				err.response?.data?.error || 'Something went wrong when adding achievement.',
			);
		} finally {
			setSubmitting(false);
		}
	};

	// Achievement törlése
	const handleDeleteAchievement = async (achId, achTitle) => {
		if (!window.confirm(`Are you sure you want to delete "${achTitle}" achievement?`)) {
			return;
		}

		clearMessages();
		try {
			await api.delete(`/api/achievements/${achId}`);
			setSuccessMsg(`"${achTitle}" deleted successfully.`);
			setAchievements((prev) => prev.filter((item) => item.id !== achId));
		} catch (err) {
			setErrorMsg(err.response?.data?.error || 'Something went wrong when deleting achievement.');
		}
	};

	return (
		<div className='min-h-[calc(100vh-4rem)] bg-[#F5F1E6] text-stone-800 px-4 sm:px-8 py-8'>
			<div className='max-w-5xl mx-auto'>
				{/* Fejléc */}
				<div className='card bg-[#FAF8F2] border border-[#E5DEC9] shadow-sm p-6 sm:p-8 mb-6'>
					<div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4'>
						<div>
							<span className='badge badge-sm bg-[#EAE3D2] text-stone-700 border border-[#DCD3BE] mb-1.5'>
								Admin
							</span>
							<h1 className='text-2xl sm:text-3xl font-bold tracking-tight text-stone-800'>
								Admin page
							</h1>
							<p className='text-sm text-stone-600 mt-1'>
								Adding and deleting games and achievements
							</p>
						</div>

						<div className='flex items-center gap-3'>
							<div className='rounded-lg bg-[#F9F6EE] border border-[#E5DEC9] px-4 py-2 text-center'>
								<span className='block text-xs text-stone-500'>Games</span>
								<span className='font-bold text-stone-800'>{games.length} db</span>
							</div>
							<Link
								to='/'
								className='btn btn-sm bg-[#F9F6EE] hover:bg-[#EAE3D2] text-stone-800 border border-[#DCD3BE]'
							>
								← Main page
							</Link>
						</div>
					</div>

					{/* fülek */}
					<div className='flex flex-wrap gap-2 mt-6 pt-5 border-t border-[#E5DEC9]'>
						<button
							type='button'
							onClick={() => {
								clearMessages();
								setActiveTab('games');
							}}
							className={`btn btn-sm border ${
								activeTab === 'games'
									? 'bg-stone-800 text-[#FAF8F2] border-stone-800 hover:bg-stone-700'
									: 'bg-[#F9F6EE] text-stone-700 border-[#DCD3BE] hover:bg-[#EAE3D2]'
							}`}
						>
							Managing Games
						</button>
						<button
							type='button'
							onClick={() => {
								clearMessages();
								setActiveTab('achievements');
							}}
							className={`btn btn-sm border ${
								activeTab === 'achievements'
									? 'bg-stone-800 text-[#FAF8F2] border-stone-800 hover:bg-stone-700'
									: 'bg-[#F9F6EE] text-stone-700 border-[#DCD3BE] hover:bg-[#EAE3D2]'
							}`}
						>
							Managing achievements
						</button>
					</div>
				</div>

				{/* Visszajelző üzenet */}
				{successMsg && (
					<div
						role='alert'
						className='alert bg-[#EAF3E8] text-emerald-900 border border-emerald-300 text-sm py-3 mb-6'
					>
						<span>{successMsg}</span>
					</div>
				)}

				{errorMsg && (
					<div
						role='alert'
						className='alert bg-[#FBEAE8] text-red-900 border border-red-300 text-sm py-3 mb-6'
					>
						<span>{errorMsg}</span>
					</div>
				)}

				{/* Játékok kezelése */}
				{activeTab === 'games' && (
					<div className='grid grid-cols-1 lg:grid-cols-12 gap-6'>
						<div className='lg:col-span-5'>
							<div className='card bg-[#FAF8F2] border border-[#E5DEC9] shadow-sm p-6'>
								<h2 className='text-lg font-bold text-stone-800 mb-4'>Add a new game:</h2>

								<form onSubmit={handleAddGame} className='space-y-4'>
									<div className='form-control'>
										<label className='label pb-1'>
											<span className='label-text font-medium text-stone-700'>
												Game title *
											</span>
										</label>
										<input
											type='text'
											required
											value={gameForm.title}
											onChange={(e) =>
												setGameForm({ ...gameForm, title: e.target.value })
											}
											placeholder='pl.: The Witcher 3: Wild Hunt'
											className='input input-bordered w-full bg-[#F9F6EE] border-[#DCD3BE] text-stone-800 placeholder:text-stone-400 focus:border-stone-700 focus:outline-none'
										/>
									</div>

									<div className='form-control'>
										<label className='label pb-1'>
											<span className='label-text font-medium text-stone-700'>
												Release date
											</span>
										</label>
										<input
											type='number'
											min='1970'
											max='2026'
											value={gameForm.release_year}
											onChange={(e) =>
												setGameForm({
													...gameForm,
													release_year: e.target.value,
												})
											}
											placeholder='pl.: 2015'
											className='input input-bordered w-full bg-[#F9F6EE] border-[#DCD3BE] text-stone-800 placeholder:text-stone-400 focus:border-stone-700 focus:outline-none'
										/>
									</div>

									<div className='form-control'>
										<label className='label pb-1'>
											<span className='label-text font-medium text-stone-700'>
												Cover image URL
											</span>
										</label>
										<input
											type='url'
											value={gameForm.cover_image_url}
											onChange={(e) =>
												setGameForm({
													...gameForm,
													cover_image_url: e.target.value,
												})
											}
											placeholder='https://...'
											className='input input-bordered w-full bg-[#F9F6EE] border-[#DCD3BE] text-stone-800 placeholder:text-stone-400 focus:border-stone-700 focus:outline-none'
										/>
									</div>

									<div className='form-control'>
										<label className='label pb-1'>
											<span className='label-text font-medium text-stone-700'>
												Short description
											</span>
										</label>
										<textarea
											rows={3}
											value={gameForm.description}
											onChange={(e) =>
												setGameForm({
													...gameForm,
													description: e.target.value,
												})
											}
											placeholder='short description...'
											className='textarea textarea-bordered w-full bg-[#F9F6EE] border-[#DCD3BE] text-stone-800 placeholder:text-stone-400 focus:border-stone-700 focus:outline-none'
										/>
									</div>

									<button
										type='submit'
										disabled={submitting}
										className='btn w-full bg-stone-800 hover:bg-stone-700 text-[#FAF8F2] border-none disabled:bg-stone-400'
									>
										{submitting ? 'Saving...' : '+ Add game'}
									</button>
								</form>
							</div>
						</div>
						{/* Játékok listája */}
						<div className='lg:col-span-7'>
							<div className='card bg-[#FAF8F2] border border-[#E5DEC9] shadow-sm p-6'>
								<h2 className='text-lg font-bold text-stone-800 mb-4'>
									Game catalouge ({games.length})
								</h2>

								{loading ? (
									<div className='flex justify-center py-10'>
										<span className='loading loading-spinner loading-md text-stone-700'></span>
									</div>
								) : games.length === 0 ? (
									<p className='text-sm text-stone-600 py-6 text-center'>
										There is no game in the database.
									</p>
								) : (
									<div className='space-y-3'>
										{games.map((game) => (
											<div
												key={game.id}
												className='rounded-xl bg-[#F9F6EE] border border-[#E5DEC9] p-3.5 flex items-center justify-between gap-3'
											>
												<div className='flex items-center gap-3 min-w-0'>
													<div className='w-12 h-12 rounded-lg bg-[#EAE3D2] border border-[#DCD3BE] p-1 shrink-0 flex items-center justify-center overflow-hidden'>
														{game.cover_image_url ? (
															<img
																src={game.cover_image_url}
																alt={game.title}
																className='w-full h-full object-contain'
															/>
														) : (
															<span className='text-[10px] text-stone-500'>
																No picture
															</span>
														)}
													</div>

													<div className='min-w-0'>
														<Link
															to={`/games/${game.id}`}
															className='font-semibold text-stone-800 hover:underline truncate block'
														>
															{game.title}
														</Link>
														<span className='text-xs text-stone-500'>
															{game.release_year || 'Ismeretlen év'} • ID: #{game.id}
														</span>
													</div>
												</div>

												<div className='flex items-center gap-2 shrink-0'>
													<button
														type='button'
														onClick={() => {
															setSelectedGameId(String(game.id));
															setActiveTab('achievements');
															clearMessages();
														}}
														className='btn btn-xs bg-[#FAF8F2] hover:bg-[#EAE3D2] text-stone-700 border border-[#DCD3BE]'
													>
														Trophies
													</button>
													<button
														type='button'
														onClick={() => handleDeleteGame(game.id, game.title)}
														className='btn btn-xs bg-[#FBEAE8] hover:bg-red-200 text-red-900 border border-red-300'
													>
														Delete
													</button>
												</div>
											</div>
										))}
									</div>
								)}
							</div>
						</div>
					</div>
				)}

				{/* Achievementek */}
				{activeTab === 'achievements' && (
					<div className='grid grid-cols-1 lg:grid-cols-12 gap-6'>
						<div className='lg:col-span-5'>
							<div className='card bg-[#FAF8F2] border border-[#E5DEC9] shadow-sm p-6'>
								<h2 className='text-lg font-bold text-stone-800 mb-4'>
									Add new achievements for existing games
								</h2>

								<form onSubmit={handleAddAchievement} className='space-y-4'>
									<div className='form-control'>
										<label className='label pb-1'>
											<span className='label-text font-medium text-stone-700'>
												Choose a game *
											</span>
										</label>
										<select
											required
											value={selectedGameId}
											onChange={(e) => setSelectedGameId(e.target.value)}
											className='select select-bordered w-full bg-[#F9F6EE] border-[#DCD3BE] text-stone-800 focus:border-stone-700 focus:outline-none'
										>
											<option value='' disabled>
												-- Choose a game --
											</option>
											{games.map((g) => (
												<option key={g.id} value={String(g.id)}>
													{g.title}
												</option>
											))}
										</select>
									</div>

									<div className='form-control'>
										<label className='label pb-1'>
											<span className='label-text font-medium text-stone-700'>
												Achievement name *
											</span>
										</label>
										<input
											type='text'
											required
											value={achForm.title}
											onChange={(e) => setAchForm({ ...achForm, title: e.target.value })}
											placeholder='pl.: First steps'
											className='input input-bordered w-full bg-[#F9F6EE] border-[#DCD3BE] text-stone-800 placeholder:text-stone-400 focus:border-stone-700 focus:outline-none'
										/>
									</div>
									<div className='form-control'>
										<label className='label pb-1'>
											<span className='label-text font-medium text-stone-700'>
												Icon URL
											</span>
										</label>
										<input
											type='url'
											value={achForm.icon_url}
											onChange={(e) =>
												setAchForm({ ...achForm, icon_url: e.target.value })
											}
											placeholder='https://...'
											className='input input-bordered w-full bg-[#F9F6EE] border-[#DCD3BE] text-stone-800 placeholder:text-stone-400 focus:border-stone-700 focus:outline-none'
										/>
									</div>

									<div className='form-control'>
										<label className='label pb-1'>
											<span className='label-text font-medium text-stone-700'>
												Description
											</span>
										</label>
										<textarea
											rows={3}
											value={achForm.description}
											onChange={(e) =>
												setAchForm({
													...achForm,
													description: e.target.value,
												})
											}
											placeholder='What do you do to unlock this?'
											className='textarea textarea-bordered w-full bg-[#F9F6EE] border-[#DCD3BE] text-stone-800 placeholder:text-stone-400 focus:border-stone-700 focus:outline-none'
										/>
									</div>

									<button
										type='submit'
										disabled={submitting || !selectedGameId}
										className='btn w-full bg-stone-800 hover:bg-stone-700 text-[#FAF8F2] border-none disabled:bg-stone-400'
									>
										{submitting ? 'Saving...' : '+ Add achievement'}
									</button>
								</form>
							</div>
						</div>

						{/* game ach */}
						<div className='lg:col-span-7'>
							<div className='card bg-[#FAF8F2] border border-[#E5DEC9] shadow-sm p-6'>
								<h2 className='text-lg font-bold text-stone-800 mb-4'>
									Choosen game's achievements ({achievements.length})
								</h2>

								{!selectedGameId ? (
									<p className='text-sm text-stone-600 py-6 text-center'>
										Choose a game from the left list.
									</p>
								) : achievements.length === 0 ? (
									<p className='text-sm text-stone-600 py-6 text-center'>
										There is no achievement for this game.
									</p>
								) : (
									<div className='space-y-3'>
										{achievements.map((ach) => (
											<div
												key={ach.id}
												className='rounded-xl bg-[#F9F6EE] border border-[#E5DEC9] p-3.5 flex items-center justify-between gap-3'
											>
												<div className='flex items-start gap-3 min-w-0'>
													{ach.icon_url && (
														<img
															src={ach.icon_url}
															alt={ach.title}
															className='w-10 h-10 rounded-lg object-cover border border-[#DCD3BE] shrink-0'
														/>
													)}

													<div className='min-w-0'>
														<div className='flex flex-wrap items-center gap-2'>
															<h3 className='font-semibold text-sm text-stone-800'>
																{ach.title}
															</h3>
														</div>
														{ach.description && (
															<p className='text-xs text-stone-600 mt-1'>
																{ach.description}
															</p>
														)}
													</div>
												</div>

												<button
													type='button'
													onClick={() => handleDeleteAchievement(ach.id, ach.title)}
													className='btn btn-xs bg-[#FBEAE8] hover:bg-red-200 text-red-900 border border-red-300 shrink-0'
												>
													Delete
												</button>
											</div>
										))}
									</div>
								)}
							</div>
						</div>
					</div>
				)}
			</div>
		</div>
	);
}

export default Adminpage;
