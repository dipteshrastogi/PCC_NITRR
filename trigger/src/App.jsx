import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Trigger from "./Trigger.jsx"


function App() {

  return (
    <Router>
      <div className="min-h-screen bg-zinc-950 text-white">
        <div className="p-6">
          <Routes>
            <Route path="/" element={<Trigger />} />
          </Routes>
        </div>
      </div>
    </Router>
  )
}

export default App