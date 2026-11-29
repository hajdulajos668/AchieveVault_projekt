import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api';

function GameDetails() {
	const { id } = useParams();
	const [game, setGame] = useState(null);
	const [achievements, setAchievements] = useState([]);
	const [unlockedIds, setUnlockedIds] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [togglingId, setTogglingId] = useState(null);

	const isLoggedIn = Boolean(localStorage.getItem('token'));

	useEffect(() => {
		const fetchGameAndProgress = async () => {
			setLoading(true);
			setError(null);

			try {
				const gameRes = await api.get(`/api/games/${id}`);
				setGame(gameRes.data.game);
				setAchievements(gameRes.data.achievements);

				if (localStorage.getItem('token')) {
					try {
						const userAchRes = await api.get('/api/user/achievements');
						setUnlockedIds(userAchRes.data);
					} catch (authErr) {
						console.warn('A felhasználói haladás nem töltődött be:', authErr);
					}
				}
			} catch (err) {
				setError(err.response?.data?.error || 'Nem sikerült betölteni a játék adatait.');
			} finally {
				setLoading(false);
			}
		};

		fetchGameAndProgress();
	}, [id]);

	const handleToggle = async (achievementId) => {
		if (!isLoggedIn || togglingId === achievementId) return;

		setTogglingId(achievementId);
		try {
			const response = await api.post(`/api/achievements/${achievementId}/toggle`);

			if (response.data.unlocked) {
				setUnlockedIds((prev) => [...prev, achievementId]);
			} else {
				setUnlockedIds((prev) => prev.filter((item) => item !== achievementId));
			}
		} catch (err) {
			console.error('Hiba a mentés során:', err);
		} finally {
			setTogglingId(null);
		}
	};

	const totalCount = achievements.length;
	const completedCount = achievements.filter((ach) => unlockedIds.includes(ach.id)).length;
	const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

	return (
		<div className='min-h-[calc(100vh-4rem)] bg-[#F5F1E6] text-stone-800 px-4 sm:px-8 py-8'>
			<div className='max-w-4xl mx-auto'>
				{/* Vissza gomb */}
				<div className='mb-6'>
					<Link
						to='/'
						className='inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900 transition'
					>
						← Back to the games
					</Link>
				</div>

				{loading && (
					<div className='flex flex-col items-center justify-center py-20 gap-3'>
						<span className='loading loading-spinner loading-lg text-stone-700'></span>
						<p className='text-sm text-stone-600'>Game details loading...</p>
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

				{!loading && !error && game && (
					<>
						<div className='card sm:card-side bg-[#FAF8F2] border border-[#E5DEC9] shadow-sm overflow-hidden mb-8'>
							<figure className='sm:w-72 bg-[#EAE3D2] border-b sm:border-b-0 sm:border-r border-[#E5DEC9] p-3 shrink-0'>
								{game.cover_image_url ? (
									<img
										src={game.cover_image_url}
										alt={game.title}
										className='h-48 sm:h-full w-full object-contain'
									/>
								) : (
									<div className='flex h-48 w-full items-center justify-center text-stone-500 text-sm'>
										No picture
									</div>
								)}
							</figure>

							<div className='card-body justify-between p-6'>
								<div>
									<div className='flex flex-wrap items-center justify-between gap-2'>
										<h1 className='text-2xl sm:text-3xl font-bold tracking-tight text-stone-800'>
											{game.title}
										</h1>
										{game.release_year && (
											<span className='badge bg-[#F9F6EE] text-stone-700 border border-[#DCD3BE] px-3 py-3 font-medium'>
												{game.release_year}
											</span>
										)}
									</div>

									{game.description && (
										<p className='text-sm text-stone-600 mt-3 leading-relaxed'>
											{game.description}
										</p>
									)}
								</div>

								<div className='mt-6 pt-4 border-t border-[#E5DEC9]'>
									{isLoggedIn ? (
										<div>
											<div className='flex justify-between text-xs font-medium text-stone-700 mb-1.5'>
												<span>Completed achievements</span>
												<span>
													{completedCount} / {totalCount} ({progressPercent}%)
												</span>
											</div>
											<progress
												className='progress w-full bg-[#E5DEC9] [&::-webkit-progress-value]:bg-stone-800 [&::-moz-progress-bar]:bg-stone-800'
												value={completedCount}
												max={totalCount || 1}
											></progress>
										</div>
									) : (
										<div className='flex flex-wrap items-center justify-between gap-2 text-sm bg-[#F9F6EE] border border-[#DCD3BE] rounded-lg px-4 py-2.5'>
											<span className='text-stone-600'>Login to track!</span>
											<Link
												to='/login'
												className='font-semibold text-stone-800 underline decoration-[#D2C7AC] underline-offset-4 hover:text-stone-950'
											>
												Login →
											</Link>
										</div>
									)}
								</div>
							</div>
						</div>

						<div className='flex items-center justify-between mb-4'>
							<h2 className='text-xl font-bold text-stone-800'>Achievements</h2>
							<span className='text-sm text-stone-500'>Total: {totalCount} db</span>
						</div>

						{achievements.length === 0 ? (
							<div className='card bg-[#FAF8F2] border border-[#E5DEC9] p-8 text-center shadow-sm'>
								<p className='text-stone-600'>No achievements.</p>
							</div>
						) : (
							<div className='space-y-3'>
								{achievements.map((ach) => {
									const isUnlocked = unlockedIds.includes(ach.id);
									const isToggling = togglingId === ach.id;

									return (
										<div
											key={ach.id}
											onClick={() => isLoggedIn && handleToggle(ach.id)}
											className={`rounded-xl border p-4 flex items-center justify-between gap-4 transition-all ${
												isUnlocked
													? 'bg-[#F2ECE0] border-[#C9BEA3] shadow-xs'
													: 'bg-[#FAF8F2] border-[#E5DEC9]'
											} ${isLoggedIn ? 'cursor-pointer hover:border-[#B8AB8C]' : ''}`}
										>
											<div className='flex items-start gap-3.5 min-w-0'>
												{ach.icon_url && (
													<img
														src={ach.icon_url}
														alt={ach.title}
														className={`w-12 h-12 rounded-lg object-cover border border-[#DCD3BE] shrink-0 ${
															!isUnlocked ? 'grayscale opacity-75' : ''
														}`}
													/>
												)}

												<div className='min-w-0'>
													<div className='flex flex-wrap items-center gap-2'>
														<h3
															className={`font-semibold text-base ${
																isUnlocked ? 'text-stone-900' : 'text-stone-800'
															}`}
														>
															{ach.title}
														</h3>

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

											{isLoggedIn && (
												<div
													className='shrink-0 flex items-center'
													onClick={(e) => e.stopPropagation()}
												>
													{isToggling ? (
														<span className='loading loading-spinner loading-sm text-stone-700'></span>
													) : (
														<input
															type='checkbox'
															checked={isUnlocked}
															onChange={() => handleToggle(ach.id)}
															aria-label={`${ach.title} teljesítve`}
															className='checkbox border-[#B8AB8C] bg-[#F9F6EE] checked:bg-stone-800 checked:border-stone-800 checked:text-[#FAF8F2]'
														/>
													)}
												</div>
											)}
										</div>
									);
								})}
							</div>
						)}
					</>
				)}
			</div>
		</div>
	);
}

export default GameDetails;
