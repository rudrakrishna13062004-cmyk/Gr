import React from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import { Menu, User as UserIcon, LogOut, Home, Calendar, Settings, Shield } from 'lucide-react';

export default function Layout() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link to="/" className="flex-shrink-0 flex items-center">
                <span className="text-2xl font-bold text-indigo-600">QuickServe</span>
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              {user ? (
                <>
                  {profile?.role === 'admin' && (
                    <Link to="/admin" className="text-gray-500 hover:text-gray-700 p-2 rounded-md" title="Admin Dashboard">
                      <Shield className="h-5 w-5" />
                    </Link>
                  )}
                  {profile?.role === 'provider' && (
                    <Link to="/provider" className="text-gray-500 hover:text-gray-700 p-2 rounded-md" title="Provider Dashboard">
                      <Calendar className="h-5 w-5" />
                    </Link>
                  )}
                  {(profile?.role === 'client' || profile?.role === 'admin') && (
                    <>
                      <Link to="/dashboard" className="text-gray-500 hover:text-gray-700 p-2 rounded-md" title="Find Services">
                        <Home className="h-5 w-5" />
                      </Link>
                      <Link to="/bookings" className="text-gray-500 hover:text-gray-700 p-2 rounded-md" title="My Bookings">
                        <Calendar className="h-5 w-5" />
                      </Link>
                    </>
                  )}
                  <div className="relative flex items-center gap-2 ml-4 border-l pl-4">
                    <span className="text-sm font-medium text-gray-700 hidden sm:block">
                      {profile?.displayName || user.email}
                    </span>
                    <button
                      onClick={handleLogout}
                      className="p-2 text-gray-400 hover:text-gray-500 rounded-full hover:bg-gray-100"
                    >
                      <LogOut className="h-5 w-5" />
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex items-center space-x-4">
                  <Link to="/login" className="text-gray-500 hover:text-gray-700 font-medium">
                    Log in
                  </Link>
                  <Link
                    to="/signup"
                    className="inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
                  >
                    Sign up
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
      
      <footer className="bg-white border-t py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-gray-500 text-sm">Â© 2026 QuickServe. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <a href="#" className="text-gray-400 hover:text-gray-500">Terms</a>
            <a href="#" className="text-gray-400 hover:text-gray-500">Privacy</a>
            <a href="#" className="text-gray-400 hover:text-gray-500">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
