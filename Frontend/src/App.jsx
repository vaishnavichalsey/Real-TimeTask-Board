import { useState, useEffect } from 'react';
import Auth from './components/Auth';
import Board from './components/Board';
import './App.css';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [username, setUsername] = useState(localStorage.getItem('username'));

  const handleLogin = (newToken, newUsername) => {
    localStorage.setItem('token', newToken);
    localStorage.setItem('username', newUsername);
    setToken(newToken);
    setUsername(newUsername);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    setToken(null);
    setUsername(null);
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>RealTime Kanban Board</h1>
        {token && (
          <div className="user-info">
            <span>Welcome, {username}</span>
            <button onClick={handleLogout} className="logout-btn">Logout</button>
          </div>
        )}
      </header>
      <main className="app-main">
        {!token ? <Auth onLogin={handleLogin} /> : <Board />}
      </main>
    </div>
  );
}

export default App;
