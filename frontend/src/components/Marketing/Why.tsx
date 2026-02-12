import React from 'react';
import Reveal from './Reveal';

const bullets = [
	'Skip complicated setup',
	'All collaboration in one board',
	'Designed for student workflows',
	'Runs fast on any system',
];

function Why() {
	return (
		<section id="why" className="py-10 md:py-16">
			<div className="max-w-5xl mx-auto px-4">
				<Reveal>
					<h2 className="text-3xl font-bold text-gray-900 dark:text-white">Why UNCLUTTERED?</h2>
				</Reveal>
				<ul className="mt-8 grid sm:grid-cols-2 gap-4">
					{bullets.map((b, idx) => (
						<Reveal key={b} delayMs={idx * 70}>
							<li className="flex items-start gap-3 text-gray-700 dark:text-gray-200">
								<span className="mt-1 inline-block h-2 w-2 rounded-full bg-purple-600" />
								<span>{b}</span>
							</li>
						</Reveal>
					))}
				</ul>
			</div>
		</section>
	);
}

export default Why;


