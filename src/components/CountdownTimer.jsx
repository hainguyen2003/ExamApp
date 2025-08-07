import React, { useState, useEffect, useRef } from "react";

const CountdownTimer = ({
  minutes,
  onTimeUp,
  extraSeconds = 0,
  isLocked = false,
  studentId,
  examId,
  appliedExtraMap,
  setAppliedExtraMap,
  onTimeChange,
}) => {
  const key = `remaining_${studentId}_${examId}`;
  const stored = localStorage.getItem(key);
  const [secondsLeft, setSecondsLeft] = useState(
    stored ? parseInt(stored) : minutes * 60
  );

  const timerRef = useRef(null);

  // Reset lại khi SV hoặc đề đổi nhưng không reset nếu có localStorage
  useEffect(() => {
    if (!stored) {
      const initial = minutes * 60;
      setSecondsLeft(initial);
      if (onTimeChange) onTimeChange(initial);
      console.log("🔁 Không có bản lưu → Reset về:", initial, "giây");
    } else {
      console.log("⏪ Khôi phục thời gian từ localStorage:", stored, "giây");
    }

    if (studentId && examId) {
      const key = `${studentId}_${examId}`;
      setAppliedExtraMap((prev) => ({
        ...prev,
        [key]: 0,
      }));
    }
  }, [minutes, studentId, examId, setAppliedExtraMap]);

  // Xử lý cộng thêm thời gian
  useEffect(() => {
    const key = `${studentId}_${examId}`;
    const alreadyAdded = appliedExtraMap?.[key] || 0;
    const diff = extraSeconds - alreadyAdded;

    if (diff > 0) {
      setSecondsLeft((prev) => {
        const updated = prev + diff;
        if (onTimeChange) onTimeChange(updated);
        localStorage.setItem(
          `remaining_${studentId}_${examId}`,
          updated.toString()
        );
        console.log(`⏱ Thêm ${diff} giây → Còn lại: ${updated}`);
        return updated;
      });

      setAppliedExtraMap((prev) => ({
        ...prev,
        [key]: extraSeconds,
      }));
    }
  }, [extraSeconds, studentId, examId, appliedExtraMap, setAppliedExtraMap]);

  // Đếm ngược
  useEffect(() => {
    clearInterval(timerRef.current);

    if (isLocked) {
      console.log("⏸️ Tạm dừng đồng hồ vì đang bị khoá");
      return;
    }

    timerRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        const updated = prev - 1;
        const safeTime = Math.max(updated, 0);

        if (onTimeChange) onTimeChange(safeTime);
        if (studentId && examId) {
          localStorage.setItem(
            `remaining_${studentId}_${examId}`,
            safeTime.toString()
          );
        }

        if (updated <= 0) {
          clearInterval(timerRef.current);
          onTimeUp?.();
          return 0;
        }

        return updated;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [isLocked, onTimeUp, onTimeChange]);

  const formatTime = (totalSeconds) => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(
      2,
      "0"
    )}`;
  };

  return <div className="countdown-timer">{formatTime(secondsLeft)}</div>;
};

export default CountdownTimer;
