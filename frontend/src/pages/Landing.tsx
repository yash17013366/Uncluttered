import React from 'react';
import Nav from '../components/Marketing/Nav';
import Hero from '../components/Marketing/Hero';
import Features from '../components/Marketing/Features';
import Why from '../components/Marketing/Why';
import TechStack from '../components/Marketing/TechStack';
import HowItWorks from '../components/Marketing/HowItWorks';
import Testimonials from '../components/Marketing/Testimonials';
import Footer from '../components/Marketing/Footer';
import Backdrop from '../components/Marketing/Backdrop';

function Landing() {
	return (
		<div className="min-h-screen relative dark bg-gray-950 text-gray-100">
			<Backdrop />
			<Nav />
			<main>
				<Hero />
				<Features />
				<Why />
				<TechStack />
				<HowItWorks />
				<Testimonials />
				<Footer />
			</main>
		</div>
	);
}

export default Landing;


