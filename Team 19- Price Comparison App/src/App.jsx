import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import SearchResults from './pages/SearchResults';
import TravelSearch from './pages/TravelSearch';
import FoodSearch from './pages/FoodSearch';
import GroupComparison from './pages/GroupComparison';
import Dashboard from './pages/Dashboard';

function App() {
  return (
    <div className="app-container">
      <Navbar />
      <main style={{ padding: '2rem 0' }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<SearchResults />} />
          <Route path="/travel" element={<TravelSearch />} />
          <Route path="/food" element={<FoodSearch />} />
          <Route path="/group" element={<GroupComparison />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
