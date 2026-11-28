import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';

function Registerpage() {
	const [username, setUsername] = useState('');
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);

	const navigate = useNavigate();

	const handleSubmit = async (e) => {
		e.preventDefault();
		setError(null);

		if (password.length < 6) {
			setError('The password needs to be at least 6  characters long..');
			return;
		}

		setLoading(true);

		try {
			const response = await api.post('/api/register', {
				username,
				email,
				password,
			});

			navigate('/login', {
				state: {
					message:
						response.data.message || 'Profile created successfully! You can sign in now.',
				},
			});
		} catch (err) {
			setError(err.response?.data?.error || 'Profile creation unsuccessful. Try again later.');
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className='min-h-[calc(100vh-4rem)] bg-[#F5F1E6] text-stone-800 flex items-center justify-center px-4 py-12'>
			<div className='card w-full max-w-md bg-[#FAF8F2] border border-[#E5DEC9] shadow-md'>
				<div className='card-body p-6 sm:p-8'>
					<div className='text-center mb-6'>
						<h1 className='text-2xl font-bold tracking-tight text-stone-800'>Registration</h1>
						<p className='text-sm text-stone-600 mt-1'>
							Create a profile to track achievements
						</p>
					</div>

					{error && (
						<div
							role='alert'
							className='alert bg-[#FBEAE8] text-red-900 border border-red-300 text-sm py-3 mb-4'
						>
							<span>{error}</span>
						</div>
					)}

					<form onSubmit={handleSubmit} className='space-y-4'>
						<div className='form-control'>
							<label className='label pb-1' htmlFor='username'>
								<span className='label-text font-medium text-stone-700'>Username:</span>
							</label>
							<input
								id='username'
								type='text'
								required
								value={username}
								onChange={(e) => setUsername(e.target.value)}
								placeholder='TrophyHunter'
								className='input input-bordered w-full bg-[#F9F6EE] border-[#DCD3BE] text-stone-800 placeholder:text-stone-400 focus:border-stone-700 focus:outline-none'
							/>
						</div>

						<div className='form-control'>
							<label className='label pb-1' htmlFor='email'>
								<span className='label-text font-medium text-stone-700'>E-mail:</span>
							</label>
							<input
								id='email'
								type='email'
								required
								value={email}
								onChange={(e) => setEmail(e.target.value)}
								placeholder='pelda@email.hu'
								className='input input-bordered w-full bg-[#F9F6EE] border-[#DCD3BE] text-stone-800 placeholder:text-stone-400 focus:border-stone-700 focus:outline-none'
							/>
						</div>

						<div className='form-control'>
							<label className='label pb-1' htmlFor='password'>
								<span className='label-text font-medium text-stone-700'>Password</span>
								<span className='label-text-alt text-stone-500'>min. 6 caracter</span>
							</label>
							<input
								id='password'
								type='password'
								required
								minLength={6}
								value={password}
								onChange={(e) => setPassword(e.target.value)}
								placeholder='••••••••'
								className='input input-bordered w-full bg-[#F9F6EE] border-[#DCD3BE] text-stone-800 placeholder:text-stone-400 focus:border-stone-700 focus:outline-none'
							/>
						</div>

						<button
							type='submit'
							disabled={loading}
							className='btn w-full mt-2 bg-stone-800 hover:bg-stone-700 text-[#FAF8F2] border-none disabled:bg-stone-400'
						>
							{loading ? (
								<>
									<span className='loading loading-spinner loading-sm'></span>
									Creating profile...
								</>
							) : (
								'Register'
							)}
						</button>
					</form>

					<div className='divider before:bg-[#E5DEC9] after:bg-[#E5DEC9] text-xs text-stone-500 my-5'>
						Or
					</div>

					<div className='text-center space-y-2 text-sm'>
						<p className='text-stone-600'>
							Already have a profile?{' '}
							<Link
								to='/login'
								className='font-semibold text-stone-800 underline decoration-[#D2C7AC] underline-offset-4 hover:text-stone-950'
							>
								Login
							</Link>
						</p>
						<div>
							<Link
								to='/'
								className='text-xs text-stone-500 hover:text-stone-800 transition'
							>
								← Back to the game catalouge
							</Link>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}

export default Registerpage;
