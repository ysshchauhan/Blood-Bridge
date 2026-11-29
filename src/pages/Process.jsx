import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// ✅ GLOBAL CONFIG (ADD HERE ONLY ONCE)
ScrollTrigger.config({
    autoRefreshEvents: "visibilitychange,DOMContentLoaded,load"
});

const steps = [
    {
        num: "01",
        title: "Create Your Profile",
        desc: "Register in 60 seconds. Enter your blood type, location, and availability.",
    },
    {
        num: "02",
        title: "Get Matched Instantly",
        desc: "Our algorithm matches patients with compatible donors within a 10km radius.",
    },
    {
        num: "03",
        title: "Donate & Save a Life",
        desc: "Your donation is tracked and you receive a certificate.",
    },
];

const Process = () => {
    const sectionRef = useRef(null);
    const titleRef = useRef(null);
    const subRef = useRef(null);
    const cardRefs = useRef([]);

    useEffect(() => {
        const ctx = gsap.context(() => {

            // 🔥 Title (REPEAT ON SCROLL)
            gsap.fromTo(titleRef.current,
                { y: 50, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 1,
                    scrollTrigger: {
                        trigger: titleRef.current,
                        start: "top 85%",
                        toggleActions: "restart none none reset",
                        invalidateOnRefresh: true,
                    },
                }
            );

            // 🔥 Subtitle
            gsap.fromTo(subRef.current,
                { y: 30, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 0.8,
                    scrollTrigger: {
                        trigger: subRef.current,
                        start: "top 88%",
                        toggleActions: "restart none none reset",
                        invalidateOnRefresh: true,
                    },
                }
            );

            // 🔥 Cards (GROUP ANIMATION)
            gsap.fromTo(".process-card",
                { y: 70, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 1,
                    stagger: 0.2,
                    scrollTrigger: {
                        trigger: ".cards-container",
                        start: "top 85%",
                        toggleActions: "restart none none reset",
                        invalidateOnRefresh: true,
                    },
                }
            );

            // 🔥 FORCE REFRESH
            ScrollTrigger.refresh();

        }, sectionRef);

        return () => ctx.revert();
    }, []);

    return (
        <section
            ref={sectionRef}
            style={{
                background: "#ffcccc",
                padding: "100px 40px",
                fontFamily: "'DM Sans', sans-serif",
            }}
        >

            {/* Fonts */}
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@900&family=DM+Sans:wght@300;400;500;600&display=swap');

        .step-num {
          font-family: 'Playfair Display', serif;
          font-size: 80px;
          color: rgba(231,76,60,0.08);
          position: absolute;
          top: 10px;
          right: 20px;
        }

        .process-card {
          background: #fff5f5;
          border: 1px solid #e5e5e5;
          padding: 40px;
          position: relative;
          transition: 0.3s;
        }

        .process-card:hover {
          transform: translateY(-10px);
          box-shadow: 0 20px 40px rgba(231,76,60,0.2);
        }
      `}</style>

            <div style={{ maxWidth: "1200px", margin: "0 auto" }}>

                {/* 🔥 Heading */}
                <div className="text-center mb-16">
                    <h1
                        ref={titleRef}
                        style={{
                            fontFamily: "'Playfair Display', serif",
                            fontSize: "clamp(40px,6vw,72px)",
                            fontWeight: 900,
                            color: "#111",
                        }}
                    >
                        The <span className=" text-[#163161]" >Process</span>
                    </h1>

                    <p
                        ref={subRef}
                        style={{
                            color: "#888",
                            marginTop: "16px",
                            fontSize: "15px",
                        }}
                    >
                        Three Steps, One life saved.
                    </p>
                </div>

                {/* 🔥 Cards */}
                <div className="cards-container"
                    style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                        gap: "20px"
                    }}
                >

                    {steps.map((step, i) => (
                        <div
                            key={i}
                            ref={el => cardRefs.current[i] = el}
                            className="process-card"
                        >
                            <span className="step-num  text-red-500">{step.num}</span>

                            <h3 style={{ fontSize: "22px", marginTop: "20px" }}>
                                {step.title}
                            </h3>

                            <p style={{ color: "#555", marginTop: "10px" }}>
                                {step.desc}
                            </p>
                        </div>
                    ))}

                </div>
            </div>
        </section>
    );
};

export default Process;