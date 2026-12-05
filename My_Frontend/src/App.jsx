import { Route, BrowserRouter as Router, Routes } from 'react-router-dom';
import Navbar from './Components/Navbar';
import Adminpage from './Pages/Adminpage';
import GameDetails from './Pages/Gamedetailspage';
import Loginpage from './Pages/Loginpage';
import Profilepage from './Pages/Profilepage';
import Registerpage from './Pages/Registerpage';
import Startpage from './Pages/Startpage';

function App() {
	return (
		<Router>
			<div>
				<Navbar />
				<Routes>
					<Route path='/' element={<Startpage />} />
					<Route path='/login' element={<Loginpage />} />
					<Route path='/register' element={<Registerpage />} />
					<Route path='/games/:id' element={<GameDetails />} />
					<Route path='/profile' element={<Profilepage />} />
					<Route path='/admin' element={<Adminpage />} />
				</Routes>
			</div>
		</Router>
	);
}

export default App;
