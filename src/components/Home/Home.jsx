import Hero from "../../pages/Hero";
import Process from "../../pages/Process";
import Connectivity from "../../pages/Connectivity";
import About from "../../pages/About";
import Compatibility from "../../pages/Compatibility";
import BloodRequest from "../Registration/BloodRequest";
import VideoContentSection from "../../pages/VideoContentSection";
import { useState } from "react";

const Home = () => {
    const [donors, setDonors] = useState([]);
    const [requestId, setRequestId] = useState(null);

    return (
        <div>
            <Hero />
            <Process />
            <VideoContentSection />
            <Connectivity />
            <About />
            <Compatibility />
            <BloodRequest setDonors={setDonors} setRequestId={setRequestId} />
        </div>
    )

}
export default Home