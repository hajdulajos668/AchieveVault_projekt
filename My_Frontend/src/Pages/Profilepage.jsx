import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';

function Profilepage() {
	const navigate = useNavigate();
	const [profileData, setProfileData] = useState(null);
	const [selectedGameFilter, setSelectedGameFilter] = useState('all');
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);

	useEffect(() => {
		const token = localStorage.getItem('token');
		if (!token) {
			navigate('/login');
			return;
		}

		const fetchProfile = async () => {
			setLoading(true);
			setError(null);

			try {
				const response = await api.get('/api/user/profile');
				setProfileData(response.data);
			} catch (err) {
				if (err.response?.status === 401 || err.response?.status === 403) {
					navigate('/login');
					return;
				}
				setError(err.response?.data?.error || 'Profile data loading unsuccessful.');
			} finally {
				setLoading(false);
			}
		};

		fetchProfile();
	}, [navigate]);

	// Összesített statisztikák kiszámítása
	const user = profileData?.user;
	const gamesProgress = profileData?.gamesProgress || [];
	const unlockedAchievements = profileData?.unlockedAchievements || [];

	const totalUnlocked = unlockedAchievements.length;
	const totalAllAchievements = gamesProgress.reduce(
		(sum, game) => sum + (Number(game.total_achievements) || 0),
		0,
	);
	const totalPoints = unlockedAchievements.reduce(
		(sum, ach) => sum + (Number(ach.points) || 0),
		0,
	);
	const completedGamesCount = gamesProgress.filter((game) => {
		const total = Number(game.total_achievements) || 0;
		const unlocked = Number(game.unlocked_achievements) || 0;
		return total > 0 && unlocked === total;
	}).length;

	const filteredAchievements =
		selectedGameFilter === 'all'
			? unlockedAchievements
			: unlockedAchievements.filter((ach) => String(ach.game_id) === selectedGameFilter);

	return (
		<div className='min-h-[calc(100vh-4rem)] bg-[#F5F1E6] text-stone-800 px-4 sm:px-8 py-8'>
			<div className='max-w-5xl mx-auto'>
				{loading && (
					<div className='flex flex-col items-center justify-center py-20 gap-3'>
						<span className='loading loading-spinner loading-lg text-stone-700'></span>
						<p className='text-sm text-stone-600'>Profil data loading...</p>
					</div>
				)}

				{error && (
					<div
						role='alert'
						className='alert bg-[#FBEAE8] text-red-900 border border-red-300 shadow-sm'
					>
						<span>{error}</span>
					</div>
				)}

				{!loading && !error && user && (
					<>
						<div className='card bg-[#FAF8F2] border border-[#E5DEC9] shadow-sm p-6 sm:p-8 mb-8'>
							<div className='flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6'>
								<div className='flex flex-col sm:flex-row items-center text-center sm:text-left gap-5'>
									<div className='w-20 h-20 rounded-full overflow-hidden ring-2 ring-[#DCD3BE] bg-[#EAE3D2] shrink-0'>
										<img
											src='/profil.jpg'
											alt={user.username}
											className='w-full h-full object-cover'
										/>
									</div>

									<div>
										<span className='badge badge-sm bg-[#EAE3D2] text-stone-700 border border-[#DCD3BE] mb-1.5'>
											Gamer
										</span>
										<h1 className='text-2xl sm:text-3xl font-bold tracking-tight text-stone-800'>
											{user.username}
										</h1>
										<p className='text-sm text-stone-600 mt-0.5'>{user.email}</p>
									</div>
								</div>

								<Link
									to='/'
									className='btn btn-sm bg-[#F9F6EE] hover:bg-[#EAE3D2] text-stone-800 border border-[#DCD3BE]'
								>
									← Game catalogue
								</Link>
							</div>

							<div className='grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 pt-6 border-t border-[#E5DEC9]'>
								<div className='rounded-xl bg-[#F9F6EE] border border-[#E5DEC9] p-4'>
									<p className='text-xs font-medium text-stone-500 uppercase tracking-wider'>
										Achievements earned
									</p>
									<p className='text-2xl font-bold text-stone-800 mt-1'>
										{totalUnlocked}{' '}
										<span className='text-sm font-normal text-stone-500'>
											/ {totalAllAchievements} db
										</span>
									</p>
								</div>
								<div className='rounded-xl bg-[#F9F6EE] border border-[#E5DEC9] p-4'>
									<p className='text-xs font-medium text-stone-500 uppercase tracking-wider'>
										100% games
									</p>
									<p className='text-2xl font-bold text-stone-800 mt-1'>
										{completedGamesCount}{' '}
										<span className='text-sm font-normal text-stone-500'>
											/ {gamesProgress.length} games
										</span>
									</p>
								</div>
							</div>
						</div>

						<section className='mb-10'>
							<div className='flex items-center justify-between mb-4'>
								<h2 className='text-xl font-bold text-stone-800'>Progress per game</h2>
								<span className='text-sm text-stone-500'>{gamesProgress.length} game</span>
							</div>

							{gamesProgress.length === 0 ? (
								<div className='card bg-[#FAF8F2] border border-[#E5DEC9] p-8 text-center shadow-sm'>
									<p className='text-stone-600'>No games yet.</p>
								</div>
							) : (
								<div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
									{gamesProgress.map((game) => {
										const total = Number(game.total_achievements) || 0;
										const unlocked = Number(game.unlocked_achievements) || 0;
										const percent = total > 0 ? Math.round((unlocked / total) * 100) : 0;
										const isCompleted = total > 0 && unlocked === total;

										return (
											<Link
												key={game.id}
												to={`/games/${game.id}`}
												className={`rounded-xl border p-4 flex items-center gap-4 transition-all hover:-translate-y-0.5 hover:shadow-sm ${
													isCompleted
														? 'bg-[#F2ECE0] border-[#C9BEA3]'
														: 'bg-[#FAF8F2] border-[#E5DEC9] hover:border-[#D2C7AC]'
												}`}
											>
												<div className='w-16 h-16 rounded-lg bg-[#EAE3D2] border border-[#DCD3BE] p-1.5 shrink-0 flex items-center justify-center overflow-hidden'>
													{game.cover_image_url ? (
														<img
															src={game.cover_image_url}
															alt={game.title}
															className='w-full h-full object-contain'
														/>
													) : (
														<span className='text-[10px] text-stone-500 text-center'>
															No picture
														</span>
													)}
												</div>

												<div className='flex-1 min-w-0'>
													<div className='flex items-center justify-between gap-2 mb-1.5'>
														<h3 className='font-bold text-stone-800 truncate'>
															{game.title}
														</h3>
														<span className='badge badge-sm bg-[#F9F6EE] text-stone-700 border border-[#DCD3BE] shrink-0'>
															{unlocked} / {total} ({percent}%)
														</span>
													</div>

													<progress
														className='progress w-full bg-[#E5DEC9] [&::-webkit-progress-value]:bg-stone-800 [&::-moz-progress-bar]:bg-stone-800'
														value={unlocked}
														max={total || 1}
													></progress>
												</div>
											</Link>
										);
									})}
								</div>
							)}
						</section>

						<section>
							<div className='flex flex-wrap items-center justify-between gap-3 mb-4'>
								<div>
									<h2 className='text-xl font-bold text-stone-800'>Earned achievements</h2>
									<p className='text-xs text-stone-500 mt-0.5'>
										{filteredAchievements.length} trophy
									</p>
								</div>

								{unlockedAchievements.length > 0 && (
									<select
										value={selectedGameFilter}
										onChange={(e) => setSelectedGameFilter(e.target.value)}
										aria-label='Szűrés játék szerint'
										className='select select-sm bg-[#FAF8F2] border-[#DCD3BE] text-stone-800 focus:border-stone-700 focus:outline-none'
									>
										<option value='all'>All games: ({totalUnlocked})</option>
										{gamesProgress
											.filter((g) => Number(g.unlocked_achievements) > 0)
											.map((g) => (
												<option key={g.id} value={String(g.id)}>
													{g.title} ({g.unlocked_achievements})
												</option>
											))}
									</select>
								)}
							</div>

							{unlockedAchievements.length === 0 ? (
								<div className='card bg-[#FAF8F2] border border-[#E5DEC9] p-10 text-center shadow-sm'>
									<p className='text-stone-700 font-medium'>
										You haven't completed an achievement yet.
									</p>
									<p className='text-sm text-stone-500 mt-1 mb-4'>
										Open a game and track the ones you completed already!
									</p>
									<div>
										<Link
											to='/'
											className='btn btn-sm bg-stone-800 hover:bg-stone-700 text-[#FAF8F2] border-none'
										>
											Game catalouge
										</Link>
									</div>
								</div>
							) : (
								<div className='space-y-3'>
									{filteredAchievements.map((ach) => (
										<div
											key={ach.id}
											className='rounded-xl bg-[#F2ECE0] border border-[#C9BEA3] p-4 flex items-center justify-between gap-4'
										>
											<div className='flex items-start gap-3.5 min-w-0'>
												{ach.icon_url && (
													<img
														src={ach.icon_url}
														alt={ach.title}
														className='w-12 h-12 rounded-lg object-cover border border-[#DCD3BE] shrink-0'
													/>
												)}

												<div className='min-w-0'>
													<div className='flex flex-wrap items-center gap-2'>
														<h3 className='font-semibold text-base text-stone-900'>
															{ach.title}
														</h3>

														<Link
															to={`/games/${ach.game_id}`}
															className='badge badge-sm bg-[#FAF8F2] text-stone-700 border border-[#DCD3BE] hover:bg-[#EAE3D2] transition'
														>
															{ach.game_title}
														</Link>

														{ach.points !== undefined && ach.points !== null && (
															<span className='badge badge-sm bg-[#F9F6EE] text-stone-700 border border-[#DCD3BE]'>
																{ach.points} pt
															</span>
														)}
													</div>

													{ach.description && (
														<p className='text-sm text-stone-600 mt-1'>
															{ach.description}
														</p>
													)}
												</div>
											</div>

											<span className='badge bg-stone-800 text-[#FAF8F2] border-none shrink-0'>
												Completed
											</span>
										</div>
									))}
								</div>
							)}
						</section>
					</>
				)}
			</div>
		</div>
	);
}

export default Profilepage;
