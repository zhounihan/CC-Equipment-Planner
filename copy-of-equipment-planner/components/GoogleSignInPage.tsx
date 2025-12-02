import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import GoogleIcon from './icons/GoogleIcon';
import LogoIcon from './icons/LogoIcon';

const GoogleSignInPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { signInWithGoogle } = useAuth();

  const handleSignIn = async () => {
    setLoading(true);
    setError('');
    try {
      await signInWithGoogle();
      // On success, the AuthProvider will update state and App.tsx will re-render
    } catch (err) {
      setError('Failed to sign in. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-4">
       <div className="max-w-md w-full mx-auto text-center">
         <div className="flex items-center justify-center gap-3 mb-6">
            <LogoIcon className="h-10 w-10 text-indigo-600" />
            <h1 className="text-4xl font-bold tracking-tight text-gray-900">
                Equipment Planner
            </h1>
         </div>
        
        <div className="bg-white p-8 rounded-lg shadow-lg">
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">Welcome Back</h2>
            <p className="text-gray-600 mb-8">Sign in with your company's Google account to continue.</p>

            <button
              onClick={handleSignIn}
              disabled={loading}
              className="w-full flex justify-center items-center gap-3 py-3 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
            >
              <GoogleIcon className="h-5 w-5" />
              {loading ? 'Signing in...' : 'Sign in with Google'}
            </button>
            {error && <p className="text-red-500 text-sm mt-4">{error}</p>}
        </div>
      </div>
    </div>
  );
};

export default GoogleSignInPage;