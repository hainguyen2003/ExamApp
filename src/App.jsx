
import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { ExamContext } from "./context/ExamContext";
import { registerStudent } from "../electron/socket";

import "./App.css";
import logo from "./assets/react.svg";
import img1 from "./assets/desktop.jpg";
import img2 from "./assets/4to1.jpg";
import img3 from "./assets/t01.jpg";

const backgroundImages = [img1, img2, img3];

const App = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [inputId, setInputId] = useState(""); // Mã SV
  const [password, setPassword] = useState(""); // Mật khẩu

  const { setStudentId, studentList } = useContext(ExamContext);
  const navigate = useNavigate();

  React.useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % backgroundImages.length);
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  const handleLogin = () => {
    const id = inputId.trim().toUpperCase();
    const pass = password.trim();

    if (!id || !pass) {
      alert("Vui lòng nhập mã sinh viên và mật khẩu.");
      return;
    }

    const student = studentList.find((s) => s.studentId === id);
    if (!student) {
      alert("❌ Mã sinh viên không tồn tại.");
      return;
    }

    if (student.password !== pass) {
      alert("❌ Sai mật khẩu. Vui lòng thử lại.");
      return;
    }

    setStudentId(id);
    setTimeout(() => {
      registerStudent(id);
      navigate("/waiting");
    }, 0);
  };

  return (
    <div
      className="app transition-bg"
      style={{ backgroundImage: `url(${backgroundImages[currentIndex]})` }}
    >
      <header className="color-bar">
        <div className="logo-section">
          <img src={logo} alt="logo" className="logo-image" />
        </div>
        <div className="color-box h">H</div>
        <div className="color-box v">V</div>
        <div className="color-box n">N</div>
      </header>

      <main className="main">
        <h1 className="welcome-text">
          Chào mừng bạn đến với phần thi trắc nghiệm của học phần. <br />
          Chúc bạn làm bài thi thật tốt nhé !!!
        </h1>

        <div className="login-box">
          <h2>Đăng nhập</h2>
          <input
            type="text"
            placeholder="Mã sinh viên"
            value={inputId}
            onChange={(e) => setInputId(e.target.value)}
          />
          <input
            type="password"
            placeholder="Mật khẩu"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button onClick={handleLogin}>Đăng nhập</button>
        </div>
      </main>
    </div>
  );
};

export default App;
