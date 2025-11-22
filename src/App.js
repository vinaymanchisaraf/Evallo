import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Employees from './pages/Employees';
import Teams from './pages/Teams';
import Logs from './pages/Logs';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/" element={
              <PrivateRoute>
                <Navbar />
                <div className="main-content">
                  <Navigate to="/employees" replace />
                </div>
              </PrivateRoute>
            } />
            <Route path="/employees" element={
              <PrivateRoute>
                <Navbar />
                <div className="main-content">
                  <Employees />
                </div>
              </PrivateRoute>
            } />
            <Route path="/teams" element={
              <PrivateRoute>
                <Navbar />
                <div className="main-content">
                  <Teams />
                </div>
              </PrivateRoute>
            } />
            <Route path="/logs" element={
              <PrivateRoute>
                <Navbar />
                <div className="main-content">
                  <Logs />
                </div>
              </PrivateRoute>
            } />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;