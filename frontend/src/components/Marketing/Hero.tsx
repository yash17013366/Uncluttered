import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Reveal from './Reveal';

function Hero() {
	const navigate = useNavigate();
	const onSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		navigate('/login');
	};

	return (
		<section className="relative pt-20 pb-10 md:pt-28 md:pb-16">
			<div className="max-w-5xl mx-auto px-4 text-center">
				<Reveal>
					<div className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/80">
						<span className="inline-block h-2 w-2 rounded-full bg-purple-400" />
						<span>Focused tools for student teams and startups</span>
					</div>
				</Reveal>
				<Reveal delayMs={60}>
					<h1 className="mt-6 text-5xl md:text-7xl font-extrabold leading-tight tracking-tight text-white">
						Agile Project Tracking That Keeps It Simple.
					</h1>
				</Reveal>
				<Reveal delayMs={120}>
					<p className="mt-5 text-lg md:text-xl text-gray-300">
						UNCLUTTERED is a lightweight, secure, and intuitive agile issue management tool designed specifically for student developers and startup teams which is completly free.
					</p>
				</Reveal>
				<Reveal delayMs={180}>
					<form onSubmit={onSubmit} className="mt-8 mx-auto flex w-full max-w-2xl items-center overflow-hidden rounded-xl border border-white/10 bg-white/5 backdrop-blur">
						<input
							type="email"
							placeholder="Enter your email"
							className="flex-1 bg-transparent px-4 py-3 text-white placeholder:text-white/50 focus:outline-none"
							aria-label="Email"
						/>
						<button type="submit" className="px-5 py-3 bg-green-500 hover:bg-green-400 text-gray-900 font-semibold">Create Free Workspace</button>
					</form>
				</Reveal>
				<Reveal delayMs={220}>
					<div className="mt-4 flex items-center justify-center gap-3">
						<Link to="/app" className="px-5 py-2 rounded-md border border-white/15 text-white/90 hover:bg-white/10">Try Demo</Link>
					</div>
				</Reveal>
			</div>

			{/* Decorative symmetric board below hero */}
			<div className="mt-14 md:mt-20">
				<Reveal>
					<div className="mx-auto max-w-6xl rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
						<div className="grid grid-cols-4 gap-4 text-sm">
							{['To-Do','In-Progress','Peer-Review','Done'].map((col) => (
								<div key={col} className="bg-gray-900/60 rounded-lg p-4 text-center">
									<div className="mb-3 font-semibold text-gray-100">{col}</div>
									<div className="space-y-3">
										{Array.from({ length: 3 }).map((_, i) => (
											<div key={i} className="rounded-md border border-white/10 bg-white/5 p-3">
												<div className="h-3 w-24 bg-white/10 rounded mx-auto" />
												<div className="mt-2 h-2 w-32 bg-white/5 rounded mx-auto" />
											</div>
										))}
									</div>
								</div>
							))}
						</div>
					</div>
				</Reveal>
			</div>
		</section>
	);
}

export default Hero;


