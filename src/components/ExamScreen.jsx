import React, { useEffect, useState, useContext, useRef } from "react";
import { useNavigate } from "react-router-dom";
import CountdownTimer from "./CountdownTimer";
import QuestionCard from "./QuestionCard";
import QuestionGrid from "./QuestionGrid";
import { ExamContext } from "../context/ExamContext";
import socket from "../../electron/socket";
import SecureExamWrapper from "./SecureExamWrapper";

import "./ExamScreen.css";

const ExamScreen = () => {
  const {
    examData,
    examInfo,
    answerKey,
    canStart,
    studentId,
    studentList,
    extraTimeMap,
    isLocked,
    setIsLocked,
    notification,
    setNotification,
    forceSubmitFlag,
    setForceSubmitFlag,
    appliedExtraMap,
    setAppliedExtraMap,
  } = useContext(ExamContext);

  const questions = examData?.questions || [];
  const examId = examData?.examId || "unknown";
const cleanFileName = examData?.examFileName;
const fileList = examInfo?.examFiles || [];
const index = fileList.indexOf(cleanFileName);
const displayedExamName = index >= 0 ? `Đề thi số ${index + 1}` : cleanFileName;


  const studentInfo = studentList.find((s) => s.studentId === studentId);
  const studentName = studentInfo ? studentInfo.name : "?";

  const [answers, setAnswers] = useState({});
  const [timeUp, setTimeUp] = useState(false);
  const navigate = useNavigate();
  const draftKey = examData ? `draft_${studentId}_${examData.examId}` : null;
  const questionRefs = useRef([]);

  // ✅ Thêm state và hàm lấy thời gian còn lại
  const [currentRemainingTime, setCurrentRemainingTime] = useState(null);
  const getCurrentRemainingTime = () => currentRemainingTime;

  useEffect(() => {
    if (draftKey) {
      const saved = localStorage.getItem(draftKey);
      if (saved) {
        setAnswers(JSON.parse(saved));
      }
    }
  }, [draftKey]);

  useEffect(() => {
    if (Object.keys(answers).length > 0) {
      localStorage.setItem(draftKey, JSON.stringify(answers));
    }
  }, [answers, draftKey]);

  useEffect(() => {
    questionRefs.current = questionRefs.current.slice(0, questions.length);
  }, [questions]);

  const handleSelect = (qid, selectedIndexes) => {
    if (isLocked) return;
    const updated = { ...answers, [qid]: selectedIndexes };
    setAnswers(updated);
  };

  const calculateScoreWithWeights = (questions, answers, answerKey) => {
    let totalScore = 0;
    let maxScore = 0;

    questions.forEach((q) => {
      const scorePerQuestion = typeof q.score === "number" ? q.score : 1;
      const userAns = answers[q.id] || [];
      const correct = answerKey[q.id] || [];

      const isCorrect =
        userAns.length === correct.length &&
        userAns.every((val) => correct.includes(val));

      if (isCorrect) totalScore += scorePerQuestion;
      maxScore += scorePerQuestion;
    });

    return { score: totalScore, total: maxScore };
  };

  const calculateFinalScore = (score, total) => {
    if (total === 0) return 0;
    return Math.round((score / total) * 10 * 10) / 10;
  };

  const submitExamFinal = () => {
    const result = calculateScoreWithWeights(questions, answers, answerKey);
    const finalScore = calculateFinalScore(result.score, result.total);

    const indexToLetter = (index) => String.fromCharCode(65 + index);
    const convertedAnswers = {};
    questions.forEach((q) => {
      const selected = answers[q.id] || [];
      convertedAnswers[q.id] = selected.map(indexToLetter);
    });

   const payload = {
     studentId,
     sessionId: examId,
     sessionCode: examInfo?.code, 
     examId: examData.examId,
     examFileName: examData.examFileName,
     score: finalScore,
     answers: convertedAnswers,
   };


    socket.emit("submit_exam", payload);
    localStorage.removeItem(draftKey);
    localStorage.removeItem(`remaining_${studentId}_${examId}`); 

    navigate("/result", {
      state: {
        score: finalScore,
        rawScore: result.score,
        maxScore: result.total,
        correctAnswers: questions.filter((q) => {
          const userAns = answers[q.id] || [];
          const correct = answerKey[q.id] || [];
          return (
            userAns.length === correct.length &&
            userAns.every((val) => correct.includes(val))
          );
        }).length,
        totalQuestions: questions.length,
      },
    });

  };

  const handleSubmit = () => {
    if (!answerKey) {
      alert("❌ Chưa có bộ đề thi");
      return;
    }

    const confirm = window.confirm("📤 Bạn có chắc chắn muốn nộp bài không?");
    if (!confirm) return;

    submitExamFinal();
  };

  useEffect(() => {
    if (timeUp) submitExamFinal();
  }, [timeUp]);

  useEffect(() => {
    if (canStart) {
      setIsLocked(false);
      setNotification("✅ Bắt đầu thi");
    }
  }, [canStart, setIsLocked, setNotification]);

  useEffect(() => {
    if (forceSubmitFlag) {
      submitExamFinal();
      setForceSubmitFlag(false);
    }
  }, [forceSubmitFlag]);

  const handleTimeUp = () => setTimeUp(true);

  const mid = Math.ceil(questions.length / 2);
  const leftQuestions = questions.slice(0, mid);
  const rightQuestions = questions.slice(mid);

  // ✅ Gửi bản nháp định kỳ kèm thời gian còn lại
  useEffect(() => {
    const interval = setInterval(() => {
      if (studentId && examData && Object.keys(answers).length > 0) {
        socket.emit("temp_answer_update", {
          studentId,
          sessionId: examInfo?.id,
          examId: examData.examId,
          examFileName: examData.examFileName,
          answers,
          remainingTime: getCurrentRemainingTime(),
        });
        console.log("📤 Gửi bản nháp lên server:", answers);
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [studentId, examInfo?.id, examData, answers]);

  if (!examData || !answerKey) {
    return (
      <div className="exam-wrapper">
        <p className="text-center text-red-500">⛔ Không có bộ đề thi.</p>
      </div>
    );
  }

  if (!canStart) {
    return (
      <div className="exam-wrapper">
        <p className="text-center text-yellow-600">
          ⏳ Vui lòng chờ giáo viên xác nhận bắt đầu ca thi...
        </p>
      </div>
    );
  }

  return (
    <SecureExamWrapper>
      <div className="exam-wrapper">
        <div className="exam-top-bar improved-bar">
          <div className="exam-meta-left">
            <div className="meta-line">
              <strong>Mã SV:</strong> {studentId || "?"} — {studentName} |{" "}
              {/* <strong>Mã đề:</strong> {examId} */}
              <strong>Đề thi:</strong> {displayedExamName}
            </div>
            <div className="meta-line">
              <strong>Môn thi:</strong> {examInfo?.subject || "?"} |{" "}
              <strong>Ca thi:</strong> {examInfo?.code || "?"} |{" "}
              <strong>Ngày thi:</strong> {examInfo?.date || "?"}
            </div>
          </div>
          <div className="timer-box highlight-box">
            <span>⏱ Thời gian còn lại:</span>
            <CountdownTimer
              key={examData.examId}
              minutes={examData.duration}
              extraSeconds={extraTimeMap[`${studentId}_${examId}`] || 0}
              isLocked={isLocked}
              onTimeUp={handleTimeUp}
              studentId={studentId}
              examId={examData.examId}
              appliedExtraMap={appliedExtraMap}
              setAppliedExtraMap={setAppliedExtraMap}
              onTimeChange={setCurrentRemainingTime} // ✅ cập nhật
            />
          </div>
        </div>

        {notification && <div className="notification-bar">{notification}</div>}

        <div className="question-sidebar">
          <QuestionGrid
            questions={questions}
            answers={answers}
            current={null}
            onJump={(index) => {
              const target = questionRefs.current[index];
              const container = document.querySelector(".question-content");
              if (target && container) {
                const offsetTop = target.offsetTop;
                container.scrollTo({ top: offsetTop - 12, behavior: "smooth" });
              }
            }}
          />
        </div>

        <div className="question-content">
          <div className="question-columns">
            <div className="column-left">
              {leftQuestions.map((q, index) => (
                <QuestionCard
                  key={q.id}
                  ref={(el) => (questionRefs.current[index] = el)}
                  question={q}
                  answer={answers[q.id] || []}
                  onSelect={(indexes) => handleSelect(q.id, indexes)}
                  disabled={isLocked}
                  questionIndex={index}
                />
              ))}
            </div>
            <div className="column-right">
              {rightQuestions.map((q, index) => {
                const realIndex = index + mid;
                return (
                  <QuestionCard
                    key={q.id}
                    ref={(el) => (questionRefs.current[realIndex] = el)}
                    question={q}
                    answer={answers[q.id] || []}
                    onSelect={(indexes) => handleSelect(q.id, indexes)}
                    disabled={isLocked}
                    questionIndex={realIndex}
                  />
                );
              })}
            </div>
          </div>

          <div className="submit-area">
            <button onClick={handleSubmit} disabled={isLocked}>
              Nộp bài
            </button>
            <p className="note">
              Bạn có thể nộp bài bất kỳ lúc nào nếu đã hoàn thành.
            </p>
          </div>
        </div>
      </div>
    </SecureExamWrapper>
  );
};

export default ExamScreen;
