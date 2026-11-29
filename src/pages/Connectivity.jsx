import React, { useEffect, useRef } from "react";
import indian_map from "../assets/India_map.png";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

ScrollTrigger.config({
  autoRefreshEvents: "visibilitychange,DOMContentLoaded,load"
});

const Connectivity = () => {
  const sectionRef = useRef(null);
  const titleRef = useRef(null);
  const subRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {

      // Title — same as Process
      gsap.fromTo(titleRef.current,
        { y: 50, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 1,
          scrollTrigger: {
            trigger: titleRef.current,
            start: "top 85%",
            toggleActions: "restart none none reset",
            invalidateOnRefresh: true,
          },
        }
      );

      // Subtitle — same as Process
      gsap.fromTo(subRef.current,
        { y: 30, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 0.8,
          scrollTrigger: {
            trigger: subRef.current,
            start: "top 88%",
            toggleActions: "restart none none reset",
            invalidateOnRefresh: true,
          },
        }
      );

      ScrollTrigger.refresh();

    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const nodes = {
    hub: { x: 500, y: 530, name: "Nagpur (Hub)" },
    delhi: { x: 415, y: 275, name: "Delhi" },
    chandigarh: { x: 400, y: 222, name: "Chandigarh" },
    amritsar: { x: 355, y: 198, name: "Amritsar" },
    shimla: { x: 420, y: 200, name: "Shimla" },
    dehradun: { x: 438, y: 232, name: "Dehradun" },
    srinagar: { x: 355, y: 148, name: "Srinagar" },
    leh: { x: 388, y: 118, name: "Leh" },
    lucknow: { x: 505, y: 330, name: "Lucknow" },
    varanasi: { x: 555, y: 365, name: "Varanasi" },
    jammu: { x: 250, y: 100, name: "Jammu" },
    kashmir: { x: 300, y: 50, name: "Kashmir" },
    rajesthan: { x: 200, y: 365, name: "Rajesthan" },
    punjab: { x: 250, y: 250, name: "Punjab" },
    haryana: { x: 200, y: 500, name: "Haryana" },
    gujarat: { x: 120, y: 500, name: "Gujarat" },
    jaipur: { x: 368, y: 338, name: "Jaipur" },
    jodhpur: { x: 322, y: 362, name: "Jodhpur" },
    ahmedabad: { x: 318, y: 468, name: "Ahmedabad" },
    surat: { x: 328, y: 535, name: "Surat" },
    mumbai: { x: 338, y: 615, name: "Mumbai" },
    pune: { x: 355, y: 648, name: "Pune" },
    goa: { x: 358, y: 728, name: "Goa" },
    indore: { x: 405, y: 468, name: "Indore" },
    bhopal: { x: 440, y: 462, name: "Bhopal" },
    raipur: { x: 558, y: 525, name: "Raipur" },
    nagpur: { x: 492, y: 515, name: "Nagpur" },
    patna: { x: 618, y: 365, name: "Patna" },
    ranchi: { x: 645, y: 448, name: "Ranchi" },
    kolkata: { x: 718, y: 488, name: "Kolkata" },
    bhubaneswar: { x: 665, y: 558, name: "Bhubaneswar" },
    gangtok: { x: 752, y: 368, name: "Gangtok" },
    guwahati: { x: 818, y: 368, name: "Guwahati" },
    shillong: { x: 835, y: 398, name: "Shillong" },
    itanagar: { x: 868, y: 325, name: "Itanagar" },
    imphal: { x: 868, y: 418, name: "Imphal" },
    agartala: { x: 825, y: 468, name: "Agartala" },
    a: { x: 200, y: 600, name: "A" },
    b: { x: 240, y: 700, name: "B" },
    c: { x: 350, y: 900, name: "C" },
    d: { x: 300, y: 750, name: "D" },
    e: { x: 300, y: 800, name: "E" },
  };

  const connections = [
    { from: nodes.hub, to: nodes.delhi },
    { from: nodes.hub, to: nodes.bhopal },
    { from: nodes.hub, to: nodes.raipur },
    { from: nodes.hub, to: nodes.kolkata },
    { from: nodes.delhi, to: nodes.chandigarh },
    { from: nodes.delhi, to: nodes.lucknow },
    { from: nodes.delhi, to: nodes.jaipur },
    { from: nodes.delhi, to: nodes.dehradun },
    { from: nodes.delhi, to: nodes.rajesthan },
    { from: nodes.chandigarh, to: nodes.amritsar },
    { from: nodes.chandigarh, to: nodes.shimla },
    { from: nodes.chandigarh, to: nodes.srinagar },
    { from: nodes.amritsar, to: nodes.jammu },
    { from: nodes.jammu, to: nodes.kashmir },
    { from: nodes.dehradun, to: nodes.punjab },
    { from: nodes.punjab, to: nodes.rajesthan },
    { from: nodes.rajesthan, to: nodes.gujarat },
    { from: nodes.a, to: nodes.b },
    { from: nodes.b, to: nodes.c },
    { from: nodes.c, to: nodes.e },
    { from: nodes.e, to: nodes.d },
    { from: nodes.srinagar, to: nodes.leh },
    { from: nodes.lucknow, to: nodes.varanasi },
    { from: nodes.lucknow, to: nodes.patna },
    { from: nodes.jaipur, to: nodes.jodhpur },
    { from: nodes.jaipur, to: nodes.ahmedabad },
    { from: nodes.jaipur, to: nodes.delhi },
    { from: nodes.jodhpur, to: nodes.ahmedabad },
    { from: nodes.ahmedabad, to: nodes.surat },
    { from: nodes.ahmedabad, to: nodes.indore },
    { from: nodes.ahmedabad, to: nodes.jaipur },
    { from: nodes.surat, to: nodes.mumbai },
    { from: nodes.mumbai, to: nodes.pune },
    { from: nodes.pune, to: nodes.goa },
    { from: nodes.rajesthan, to: nodes.gujarat },
    { from: nodes.indore, to: nodes.bhopal },
    { from: nodes.indore, to: nodes.mumbai },
    { from: nodes.bhopal, to: nodes.nagpur },
    { from: nodes.bhopal, to: nodes.varanasi },
    { from: nodes.nagpur, to: nodes.raipur },
    { from: nodes.varanasi, to: nodes.patna },
    { from: nodes.patna, to: nodes.ranchi },
    { from: nodes.ranchi, to: nodes.kolkata },
    { from: nodes.ranchi, to: nodes.raipur },
    { from: nodes.kolkata, to: nodes.bhubaneswar },
    { from: nodes.kolkata, to: nodes.guwahati },
    { from: nodes.gangtok, to: nodes.guwahati },
    { from: nodes.guwahati, to: nodes.shillong },
    { from: nodes.guwahati, to: nodes.itanagar },
    { from: nodes.guwahati, to: nodes.imphal },
    { from: nodes.shillong, to: nodes.agartala },
  ];

  const createCurvedPath = (start, end) => {
    const distance = Math.sqrt(
      Math.pow(end.x - start.x, 2) + Math.pow(end.y - start.y, 2)
    );
    const midX = (start.x + end.x) / 2;
    const midY = (start.y + end.y) / 2;
    const controlY = midY - distance * 0.22;
    return `M ${start.x} ${start.y} Q ${midX} ${controlY} ${end.x} ${end.y}`;
  };

  return (
    <section ref={sectionRef} style={{ background: "#ffcccc" }}>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@900&family=DM+Sans:wght@300;400;500;600&display=swap');

        @keyframes moveDash {
          0%   { stroke-dashoffset: 1500; }
          100% { stroke-dashoffset: -100; }
        }
        .pulse-ring {
          opacity: 0.3;
          transform-box: fill-box;
          transform-origin: center;
          animation: pulseRing 2.2s ease-in-out infinite;
        }
        @keyframes pulseRing {
          0%   { transform: scale(0.6); opacity: 0.5; }
          50%  { transform: scale(1.8); opacity: 0.05; }
          100% { transform: scale(0.6); opacity: 0.5; }
        }
      `}</style>

      <div className="relative pt-4 w-full max-w-4xl mx-auto">

        {/* ── TEXT ONLY — GSAP animates these two elements ── */}
        <div className="grid justify-center" style={{ padding: "0 16px", marginBottom: "0" }}>
          <h1
            ref={titleRef}
            className="text-center font-serif font-bold"
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: "clamp(40px, 6vw, 60px)",
              fontWeight: 900,
              color: "#111",
              opacity: 1,           /* starts hidden for GSAP fromTo */
            }}
          >
            Remote <span className="text-[#163161]" >Connectivity</span>
          </h1>

          <p
            ref={subRef}
            className="text-center"
            style={{
              color: "#888",
              marginTop: "12px",
              fontSize: "15px",
              opacity: 0,           /* starts hidden for GSAP fromTo */
            }}
          >
            We're available around India, connecting the remote areas with the urban
          </p>
        </div>

        {/* ── MAP — completely untouched ── */}
        <img
          src={indian_map}
          alt="India Map"
          className="w-full pt-10 h-auto opacity-90"
        />

        <svg
          viewBox="0 0 1000 1000"
          className="absolute top-18 right-5 w-full h-full pointer-events-none"
        >
          <defs>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {connections.map((conn, i) => (
            <path
              key={`base-${i}`}
              d={createCurvedPath(conn.from, conn.to)}
              fill="none"
              stroke="#ff000033"
              strokeWidth="1.5"
            />
          ))}

          {connections.map((conn, i) => (
            <path
              key={`anim-${i}`}
              d={createCurvedPath(conn.from, conn.to)}
              fill="none"
              stroke="#e91e63"
              strokeWidth="2.5"
              filter="url(#glow)"
              style={{
                strokeDasharray: "30 1500",
                strokeDashoffset: 1500,
                animation: "moveDash 3s linear infinite",
                animationDelay: `${(i * 0.15) % 3}s`,
              }}
            />
          ))}

          {Object.values(nodes).map((node, i) => (
            <g key={i}>
              <circle cx={node.x} cy={node.y} r="13" fill="#e91e63" className="pulse-ring" />
              <circle cx={node.x} cy={node.y} r="5" fill="#ff4081" filter="url(#glow)" />
            </g>
          ))}
        </svg>

      </div>
    </section>
  );
};

export default Connectivity;