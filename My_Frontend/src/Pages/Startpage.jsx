import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

function Startpage() {
	const [games, setGames] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);

	useEffect(() => {
		const fetchGames = async () => {
			try {
				const response = await api.get('/api/games');
				setGames(response.data);
			} catch (err) {
				setError('Nem sikerült betölteni a játékokat / Backend hiba.');
				console.error(err);
			} finally {
				setLoading(false);
			}
		};

		fetchGames();
	}, []);

	return (
		<div className='min-h-[calc(100vh-4rem)] bg-[#F5F1E6] text-stone-800 px-4 sm:px-8 py-8'>
			<div className='max-w-6xl mx-auto'>
				<div className='flex flex-wrap items-center justify-between gap-4 border-b border-[#E5DEC9] pb-4 mb-8'>
					<div>
						<h1 className='text-2xl sm:text-3xl font-bold tracking-tight text-stone-800'>
							Game catalogue:
						</h1>
						<p className='text-sm text-stone-600 mt-1'>
							Choose a game to view the achievements for it.
						</p>
					</div>

					{!loading && !error && (
						<span className='badge bg-[#EAE3D2] text-stone-800 border border-[#DCD3BE] px-3 py-3 font-medium'>
							{games.length} Games
						</span>
					)}
				</div>

				{loading && (
					<div className='flex flex-col items-center justify-center py-20 gap-3'>
						<span className='loading loading-spinner loading-lg text-stone-700'></span>
						<p className='text-sm text-stone-600'>Loading Games...</p>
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

				{!loading && !error && games.length > 0 && (
					<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
						{games.map((game) => (
							<Link
								key={game.id}
								to={`/games/${game.id}`}
								className='card bg-[#FAF8F2] border border-[#E5DEC9] shadow-sm hover:shadow-md hover:border-[#D2C7AC] hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group'
							>
								<figure className='aspect-[2/3] w-full bg-[#EAE3D2] overflow-hidden border-b border-[#E5DEC9]'>
									{game.cover_image_url ? (
										<img
											src={game.cover_image_url}
											alt={game.title}
											className='h-full w-full object-cover transition-transform duration-300 group-hover:scale-105'
										/>
									) : (
										<div className='flex h-full w-full items-center justify-center text-stone-500 text-sm'>
											No picture
										</div>
									)}
								</figure>

								<div className='card-body p-5 flex-row items-center justify-between gap-2'>
									<h2 className='card-title text-base sm:text-lg font-bold text-stone-800 group-hover:text-stone-950 line-clamp-1'>
										{game.title}
									</h2>

									{game.release_year && (
										<span className='badge badge-sm bg-[#F9F6EE] text-stone-700 border border-[#DCD3BE] shrink-0'>
											{game.release_year}
										</span>
									)}
								</div>
							</Link>
						))}
					</div>
				)}
			</div>
		</div>
	);
}

export default Startpage;
