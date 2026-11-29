import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Video from "../assets/Video.mp4";

gsap.registerPlugin(ScrollTrigger);

const VideoContentSection = () => {
    const sectionRef = useRef(null);

    useEffect(() => {
        const ctx = gsap.context(() => {

            // 🎥 Video Animation (enhanced)
            gsap.from(".video-box", {
                x: -150,
                opacity: 0,
                scale: 0.8,
                rotate: -5,
                duration: 1.4,
                ease: "power4.out",
                scrollTrigger: {
                    trigger: ".video-box",
                    start: "top 85%",
                }
            });

            // 📝 Content Animation (stagger + smooth)
            gsap.from(".content-item", {
                x: 150,
                opacity: 0,
                duration: 1.2,
                stagger: 0.25,
                ease: "power4.out",
                scrollTrigger: {
                    trigger: ".content-box",
                    start: "top 85%",
                }
            });

            // 🔴 Button hover animation
            gsap.to(".cta-btn", {
                scale: 1.05,
                duration: 0.3,
                paused: true,
                ease: "power2.out"
            });

        }, sectionRef);

        return () => ctx.revert();
    }, []);

    return (
        <section style={{ background: "#ffcccc", }}
            ref={sectionRef}
            className="w-full min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-gray-100 px-6 py-16"
        >
            <div className="max-w-7xl w-full grid md:grid-cols-2 gap-16 items-center">

                {/* 🎥 LEFT SIDE - VIDEO */}
                <div className="video-box">
                    <video
                        className="w-full h-[400px] md:h-[500px] object-cover rounded-3xl shadow-2xl border-4 border-red-100"
                        autoPlay
                        loop
                        muted
                        controls
                    >
                        <source src={Video} type="video/mp4" />
                    </video>
                </div>

                {/* 📝 RIGHT SIDE - CONTENT */}
                <div className="content-box space-y-7">

                    <h2 className="content-item text-5xl font-extrabold text-[#163161] leading-tight">
                        <span className=" text-black">Blood Bridge – </span>
                        Connecting Lives
                    </h2>

                    <p className="content-item text-gray-700 text-lg leading-relaxed">
                        Blood Bridge is a platform designed specifically for the people of India
                        to solve the critical problem of blood availability during emergencies.
                    </p>

                    <p className="content-item text-gray-700 text-lg leading-relaxed">
                        It connects blood donors and recipients in real-time, allowing users
                        to quickly search donors based on blood group and location.
                    </p>

                    <p className="content-item text-gray-700 text-lg leading-relaxed">
                        The platform is simple, fast, and user-friendly, making it accessible
                        to everyone and encouraging voluntary blood donation.
                    </p>



                    <p className="content-item text-red-700 font-semibold text-lg">
                        Our mission: No life should be lost due to lack of blood.
                    </p>

                    <button className="content-item cta-btn bg-red-700 hover:bg-red-800 text-white px-8 py-3 rounded-2xl shadow-lg transition-all duration-300">
                        Join the Mission ❤️
                    </button>

                </div>
            </div>
        </section>
    );
};

export default VideoContentSection;