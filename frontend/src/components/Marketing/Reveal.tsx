import React, { useEffect, useRef, useState } from 'react';

type RevealProps = {
	children: React.ReactNode;
	className?: string;
	delayMs?: number;
};

function Reveal({ children, className = '', delayMs = 0 }: RevealProps) {
	const ref = useRef<HTMLDivElement | null>(null);
	const [visible, setVisible] = useState(false);

	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		const io = new IntersectionObserver((entries) => {
			entries.forEach((entry) => {
				if (entry.isIntersecting) {
					if (delayMs > 0) setTimeout(() => setVisible(true), delayMs);
					else setVisible(true);
					io.unobserve(entry.target);
				}
			});
		}, { threshold: 0.12 });
		io.observe(el);
		return () => io.disconnect();
	}, [delayMs]);

	return (
		<div ref={ref} className={`transition-all duration-700 ease-out ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'} ${className}`}>
			{children}
		</div>
	);
}

export default Reveal;


