
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBrewStore } from '../store';
import { UserRole } from '../types';

const LoginPage: React.FC = () => {
  const { login } = useBrewStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = login(email, password);
    if (user) {
      switch (user.role) {
        case UserRole.ADMIN: navigate('/admin'); break;
        case UserRole.CASHIER: navigate('/cashier'); break;
        case UserRole.KITCHEN: navigate('/kitchen'); break;
        default: navigate('/');
      }
    } else {
      setError('Invalid email or password. Hint: Try admin@brewpos.com / password');
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4 bg-amber-50/30">
      <div className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-md border border-amber-100">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-yellow-300 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4 text-white shadow-lg">
            🥞
          </div>
          <h1 className="text-2xl font-bold text-gray-800">LUME</h1>
          <p className="text-gray-500 text-sm mt-1">Crafted with light, Served with love</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
            <input 
              type="email" 
              required
              className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-amber-500 transition-all"
              placeholder="e.g., admin@brewpos.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input 
              type="password" 
              required
              className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-amber-500 transition-all"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && <p className="text-red-500 text-xs font-medium bg-red-50 p-3 rounded-lg">{error}</p>}

          <button 
            type="submit"
            className="w-full py-4 bg-amber-800 text-white font-bold rounded-xl shadow-lg hover:bg-amber-900 transition-colors"
          >
            Sign In
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-dashed border-amber-200">
          <p className="text-xs text-center text-gray-400 font-medium">
            Demo Accounts:<br/>
            admin@brewpos.com | cashier@brewpos.com | kitchen@brewpos.com<br/>
            Password: <span className="text-amber-700 font-bold">password</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
