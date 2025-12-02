import './App.css';
import { Route, Routes } from 'react-router-dom';
import Menu from './components/menu';
import Home from './pages/home';
import { Product } from './pages/product';
import Pos from './pages/pos';

function App() {
  return (
    <div className="App">
      <Menu />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/product/*" element={<Product />} />
        <Route path="/pos" element={<Pos />} />
      </Routes>
    </div>
  );
}

export default App;
