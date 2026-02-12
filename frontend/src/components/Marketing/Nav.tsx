/** Marketing navbar */
import { Link } from 'react-router-dom';

function Nav() {
	const scrollTo = (id: string) => {
		const el = document.getElementById(id);
		if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
	};

	return (
		<header className="sticky top-0 z-40 border-b border-gray-200 dark:border-gray-800 bg-white/85 dark:bg-gray-950/80 backdrop-blur">
			<div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
				<div className="text-gray-900 dark:text-white font-semibold tracking-wide">UNCLUTTERED</div>
				<nav className="hidden md:flex items-center gap-6 text-sm text-gray-600 dark:text-gray-300">
					<button onClick={() => scrollTo('features')} className="hover:text-gray-900 dark:hover:text-white">Features</button>
					<button onClick={() => scrollTo('why')} className="hover:text-gray-900 dark:hover:text-white">Why?</button>
					<button onClick={() => scrollTo('tech')} className="hover:text-gray-900 dark:hover:text-white">Tech</button>
					<button onClick={() => scrollTo('how')} className="hover:text-gray-900 dark:hover:text-white">How it works</button>
					<button onClick={() => scrollTo('testimonials')} className="hover:text-gray-900 dark:hover:text-white">Testimonials</button>
				</nav>
				<div className="flex items-center gap-3">
					<Link to="/login" className="px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white">Sign in</Link>
					<Link to="/login" className="px-4 py-2 rounded-md bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700">Create account</Link>
				</div>
			</div>
		</header>
	);
}

export default Nav;


