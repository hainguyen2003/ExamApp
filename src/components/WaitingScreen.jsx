import React, { useEffect, useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import socket from "../../electron/socket";
import { ExamContext } from "../context/ExamContext";
import "./WaitingScreen.css";

const WaitingScreen = () => {
  const navigate = useNavigate();
  const { examData, canStart } = useContext(ExamContext);
  const [status, setStatus] = useState(
    "⏳ Vui lòng chờ giáo viên phát lệnh bắt đầu thi..."
  );

  useEffect(() => {
    // đủ đk chuyển tab
    if (canStart && examData?.questions?.length > 0) {
      console.log("✅ Đủ điều kiện → sang trang làm bài");
      navigate("/exam");
    }
  }, [canStart, examData]);

  return (
    <div className="waiting-wrapper">
      <div className="waiting-box">
        <h2>
          🎓 Mã sinh viên:{" "}
          <strong>{examData?.studentId || "Đang xử lý..."}</strong>
        </h2>
        <p>{status}</p>
        {/* <button onClick={() => navigate("/")} className="back-button">
          ⬅ Trở về trang chủ
        </button> */}
      </div>
    </div>
  );
};

export default WaitingScreen;
