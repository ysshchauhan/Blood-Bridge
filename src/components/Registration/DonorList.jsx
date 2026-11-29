import React from "react";
import { acceptRequest } from "../../api/api";

const DonorList = ({ donors, requestId }) => {

    const handleAccept = async (donorId) => {
        const res = await acceptRequest({
            requestId,
            donorId
        });

        alert("Donor Phone: " + res.donorPhone);
    };

    return (
        <div>
            <h2>Available Donors</h2>

            {donors.length === 0 && <p>No donors found</p>}

            {donors.map((d) => (
                <div key={d._id} style={{ border: "1px solid gray", margin: "10px" }}>
                    <p>Name: {d.name}</p>
                    <p>Blood: {d.bloodGroup}</p>

                    <button onClick={() => handleAccept(d._id)}>
                        Accept
                    </button>
                </div>
            ))}
        </div>
    );
};

export default DonorList;