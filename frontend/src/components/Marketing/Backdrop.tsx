/** backdrop decorative component */

function Backdrop() {
	return (
		<div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
			<div className="absolute inset-0 bg-gradient-to-b from-gray-950 via-[#0b0f1a] to-[#0a0e17]" />
			<div className="absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle_at_center,rgba(139,92,246,0.35),transparent_60%)] blur-3xl" />
			<div className="absolute -right-32 top-1/4 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.25),transparent_60%)] blur-3xl" />
			<div className="absolute -bottom-32 left-1/3 h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle_at_center,rgba(236,72,153,0.18),transparent_60%)] blur-3xl" />
		</div>
	);
}

export default Backdrop;


