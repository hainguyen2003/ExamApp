// main.jsx
import React from "react";
import ReactDOM from "react-dom/client";
// import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HashRouter, Routes, Route } from "react-router-dom";


import App from "./App";
import ExamScreen from "./components/ExamScreen";
import ResultScreen from "./components/ResultScreen"; 
import WaitingScreen from "./components/WaitingScreen";
import { ExamProvider } from "./context/ExamContext"; 

import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ExamProvider>
      {/* <BrowserRouter></BrowserRouter> */}
      <HashRouter>
        <Routes>
          <Route path="/" element={<App />} />
          <Route path="/waiting" element={<WaitingScreen />} />
          <Route path="/exam" element={<ExamScreen />} />
          <Route path="/result" element={<ResultScreen />} />
        </Routes>
      </HashRouter>
    </ExamProvider>
  </React.StrictMode>
);