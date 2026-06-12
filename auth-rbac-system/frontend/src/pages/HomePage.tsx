import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import './HomePage.css';

export const HomePage: React.FC = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="home-container">
      <div className="page-background" />
      <div className="page-overlay" />

      <header className="navbar">
        <h2 className="logo">AuthRBAC</h2>
        <nav>
          {!isAuthenticated ? (
            <>
              <Link to="/login" className="nav-link">Login</Link>
              <Link to="/register" className="nav-link">Register</Link>
            </>
          ) : (
            <Link to="/dashboard" className="nav-link">Dashboard</Link>
          )}
        </nav>
      </header>

      <main className="main-content">
        <section className="hero-card">
          <div className="hero-icon">
            <img
              src="https://cdn-icons-png.flaticon.com/512/3064/3064197.png"
              alt="Security shield"
            />
          </div>
          <div className="hero-copy">
            <p className="eyebrow">Secure. Simple. Smart.</p>
            <h1>AuthRBAC System</h1>
            <p className="subtitle">
              Authentication and role-based access control for modern web apps.
            </p>
            <p className="welcome">Welcome back — login or register to continue.</p>
          </div>
          <div className="button-row">
            {!isAuthenticated ? (
              <>
                <Link to="/login" className="hero-btn hero-btn-primary">Login</Link>
                <Link to="/register" className="hero-btn hero-btn-secondary">Register</Link>
              </>
            ) : (
              <Link to="/dashboard" className="hero-btn hero-btn-primary">Go to Dashboard</Link>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};
