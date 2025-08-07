import React, { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./ResultScreen.css";

const ResultScreen = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const { score, correctAnswers, totalQuestions, rawScore, maxScore } =
    location.state || {};

  useEffect(() => {
    if (score === undefined || score === null) {
      console.warn("⚠️ Không có dữ liệu điểm → quay lại trang chủ");
      navigate("/");
    }
  }, [score, navigate]);

  return (
    <div className="exam-wrapper">
      <div className="result-box">
        <h2>KẾT QUẢ</h2>

        <p className="score-point">Điểm: {score} / 10</p>

        <p className="score-detail">
          Tổng điểm : {rawScore} / {maxScore}
        </p>

        <p className="score-detail">
          Số câu đúng: {correctAnswers} / {totalQuestions}
        </p>

        <button className="back-button" onClick={() => navigate("/")}>
          ⬅ Quay lại trang đăng nhập
        </button>
      </div>
    </div>
  );
};

export default ResultScreen;
