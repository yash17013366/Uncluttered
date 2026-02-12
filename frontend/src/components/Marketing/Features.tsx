/** Features grid */
import Reveal from './Reveal';

const features = [
	{
		title: 'Issue-Centric Kanban Workflow.',
		desc: 'Plan, prioritize, and move work visually with clear swimlanes. Drag-and-drop cards keep everyone in sync without the clutter.'
	},
	{
		title: 'Secure Role-Based Access (JWT).',
		desc: 'Protect workspaces with scoped roles and tokens. Invite collaborators with least-privilege access by default.'
	},
	{
		title: 'Fast React + TypeScript UI.',
		desc: 'A crisp, keyboard-friendly interface built for speed. Strong typing prevents regressions while you ship features.'
	},
	{
		title: 'Modular REST API Architecture.',
		desc: 'Clean endpoints and predictable contracts. Swap modules or scale services without rewriting the core.'
	},
	{
		title: 'Peer-Review Checkpoint for Quality.',
		desc: 'Bake reviews into your flow with a dedicated column. Catch issues early and keep standards consistent.'
	},
	{
		title: 'Free for Students and Startups.',
		desc: 'Get moving with zero cost and no vendor lock-in. Perfect for hackathons, capstones, and scrappy early teams.'
	}
];

function Features() {
	return (
		<section id="features" className="py-10 md:py-16 bg-gray-50 dark:bg-gray-950/50">
			<div className="max-w-7xl mx-auto px-4">
				<Reveal>
					<h2 className="text-3xl font-bold text-gray-900 dark:text-white">Everything You Need. Nothing That You Don't.</h2>
				</Reveal>
				<div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
					{features.map((f, idx) => (
						<Reveal key={f.title} delayMs={idx * 60}>
						<div className="h-full rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm transition-transform duration-200 hover:-translate-y-1 flex flex-col">
								<h3 className="text-lg font-semibold text-gray-900 dark:text-white">{f.title}</h3>
								<p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-300">{f.desc}</p>
						</div>
						</Reveal>
					))}
				</div>
			</div>
		</section>
	);
}

export default Features;


