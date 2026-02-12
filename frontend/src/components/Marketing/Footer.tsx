import React from 'react';
import { useNavigate } from 'react-router-dom';
import Reveal from './Reveal';

function Footer() {
	const navigate = useNavigate();
	return (
		<section className="py-10 md:py-16">
			<div className="max-w-6xl mx-auto px-4 text-center">
				<Reveal>
					<h2 className="text-3xl font-bold text-gray-900 dark:text-white">Want To Start Working Smarter Today?</h2>
				</Reveal>
				<Reveal delayMs={80}>
					<button onClick={() => navigate('/app')} className="mt-6 px-6 py-3 rounded-md bg-purple-600 text-white font-semibold hover:bg-purple-700">
						Launch UNCLUTTERED
					</button>
				</Reveal>
			</div>
		</section>
	);
}

export default Footer;


