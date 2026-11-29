import React from "react";
import "./index.css"
import Navbar from './components/Navbar'
import About from "./pages/About";
import Contact from "./pages/Contact";
import Register_button from "./components/Register_button/Register_button";
import Leaderboard from "./pages/LeaderBoard";
import Footer from "./components/Footer";
import BloodDonorForm from "./components/Registration/BloodDonorForm";
import BloodRequest from "./components/Registration/BloodRequest";
import AcceptRequest from "./components/Registration/AcceptRequest";
import Home from "./components/Home/Home";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import { Route, Routes } from "react-router-dom";
import Chatbot from "./components/Chatbot";


const App = () => {
    return (
        <div className="overflow-x-hidden w-full">
            <Navbar />
            <Routes>
                <Route path='/' element={<Home />} />
                <Route path='/leaderBoard' element={<Leaderboard />} />
                <Route path='/dashboard' element={<Dashboard />} />
                <Route path='/login' element={<Login />} />

                <Route path='/About' element={<About />} />
                <Route path='/Contact' element={<Contact />} />
                <Route path='/Blooddonarform' element={<BloodDonorForm />} />
                <Route path='/Bloodrequest' element={<BloodRequest />} />
                <Route path='/accept-request/:requestId/:donorId' element={<AcceptRequest />} />
                <Route path='/register' element={<Register_button />} />
            </Routes>
            <Footer />
            <Chatbot />
        </div>
    );
}
export default App