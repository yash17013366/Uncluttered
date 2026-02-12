import React from 'react';
import Reveal from './Reveal';

const quotes = [
	{ text: '“Clean UI. We shipped faster.”', name: 'Student Dev Team' },
	{ text: '“Perfect for class projects.”', name: 'CS  Group' },
	{ text: '“Minimal and powerful.”', name: 'Startup Builder' },
];

function Testimonials() {
	return (
		<section id="testimonials" className="py-10 md:py-16 bg-gray-50 dark:bg-gray-950/50">
			<div className="max-w-6xl mx-auto px-4">
				<Reveal>
					<h2 className="text-3xl font-bold text-gray-900 dark:text-white">Testimonials</h2>
				</Reveal>
				<div className="mt-8 grid md:grid-cols-3 gap-6">
					{quotes.map((q, idx) => (
						<Reveal key={q.text} delayMs={idx * 70}>
							<div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm transition-transform duration-200 hover:-translate-y-1">
								<p className="text-gray-800 dark:text-gray-100">{q.text}</p>
								<p className="mt-3 text-sm text-gray-600 dark:text-gray-300">{q.name}</p>
							</div>
						</Reveal>
					))}
				</div>
			</div>
		</section>
	);
}

export default Testimonials;


