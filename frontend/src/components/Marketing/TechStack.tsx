import React from 'react';
import Reveal from './Reveal';

const tags = ['React', 'TypeScript', 'Node.js', 'Express', 'MongoDB', 'JWT'];

function TechStack() {
	return (
		<section id="tech" className="py-10 md:py-16 bg-gray-50 dark:bg-gray-950/50">
			<div className="max-w-6xl mx-auto px-4 text-center">
				<Reveal>
					<h2 className="text-3xl font-bold text-gray-900 dark:text-white">Tech Stack</h2>
					<p className="mt-2 text-gray-600 dark:text-gray-300">Built on modern TypeScript MERN architecture.</p>
				</Reveal>
				<div className="mt-8 flex flex-wrap items-center justify-center gap-3">
					{tags.map((t, idx) => (
						<Reveal key={t} delayMs={idx * 50}>
							<span className="px-4 py-2 rounded-full border border-gray-300 dark:border-gray-700 text-gray-800 dark:text-gray-100 text-sm">
								{t}
							</span>
						</Reveal>
					))}
				</div>
			</div>
		</section>
	);
}

export default TechStack;


