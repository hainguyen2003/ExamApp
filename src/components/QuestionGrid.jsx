import React from "react";
import "./QuestionGrid.css";

const QuestionGrid = ({ questions, answers, current, onJump }) => {
  return (
    <div className="question-grid">
      {questions.map((q, idx) => {
        const isAnswered = answers[q.id] && answers[q.id].length > 0;
        const isActive = idx === current;

        return (
          <button
            key={q.id}
            className={`grid-item ${isAnswered ? "answered" : ""} ${
              isActive ? "active" : ""
            }`}
            onClick={() => onJump(idx)}
            title={`Câu ${idx + 1}`}
          >
            {idx + 1}
          </button>
        );
      })}
    </div>
  );
};

export default QuestionGrid;
