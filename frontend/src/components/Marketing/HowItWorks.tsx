import React from 'react';
import Reveal from './Reveal';

const steps = [
	{ title: 'Create Workspace', desc: 'Spin up a clean project space in seconds.' },
	{ title: 'Add Issues and Assign Roles', desc: 'Organize tasks and set secure access.' },
	{ title: 'Track Progress Visually', desc: 'Use Kanban columns to move fast.' },
];

function HowItWorks() {
	return (
		<section id="how" className="py-10 md:py-16">
			<div className="max-w-6xl mx-auto px-4">
				<Reveal>
					<h2 className="text-3xl font-bold text-gray-900 dark:text-white">How it Works</h2>
				</Reveal>
				<div className="mt-8 grid md:grid-cols-3 gap-6">
					{steps.map((s, idx) => (
						<Reveal key={s.title} delayMs={idx * 80}>
							<div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm transition-transform duration-200 hover:-translate-y-1">
								<h3 className="text-lg font-semibold text-gray-900 dark:text-white">{s.title}</h3>
								<p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{s.desc}</p>
							</div>
						</Reveal>
					))}
				</div>
			</div>
		</section>
	);
}

export default HowItWorks;


