import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Sports from "./pages/Sports";
import Cafeteria from "./pages/Cafeteria";
import Medical from "./pages/Medical";
import Counselling from "./pages/Counselling";
import Navbar from "./components/Navbar";
import MyBookings from "./pages/MyBookings";
import Dashboard from "./pages/Dashboard";
import ForgotPassword from "./pages/ForgotPassword";
import MySchedule from "./pages/MySchedule";

function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/sports" element={<Sports />} />
        <Route path="/cafeteria" element={<Cafeteria />} />
        <Route path="/medical" element={<Medical />} />
        <Route path="/counselling" element={<Counselling />} />
        <Route path="/bookings" element={<MyBookings />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/schedule" element={<MySchedule />} />
      </Routes>
    </Router>
  );
}

export default App;