import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import NurseDashboard from "./NurseDashboard.jsx"


function App() {

  return (
    <Router>
      <div className="min-h-screen bg-zinc-950 text-white">
        <div className="p-6">
          <Routes>
            <Route path="/" element={<NurseDashboard />} />
          </Routes>
        </div>
      </div>
    </Router>
  )
}

export default App