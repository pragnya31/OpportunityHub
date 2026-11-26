
import { Routes, Route } from "react-router-dom";

import Applications from "./pages/applications";
import Home from "./pages/home";
import Explore from "./pages/explore";
import OpportunityDetails from "./pages/opportunityDetails";
import Saved from "./pages/saved";
import Calendar from "./pages/calendar";
import Login from "./pages/login";
import Register from "./pages/register";

import Navbar from "./components/navbar";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <>
      <Navbar />

      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route
            path="/opportunity/:id"
            element={<OpportunityDetails />}
          />
          <Route path="/saved" element={<Saved />} />
          <Route path="/applications" element={<Applications />} />
          <Route path="/calendar" element={<Calendar />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;
