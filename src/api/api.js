const API = "/api";

const handleResponse = async (res) => {
  const text = await res.text();
  if (!text) throw new Error("Server returned an empty response. Is the backend running?");
  try {
    const data = JSON.parse(text);
    if (!res.ok) throw new Error(data.error || data.message || `Server error (${res.status})`);
    return data;
  } catch (e) {
    if (e instanceof SyntaxError) throw new Error(`Server returned invalid JSON (${res.status}). Is the backend running on port 5000?`);
    throw e;
  }
};

export const registerDonor = async (data) => {
  const res = await fetch(`${API}/donor/register`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data)
  });
  return handleResponse(res);
};

export const loginDonor = async (phone) => {
  const res = await fetch(`${API}/donor/login`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone })
  });
  return handleResponse(res);
};

export const loginReceiver = async (phone) => {
  const res = await fetch(`${API}/request/login`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone })
  });
  return handleResponse(res);
};

export const createRequest = async (data) => {
  const res = await fetch(`${API}/request/create`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data)
  });
  return handleResponse(res);
};

export const acceptRequest = async (requestId, donorId) => {
  const res = await fetch(`${API}/request/accept`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ requestId, donorId })
  });
  return handleResponse(res);
};

export const getDonorStats = async (phone) => {
  const res = await fetch(`${API}/donor/stats/${phone}`);
  return handleResponse(res);
};

export const getReceiverStats = async (phone) => {
  const res = await fetch(`${API}/request/stats/${phone}`);
  return handleResponse(res);
};

export const getAllRequests = async (bloodGroup = "", city = "", pincode = "") => {
  const params = new URLSearchParams();
  if (bloodGroup) params.append("bloodGroup", bloodGroup);
  if (city) params.append("city", city);
  if (pincode) params.append("pincode", pincode);
  const res = await fetch(`${API}/request/all?${params.toString()}`);
  return handleResponse(res);
};

export const getLeaderboard = async () => {
  const res = await fetch(`${API}/donor/leaderboard`);
  return handleResponse(res);
};

export const postComment = async (data) => {
  const res = await fetch(`${API}/comments`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data)
  });
  return handleResponse(res);
};

export const getDonorsByArea = async (pincode, bloodGroup = "") => {
  const params = new URLSearchParams();
  if (bloodGroup) params.append("bloodGroup", bloodGroup);
  const res = await fetch(`${API}/donor/area/${pincode}?${params.toString()}`);
  return handleResponse(res);
};