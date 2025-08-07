
import React from "react";
import "./ExamScreen.css";

const QuestionCard = React.forwardRef(
  ({ question, answer, onSelect, disabled, questionIndex }, ref) => {
    if (!question || !Array.isArray(question.answers)) {
      return (
        <div className="question-card error" ref={ref}>
          <p className="text-red-500">❌ Câu hỏi không hợp lệ.</p>
        </div>
      );
    }

    const handleChange = (index) => {
      if (disabled) return;

      if (question.multiple) {
        if (answer.includes(index)) {
          onSelect(answer.filter((i) => i !== index));
        } else {
          onSelect([...answer, index]);
        }
      } else {
        onSelect([index]);
      }
    };

    return (
      <div className="question-card" ref={ref}>
        <h3 className="question-title">
          <span className="question-index">Câu {questionIndex + 1}:</span>{" "}
          {question.content}
        </h3>
        <ul className="options-list">
          {question.answers.map((opt, idx) => (
            <li key={idx} className="option-item">
              <label>
                <input
                  type={question.multiple ? "checkbox" : "radio"}
                  checked={answer.includes(idx)}
                  onChange={() => handleChange(idx)}
                  disabled={disabled}
                />
                {opt.content}
              </label>
            </li>
          ))}
        </ul>
      </div>
    );
  }
);

export default QuestionCard;
