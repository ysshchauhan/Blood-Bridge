import Hero_img from "../assets/Hero_img.jpg";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDroplet, faFilePen } from "@fortawesome/free-solid-svg-icons";
import { Link } from "react-router-dom";
import VisitorCounter from "../components/VisitorCounter";

import CountUp from 'react-countup';
const Hero = () => {
    const heroRef = useRef();

    useEffect(() => {
        const ctx = gsap.context(() => {
            // Fade + slide animation
            gsap.from(".hero-text > *", {
                y: 50,
                opacity: 0,
                duration: 1,
                stagger: 0.2,
                ease: "power3.out",
            });

            // Button animation
            gsap.from(".hero-btn", {
                scale: 0.8,
                opacity: 0,
                duration: 0.8,
                delay: 0.5,
                stagger: 0.2,
                ease: "back.out(1.7)",
            });
        }, heroRef);

        return () => ctx.revert();
    }, []);

    return (
        <div ref={heroRef} className="relative w-full min-h-screen overflow-hidden bg-black">
            {/* Background */}
            <img
                className="absolute inset-0 w-full h-full object-cover z-0 opacity-40"
                src={Hero_img}
                alt="Hero"
            />

            {/* Content Overlay */}
            <div className="hero-text relative z-20 flex flex-col justify-center items-center h-screen px-6 md:px-16 text-white text-center">

                {/* Status Badge */}
                <div className="flex items-center gap-2 border border-red-500/30 bg-red-500/10 backdrop-blur-sm rounded-full py-2 px-5 mb-8">
                    <span className="relative flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-red-600"></span>
                    </span>
                    <p className="text-red-500 font-medium text-sm md:text-base tracking-wide uppercase">
                        Live across India — 2,400+ Verified Donors
                    </p>
                </div>

                {/* Tight Typography Section */}
                <div className="flex  font-serif flex-col items-center mb-8">
                    <h1 className="text-5xl md:text-[120px] font-bold leading-[0.85] tracking-tighter uppercase ">
                        Save a Life.
                    </h1>
                    <h1 className="text-5xl md:text-[110px] font-bold leading-[0.85] tracking-tighter uppercase  text-red-600">
                        Right Now.
                    </h1>
                    <h1 className="text-5xl md:text-[100px] font-bold leading-[0.85] tracking-tighter uppercase ">
                        In Minutes.
                    </h1>
                </div>

                <p className="text-sm md:text-xl max-w-2xl text-gray-400 mb-10 leading-relaxed">
                    Connect with verified blood donors near you in real-time. <br className="hidden md:block" />
                    Post a request, get matched instantly, and track your donor live.
                </p>

                {/* Buttons */}
                <div className="flex flex-col sm:flex-row gap-5">
                    <button className="hero-btn flex items-center border-red-950  border-2 gap-3 bg-red-600/30 hover:bg-red-600/45   transition-colors px-8 py-4 rounded-full font-bold uppercase  hover:text-xl  duration-100 tracking-wider">
                        <Link to="/Blooddonarform" href=""><FontAwesomeIcon icon={faDroplet} />
                            Register as Donor</Link>
                    </button>

                    <button className="hero-btn flex items-center border-red-950  border-2 gap-3 bg-red-600/30 hover:bg-red-600/45   transition-colors px-8 py-4 rounded-full font-bold uppercase  hover:text-xl  duration-100 tracking-wider">
                        <Link to="/Bloodrequest" href="">
                            <FontAwesomeIcon icon={faFilePen} className="mr-2" />
                            Request Blood
                        </Link>

                    </button>
                </div>
                {/* <VisitorCounter /> */}
            </div>
            <div>
            </div>
        </div>
    );
};

export default Hero;










