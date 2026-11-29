import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Link } from "react-router-dom";

gsap.registerPlugin(ScrollTrigger);

// ✅ GLOBAL CONFIG
ScrollTrigger.config({
    autoRefreshEvents: "visibilitychange,DOMContentLoaded,load"
});

const Footer = () => {
    const footerRef = useRef(null);

    useEffect(() => {
        const ctx = gsap.context(() => {

            // 🔥 Footer reveal
            gsap.fromTo(".f-container",
                { y: 80, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 1,
                    ease: "power3.out",
                    scrollTrigger: {
                        trigger: ".f-container",
                        start: "top 90%",
                        toggleActions: "restart none none reset",
                    }
                }
            );

            // 🔥 Columns
            gsap.fromTo(".f-col",
                { y: 50, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 1,
                    stagger: 0.2,
                    ease: "power3.out",
                    scrollTrigger: {
                        trigger: ".f-container",
                        start: "top 85%",
                        toggleActions: "restart none none reset",
                    }
                }
            );

            // 🔥 Bottom
            gsap.fromTo(".f-bottom",
                { opacity: 0, y: 20 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 1,
                    delay: 0.3,
                    scrollTrigger: {
                        trigger: ".f-bottom",
                        start: "top 95%",
                        toggleActions: "restart none none reset",
                    }
                }
            );

            ScrollTrigger.refresh();

        }, footerRef);

        return () => ctx.revert();
    }, []);

    return (
        <footer
            ref={footerRef}
            className="f-container text-2xl font-bold border-t border-gray-300 bg-red-800/90 text-gray-800 px-6 md:px-16 pt-16 pb-8"
        >

            {/* 🔥 TOP */}
            <div className="grid md:grid-cols-4 gap-10 mb-12">

                {/* BRAND */}
                <div className="f-col">
                    <h2 className="text-2xl font-bold mb-4">
                        Blood<span className="text-[#163161]">Bridge</span>
                    </h2>
                    <p className="text-sm text-gray-500 leading-relaxed">
                        Connecting blood donors with those in need across India.
                    </p>
                </div>

                {/* LINKS */}
                <div className="f-col">
                    <h3 className="font-semibold mb-4">Quick Links</h3>
                    <ul className="space-y-2 text-sm">
                        <li className="hover:text-red-200 transition cursor-pointer"><Link to="/" >Home</Link></li>

                        <li className="hover:text-red-200 transition cursor-pointer"><Link to="/leaderBoard">Leaderboard</Link></li>
                        <li className="hover:text-red-200 transition cursor-pointer"><Link to="/About">About</Link></li>
                    </ul>
                </div>

                {/* SERVICES */}
                <div className="f-col">
                    <h3 className="font-semibold mb-4">Services</h3>
                    <ul className="space-y-2 text-sm">
                        <li className="hover:text-red-200 transition cursor-pointer"><Link to="/Bloodrequest">Find Donor</Link></li>
                        <li className="hover:text-red-200 transition cursor-pointer"><Link to="/Bloodrequest">Request Blood</Link></li>
                        <li className="hover:text-red-200 transition cursor-pointer"><Link to="/Blooddonarform" >Become Donor</Link></li>
                        <li className="hover:text-red-200 transition cursor-pointer">Emergency Help</li>
                    </ul>
                </div>

                {/* CONTACT */}
                <div className="f-col">
                    <h3 className="font-semibold mb-4">Contact</h3>
                    <ul className="space-y-2 text-sm text-gray-500">
                        <li>Email: support@bloodbridge.com</li>
                        <li>Phone: +91 98765 43210</li>
                        <li>Location: Delhi, India</li>
                    </ul>

                    <div className="flex gap-4 mt-4 text-lg">
                        <span className="hover:text-red-600 cursor-pointer">🌐</span>
                        <span className="hover:text-red-600 cursor-pointer">📘</span>
                        <span className="hover:text-red-600 cursor-pointer">📸</span>
                    </div>
                </div>
            </div>

            {/* 🔥 BOTTOM */}
            <div className="f-bottom border-t border-gray-300 pt-6 flex flex-col md:flex-row justify-between items-center text-sm text-gray-500">

                <p>© 2026 BloodBridge. All rights reserved.</p>

                <div className="flex gap-6 mt-3 md:mt-0">
                    <span className="hover:text-red-600 cursor-pointer">Privacy Policy</span>
                    <span className="hover:text-red-600 cursor-pointer">Terms</span>
                    <span className="hover:text-red-600 cursor-pointer">Support</span>
                </div>
            </div>

        </footer>
    );
};

export default Footer;