import React from 'react';

interface QuestionNavigatorProps {
  totalQuestions: number;
  currentQuestionIndex: number;
  answeredQuestions: Record<number, number>;
  onSelectQuestion: (index: number) => void;
}

const QuestionNavigator: React.FC<QuestionNavigatorProps> = ({
  totalQuestions,
  currentQuestionIndex,
  answeredQuestions,
  onSelectQuestion
}) => {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 h-full overflow-y-auto">
      <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Danh sách câu hỏi</h3>
      <div className="grid grid-cols-5 sm:grid-cols-5 md:grid-cols-4 lg:grid-cols-5 gap-2">
        {Array.from({ length: totalQuestions }).map((_, idx) => {
          const isActive = idx === currentQuestionIndex;
          const isAnswered = answeredQuestions[idx] !== undefined;

          let baseClasses = "flex items-center justify-center w-full aspect-square text-xs font-medium rounded transition-colors duration-150 border";
          
          let stateClasses = "";
          if (isActive) {
            stateClasses = "border-black bg-black text-white";
          } else if (isAnswered) {
            stateClasses = "border-gray-300 bg-gray-100 text-gray-700 hover:border-gray-400";
          } else {
            stateClasses = "border-gray-200 text-gray-400 hover:border-gray-300 hover:text-gray-600 bg-white";
          }

          return (
            <button
              key={idx}
              onClick={() => onSelectQuestion(idx)}
              className={`${baseClasses} ${stateClasses}`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default QuestionNavigator;