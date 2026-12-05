import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

function Navbar() {
	const navigate = useNavigate();
	const location = useLocation();
	const [isLoggedIn, setIsLoggedIn] = useState(Boolean(localStorage.getItem('token')));

	useEffect(() => {
		setIsLoggedIn(Boolean(localStorage.getItem('token')));
	}, [location]);

	const closeDropdown = () => {
		if (document.activeElement instanceof HTMLElement) {
			document.activeElement.blur();
		}
	};

	const checkIsAdmin = () => {
		try {
			const storedUser = localStorage.getItem('user');
			if (!storedUser) return false;
			const parsedUser = JSON.parse(storedUser);
			return Boolean(parsedUser?.is_admin);
		} catch {
			return false;
		}
	};

	const handleLogout = () => {
		localStorage.removeItem('token');
		localStorage.removeItem('user');
		setIsLoggedIn(false);
		closeDropdown();
		navigate('/');
	};

	return (
		<div className='navbar bg-[#F9F6EE] text-stone-800 border-b border-[#E5DEC9] shadow-sm sticky top-0 z-50'>
			<div className='navbar-start'>
				<div className='dropdown'>
					<div
						tabIndex={0}
						role='button'
						className='btn btn-ghost btn-circle text-stone-800 hover:bg-[#EAE3D2]'
					>
						<svg
							aria-label='Menu'
							xmlns='http://www.w3.org/2000/svg'
							className='h-5 w-5'
							fill='none'
							viewBox='0 0 24 24'
							stroke='currentColor'
						>
							<path
								strokeLinecap='round'
								strokeLinejoin='round'
								strokeWidth='2'
								d='M4 6h16M4 12h16M4 18h7'
							/>
						</svg>
					</div>
					<ul
						tabIndex={-1}
						className='menu menu-sm dropdown-content bg-[#FAF8F2] text-stone-800 border border-[#E5DEC9] rounded-box z-10 mt-3 w-52 p-2 shadow-md'
					>
						<li>
							<Link
								to='/'
								onClick={closeDropdown}
								className='hover:bg-[#EAE3D2] active:bg-[#DFD6C1] active:text-stone-900'
							>
								Homepage
							</Link>
						</li>
					</ul>
				</div>
			</div>

			<div className='navbar-end'>
				<div className='dropdown dropdown-end'>
					<div
						tabIndex={0}
						role='button'
						className='btn btn-ghost btn-circle avatar hover:bg-[#EAE3D2]'
					>
						<div className='w-10 rounded-full ring-2 ring-[#DCD3BE]'>
							<img
								alt='Tailwind CSS Navbar component'
								src={
									isLoggedIn
										? 'https://media.istockphoto.com/id/1461684797/vector/user-profile-sign-with-check-mark-icon-vector.jpg?s=612x612&w=0&k=20&c=1pcxr7a1aoSPyCqcFAA51dF-2DV4XWFYRWQavzvg7gY='
										: 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png'
								}
							/>
						</div>
					</div>
					<ul
						tabIndex={-1}
						className='menu menu-sm dropdown-content bg-[#FAF8F2] text-stone-800 border border-[#E5DEC9] rounded-box z-10 mt-3 w-52 p-2 shadow-md'
					>
						{isLoggedIn ? (
							<li>
								<Link
									to='/profile'
									onClick={closeDropdown}
									className='hover:bg-[#EAE3D2] active:bg-[#DFD6C1] active:text-stone-900'
								>
									Profile
								</Link>
								{checkIsAdmin() && (
									<Link
										to='/admin'
										onClick={closeDropdown}
										className='hover:bg-[#EAE3D2] active:bg-[#DFD6C1] active:text-stone-900'
									>
										Admin
									</Link>
								)}
								<button
									type='button'
									onClick={handleLogout}
									className='hover:bg-[#EAE3D2] active:bg-[#DFD6C1] active:text-stone-900 text-left'
								>
									Logout
								</button>
							</li>
						) : (
							<li>
								<Link
									to='/login'
									onClick={closeDropdown}
									className='hover:bg-[#EAE3D2] active:bg-[#DFD6C1] active:text-stone-900'
								>
									Login
								</Link>
							</li>
						)}
					</ul>
				</div>
			</div>
		</div>
	);
}

export default Navbar;
