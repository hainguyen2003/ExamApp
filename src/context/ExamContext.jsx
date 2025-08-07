import React, { createContext, useState, useEffect } from "react";
import socket, { registerStudent } from "../../electron/socket";

export const ExamContext = createContext();

export const ExamProvider = ({ children }) => {
  const [studentId, setStudentId] = useState("");
  const [examInfo, setExamInfo] = useState(null);
  const [studentList, setStudentList] = useState([]);
  const [examData, setExamData] = useState(null);
  const [answerKey, setAnswerKey] = useState(null);
  const [canStart, setCanStart] = useState(false);
  const [isLocked, setIsLocked] = useState(true);
  const [connectedStudents, setConnectedStudents] = useState({});
  const [extraTimeMap, setExtraTimeMap] = useState({});
  const [notification, setNotification] = useState("");
  const [forceSubmitFlag, setForceSubmitFlag] = useState(false);
  const [cachedExamData, setCachedExamData] = useState(null);
  const [appliedExtraMap, setAppliedExtraMap] = useState({});
  const [sessionDuration, setSessionDuration] = useState(0);
  const [examStartTimestamp, setExamStartTimestamp] = useState(null);

  useEffect(() => {
    if (studentId) {
      registerStudent(studentId);

      const savedDraft = localStorage.getItem(
        `draft_${studentId}_${examInfo?.id}`
      );
      let draftData = null;

     if (savedDraft && examInfo?.id && studentId) {
       const parsedDraft = JSON.parse(savedDraft);
       const remaining = localStorage.getItem(
         `remaining_${studentId}_${examInfo.id}`
       );
       const remainingSeconds = parseInt(remaining, 10) || 60;

       draftData = {
         examId: parsedDraft.examId,
         answers: parsedDraft,
         remainingTime: remainingSeconds,
         examFileName: parsedDraft.examFileName || "unknown",
       };
     }


      socket.emit("student_connected", {
        studentId,
        sessionId: examInfo?.id || null,
        timestamp: new Date().toISOString(),
        draftData,
      });

      console.log(`📨 student_connected(${studentId}) đã gửi`, { draftData });
    }
  }, [studentId, examInfo?.id, examData, extraTimeMap, examStartTimestamp]);

  useEffect(() => {
    socket.on("connect", () => {
      console.log("🔄 Socket reconnected");
      socket.emit("request_exam_session");
      console.log("📤 Gửi lại request_exam_session để nhận ca thi + danh sách");
      if (studentId) {
        registerStudent(studentId);
      }
    });
    return () => socket.off("connect");
  }, [studentId]);

  useEffect(() => {
    const handleExamSessionInfo = (info) => {
      setExamInfo(info);
      setSessionDuration(info?.duration || 0);
      console.log("📥 Nhận thông tin ca thi:", info);
    };

    const handleStudentList = (list) => {
      const standardizedList = list.map((s) => ({
        studentId: s["Mã SV"] || s.studentId,
        name: s["Họ tên"] || s.name,
        password: s["Mật khẩu"] || s.password,
        duration: s["Thời gian"] || s.duration || 0,
      }));
      setStudentList(standardizedList);
      console.log("📥 Nhận danh sách sinh viên:", standardizedList);
    };

   const handleExamData = (data) => {
     if (data?.studentId !== studentId) return;

     const isRestored = data?.restored === true;
     const isFirstLoad = !examData; // lần đầu mở đề thi

     if (isFirstLoad || isRestored) {
       console.log("📥 Nhận dữ liệu đề thi của SV (hợp lệ)");
       if (canStart) {
         openExamData(data);
       } else {
         setCachedExamData(data);
       }
     } else {
       console.warn("⛔ Đề thi chưa được giáo viên duyệt để khôi phục.");
     }
   };

    const handleControlCommand = ({ command, data = {} }) => {
      console.log("📥 Nhận lệnh:", command, data);
      switch (command) {
        case "start_exam":
          setCanStart(true);
          setIsLocked(false);
          setNotification("✅ Bài thi đã bắt đầu.");
          setExamStartTimestamp(Date.now());
          if (cachedExamData?.studentId === studentId) {
            openExamData(cachedExamData);
            setCachedExamData(null);
          }
          break;

        case "stop_exam": {
          const isForMe =
            data?.studentId === studentId || data?.individualStop === true;
          if (isForMe) {
            setIsLocked(true);
            setNotification(
              "⛔ Bài thi của bạn đã bị dừng do vi phạm quy chế."
            );
          } else {
            setIsLocked(true);
            setNotification(
              "⏸️ Bài thi đã tạm dừng. Vui lòng chờ giáo viên tiếp tục."
            );
          }
          break;
        }

        case "resume_exam":
          setIsLocked(false);
          setNotification("▶️ Bài thi đã được tiếp tục.");
          break;

        case "force_submit": {
          const target = data?.targetStudentId;
          const targetList = data?.targetList || [];
          const forceAll = data?.forceAll ?? false;

          const shouldSubmit =
            forceAll || target === studentId || targetList.includes(studentId);

          if (shouldSubmit) {
            setNotification("📤 Bài thi đã được thu. Hệ thống đang nộp bài...");
            setForceSubmitFlag(true);
          } else {
            console.log("⏳ Sinh viên chưa trong danh sách thu bài → chờ tiếp");
          }
          break;
        }

        case "update_time":
          if (Array.isArray(data.addedTimeList)) {
            const entry = data.addedTimeList.find(
              (e) => e.studentId === studentId
            );
            if (
              entry &&
              typeof entry.addedMinutes === "number" &&
              entry.addedMinutes > 0
            ) {
              const addedSeconds = entry.addedMinutes * 60;
              const key = `${entry.studentId}_${examInfo?.id}`;
              setExtraTimeMap((prev) => ({
                ...prev,
                [key]: (prev[key] || 0) + addedSeconds,
              }));
              console.log(`⏱ Cộng thêm ${addedSeconds} giây cho ${studentId}`);
              setNotification(
                `🕒 Bạn được cộng thêm ${entry.addedMinutes} phút làm bài.`
              );
            }
          } else {
            console.warn("⚠️ Dữ liệu update_time không hợp lệ:", data);
          }
          break;

        default:
          console.warn("⚠️ Lệnh không xác định:", command);
      }
    };

    socket
      .off("exam_session_info")
      .on("exam_session_info", handleExamSessionInfo);
    socket.off("student_list").on("student_list", handleStudentList);
    socket.off("exam_data").on("exam_data", handleExamData);
    socket.off("controlCommand").on("controlCommand", handleControlCommand);

    return () => {
      socket.off("exam_session_info", handleExamSessionInfo);
      socket.off("student_list", handleStudentList);
      socket.off("exam_data", handleExamData);
      socket.off("controlCommand", handleControlCommand);
    };
  }, [
    studentId,
    canStart,
    cachedExamData,
    examInfo,
    sessionDuration,
    examData,
  ]);

  useEffect(() => {
    if (notification) {
      const timeout = setTimeout(() => setNotification(""), 5000);
      return () => clearTimeout(timeout);
    }
  }, [notification]);

  const openExamData = (data) => {
    const rawFileName = data.examFileName || "";
    const cleanFileName = rawFileName.replace(/\.json$/i, "");

    const standardizedQuestions = (data.questions || []).map((q) => ({
      ...q,
      score: q.score || 1,
    }));

    setExamData({
      examId: data.examId,
      duration: data.duration,
      studentId: data.studentId,
      questions: standardizedQuestions,
      examFileName: cleanFileName,
    });

    if (data.answerKey && Object.keys(data.answerKey).length > 0) {
      setAnswerKey(data.answerKey);
    } else {
      const generatedAnswerKey = {};
      standardizedQuestions.forEach((q) => {
        const correctIndexes = [];
        q.answers?.forEach((opt, idx) => {
          if (opt.correct === true) correctIndexes.push(idx);
        });
        generatedAnswerKey[q.id] = correctIndexes;
      });
      setAnswerKey(generatedAnswerKey);
    }
  };

  return (
    <ExamContext.Provider
      value={{
        studentId,
        setStudentId,
        examInfo,
        studentList,
        examData,
        setExamData,
        answerKey,
        canStart,
        setCanStart,
        isLocked,
        setIsLocked,
        extraTimeMap,
        setExtraTimeMap,
        notification,
        setNotification,
        forceSubmitFlag,
        setForceSubmitFlag,
        appliedExtraMap,
        setAppliedExtraMap,
        examStartTimestamp,
        setExamStartTimestamp,
      }}
    >
      {children}
    </ExamContext.Provider>
  );
};
