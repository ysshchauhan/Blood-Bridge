import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// ✅ GLOBAL CONFIG
ScrollTrigger.config({
    autoRefreshEvents: "visibilitychange,DOMContentLoaded,load"
});

const bloodGroups = [
    { type: "A+", donors: 480 },
    { type: "A-", donors: 120 },
    { type: "B+", donors: 390 },
    { type: "B-", donors: 95 },
    { type: "O+", donors: 620 },
    { type: "O-", donors: 180 },
    { type: "AB+", donors: 310 },
    { type: "AB-", donors: 80 },
];

const Compatibility = () => {
    const sectionRef = useRef(null);

    useEffect(() => {
        const ctx = gsap.context(() => {

            // 🔥 Title Animation
            gsap.fromTo(
                ".compat-title",
                { y: 40, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 1,
                    ease: "power3.out",
                    scrollTrigger: {
                        trigger: ".compat-title",
                        start: "top 85%",
                        toggleActions: "restart none none reset",
                        invalidateOnRefresh: true,
                    },
                }
            );

            // 🔥 Cards Animation
            gsap.fromTo(
                ".compat-card",
                { y: 60, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 1,
                    stagger: 0.1,
                    ease: "power3.out",
                    scrollTrigger: {
                        trigger: ".card-container",
                        start: "top 85%",
                        toggleActions: "restart none none reset",
                        invalidateOnRefresh: true,
                    },
                }
            );

            ScrollTrigger.refresh();

        }, sectionRef);

        return () => ctx.revert();
    }, []);

    return (
        <div
            ref={sectionRef}
            className="w-full py-20 px-6 md:px-16 bg-[#ffcccc]"
        >

            {/* ✅ Proper Font Import */}
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@900&family=DM+Sans:wght@300;400;500;600&display=swap');
      `}</style>

            {/* 🔥 Heading */}
            <div className="compat-title text-center mb-16">
                <h1
                    style={{
                        fontFamily: "'Playfair Display', serif",
                        fontSize: "clamp(40px,6vw,72px)",
                        fontWeight: 900,
                        color: "#163161",
                    }}
                >
                    Compatibility
                </h1>

                <h2
                    style={{
                        fontFamily: "'DM Sans', sans-serif",
                        color: "#888",
                        marginTop: "0px",
                        fontSize: "15px",
                    }}
                >
                    Every type. Every life.
                </h2>
            </div>

            {/* 🔥 Cards */}
            <div className="card-container grid gap-2 grid-cols-2 sm:grid-cols-4 md:grid-cols-8">

                {bloodGroups.map((group, i) => (
                    <div
                        key={i}
                        className="compat-card relative flex flex-col items-center justify-center h-48 border rounded border-red-800 overflow-hidden group cursor-pointer transition-all duration-300 shadow-[0_6px_15px_rgba(220,38,38,0.18)] hover:scale-105 hover:shadow-[0_12px_30px_rgba(220,38,38,0.35)]"
                    >

                        {/* 🔴 Hover Fill */}
                        <div className="absolute bottom-0 left-0 w-full h-0 bg-red-600 transition-all duration-500 group-hover:h-full z-0"></div>

                        {/* Content */}
                        <div className="relative z-10 flex flex-col items-center">

                            <h1 className="text-3xl md:text-5xl font-serif italic">
                                {group.type}
                            </h1>

                            <p className="text-xs tracking-widest text-gray-400 mt-2">
                                TYPE
                            </p>

                            {/* <p className="text-red-500 mt-2 font-semibold group-hover:text-white transition">
                                {group.donors} donors
                            </p> */}

                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Compatibility;