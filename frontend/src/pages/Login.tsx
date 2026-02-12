import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login as apiLogin, register as apiRegister, me as apiMe } from '../api/auth';

function Login() {
	const navigate = useNavigate();
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [error, setError] = useState<string | null>(null);

	// Sign up state
	const [isCreating, setIsCreating] = useState(false);
	const [fullName, setFullName] = useState('');
	const [signupEmail, setSignupEmail] = useState('');
	const [signupPassword, setSignupPassword] = useState('');
	const [confirmPassword, setConfirmPassword] = useState('');
	const [signupError, setSignupError] = useState<string | null>(null);
	const [successMsg, setSuccessMsg] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setError(null);
        try {
            if (!email.trim() || !password.trim()) {
                setError('Please enter your email and password.');
                return;
            }
            await apiLogin(email, password);
            await apiMe();
            navigate('/app');
        } catch (err: any) {
            setError(err?.response?.data?.error?.message || 'Failed to sign in.');
        }
	};

	const validateEmail = (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);

    const handleCreateAccount = async (e: React.FormEvent) => {
        e.preventDefault();
        setSignupError(null);
        setSuccessMsg(null);

        if (!fullName.trim()) return setSignupError('Please enter your full name.');
        if (!validateEmail(signupEmail)) return setSignupError('Please enter a valid email address.');
        if (signupPassword.length < 8) return setSignupError('Password must be at least 8 characters long.');
        if (signupPassword !== confirmPassword) return setSignupError('Passwords do not match.');

        try {
            await apiRegister(fullName, signupEmail, signupPassword);
            setSuccessMsg('Account created successfully. Please sign in.');
            setIsCreating(false);
            setEmail(signupEmail);
            setPassword('');
            setFullName('');
            setSignupEmail('');
            setSignupPassword('');
            setConfirmPassword('');
        } catch (err: any) {
            setSignupError(err?.response?.data?.error?.message || 'Failed to create account.');
        }
    };

	return (
		<div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center px-6">
			<div className="w-full max-w-4xl grid md:grid-cols-2 gap-6">
				{/* Sign In Panel */}
				<div className="bg-white dark:bg-gray-900/70 backdrop-blur rounded-xl shadow-lg p-6 border border-gray-200 dark:border-white/10">
					<h2 className="text-2xl font-bold text-gray-900 dark:text-white text-center">Welcome back</h2>
					<p className="mt-1 text-sm text-gray-600 dark:text-gray-400 text-center">Sign in to continue</p>
					{successMsg && (
						<p className="mt-3 text-sm text-green-600 dark:text-green-400 text-center">{successMsg}</p>
					)}
					<form className="mt-6 space-y-4" onSubmit={handleSubmit}>
						<div>
							<label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
							<input
								type="email"
								value={email}
								onChange={(e) => setEmail(e.target.value)}
								className="mt-1 w-full rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-600"
								placeholder="you@example.com"
							/>
						</div>
						<div>
							<label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Password</label>
							<input
								type="password"
								value={password}
								onChange={(e) => setPassword(e.target.value)}
								className="mt-1 w-full rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-600"
								placeholder="••••••••"
							/>
						</div>
						{error && (
							<p className="text-sm text-red-600 dark:text-red-400">{error}</p>
						)}
						<button
							type="submit"
							className="w-full rounded-md bg-purple-600 px-4 py-2 text-white font-semibold hover:bg-purple-700 transition-colors"
						>
							Sign in
						</button>
					</form>
					<p className="mt-4 text-sm text-gray-600 dark:text-gray-400 text-center">
						Don’t have an account?{' '}
						<button onClick={() => { setIsCreating(true); setSuccessMsg(null); }} className="text-purple-600 dark:text-purple-400 hover:underline">Create one below</button>
					</p>
				</div>

				{/* Create Account Panel */}
				<div className="bg-white dark:bg-gray-900/70 backdrop-blur rounded-xl shadow-lg p-6 border border-gray-200 dark:border-white/10">
					<h2 className="text-2xl font-bold text-gray-900 dark:text-white text-center">Create Account</h2>
					<p className="mt-1 text-sm text-gray-600 dark:text-gray-400 text-center">Join UNCLUTTERED in seconds.</p>
					<form className="mt-6 space-y-4" onSubmit={handleCreateAccount}>
						<div>
							<label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Full Name</label>
							<input
								type="text"
								value={fullName}
								onChange={(e) => setFullName(e.target.value)}
								className="mt-1 w-full rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-600"
								placeholder="Your Name"
							/>
						</div>
						<div>
							<label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email Address</label>
							<input
								type="email"
								value={signupEmail}
								onChange={(e) => setSignupEmail(e.target.value)}
								className="mt-1 w-full rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-600"
								placeholder="you@example.com"
							/>
						</div>
						<div>
							<label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Password</label>
							<input
								type="password"
								value={signupPassword}
								onChange={(e) => setSignupPassword(e.target.value)}
								className="mt-1 w-full rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-600"
								placeholder="At least 8 characters"
							/>
						</div>
						<div>
							<label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Confirm Password</label>
							<input
								type="password"
								value={confirmPassword}
								onChange={(e) => setConfirmPassword(e.target.value)}
								className="mt-1 w-full rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-600"
								placeholder="Re-enter your password"
							/>
						</div>
						{signupError && (
							<p className="text-sm text-red-600 dark:text-red-400">{signupError}</p>
						)}
						<button
							type="submit"
							className="w-full rounded-md bg-purple-600 px-4 py-2 text-white font-semibold hover:bg-purple-700 transition-colors"
						>
							Create Account
						</button>
					</form>
					<p className="mt-4 text-sm text-gray-600 dark:text-gray-400 text-center">
						Already have an account?{' '}
						<button onClick={() => setIsCreating(false)} className="text-purple-600 dark:text-purple-400 hover:underline">Sign in instead</button>
					</p>
				</div>
			</div>
		</div>
	);
}

export default Login;

