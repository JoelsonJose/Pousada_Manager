import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import RoomMap from './pages/RoomMap';
import BookingManagement from './pages/BookingManagement'; 
import './style.css'; 

function App() {
  return (
    <Router>
      <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/quartos" element={<RoomMap />} />
            <Route path="/reservas" element={<BookingManagement />} />
          </Routes>
      </Layout>
    </Router>
  );
}

export default App;
