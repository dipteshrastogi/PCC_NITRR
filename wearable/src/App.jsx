import React from "react";
import { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { useAuthStore } from "./stores/useAuthStore";
import LoginPage from "./components/LoginPage";
import SignupPage from "./components/SignupPage";
import HealthEchoWearable from "./components/HealthEchoWearable";


function App() {

  const {checkAuth} = useAuthStore();

  useEffect(()=>{
    checkAuth()
  },[])

  return (
    <>
      <Router>
        <div className="min-h-screen bg-zinc-950 text-white">
          <div className="p-6">
            <Routes>
              <Route path="/" element={<HealthEchoWearable />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
            </Routes>
          </div>
        </div>
      </Router>
      <Toaster />
    </>
    
  )
}

export default App