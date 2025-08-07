export const calculateScore = (questions, answers, answerKey) => {
  let totalScore = 0; // tổng điểm đúng
  let maxScore = 0; // tổng điểm tối đa

  questions.forEach((q) => {
    const userAns = answers[q.id] || [];
    const correct = answerKey[q.id] || [];

    // Kiểm tra câu trả lời đúng hoàn toàn
    const isCorrect =
      userAns.length === correct.length &&
      userAns.every((val) => correct.includes(val));

    if (isCorrect) {
      totalScore += q.score || 1; // nếu đúng thì cộng điểm câu đó, mặc định 1
    }

    maxScore += q.score || 1; // cộng vào tổng điểm tối đa
  });

  return {
    score: totalScore, // tổng điểm đúng
    total: maxScore, // tổng điểm tối đa
  };
};

export const calculateFinalScore = (earnedScore, maxScore) => {
  if (maxScore === 0) return 0;
  const raw = (earnedScore / maxScore) * 10;
  return Math.round(raw * 10) / 10; 
};
