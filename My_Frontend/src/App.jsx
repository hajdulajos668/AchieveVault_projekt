import { Route, BrowserRouter as Router, Routes } from 'react-router-dom';
import Navbar from './Components/Navbar';
import Loginpage from './Pages/Loginpage';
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
				</Routes>
			</div>
		</Router>
	);
}

export default App;
