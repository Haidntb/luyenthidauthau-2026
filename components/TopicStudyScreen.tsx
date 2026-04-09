import React, { useState } from 'react';
import { QuestionData } from '../types';
import { CheckCircle, XCircle, Home, ChevronRight, Trophy } from 'lucide-react';
import confetti from 'canvas-confetti';

interface TopicStudyScreenProps {
  questions: QuestionData[];
  topic: string;
  onExit: () => void;
}

const TopicStudyScreen: React.FC<TopicStudyScreenProps> = ({ questions, topic, onExit }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [stats, setStats] = useState({ correct: 0, total: 0 });
  const [isFinished, setIsFinished] = useState(false);

  const currentQuestion = questions[currentIndex];
  const isLastQuestion = currentIndex === questions.length - 1;

  const handleAnswer = (optionIdx: number) => {
    if (selectedAnswer !== null) return;

    setSelectedAnswer(optionIdx);
    const isCorrect = optionIdx === currentQuestion.answer;

    if (isCorrect) {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#22c55e', '#16a34a', '#86efac', '#000000'],
        disableForReducedMotion: true
      });
    }

    setStats(prev => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      total: prev.total + 1
    }));
  };

  const handleNext = () => {
    if (isLastQuestion) {
      setIsFinished(true);
      return;
    }
    setCurrentIndex(prev => prev + 1);
    setSelectedAnswer(null);
  };

  if (isFinished) {
    const percentage = Math.round((stats.correct / stats.total) * 100);
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F9FAFB] p-4">
        <div className="bg-white border border-gray-200 rounded-2xl p-8 md:p-12 max-w-lg w-full text-center shadow-sm">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
              <Trophy className="w-8 h-8 text-gray-900" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-1">Hoàn thành!</h2>
          <p className="text-gray-500 text-sm mb-6">{topic}</p>

          <div className="bg-gray-50 rounded-xl p-6 mb-6">
            <div className="text-5xl font-bold text-gray-900 mb-1">{stats.correct}<span className="text-2xl text-gray-400">/{stats.total}</span></div>
            <div className="text-gray-500 text-sm">câu trả lời đúng</div>
            <div className="mt-3 text-2xl font-bold text-gray-700">{percentage}%</div>
          </div>

          <button
            onClick={onExit}
            className="w-full bg-black text-white py-3 rounded-lg hover:bg-gray-800 transition-colors font-bold uppercase tracking-wider text-sm"
          >
            Về trang chủ
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[100dvh] flex flex-col bg-[#F9FAFB] md:py-6 md:px-4 max-w-7xl mx-auto w-full">

      {/* HEADER */}
      <header className="shrink-0 flex justify-between items-center bg-white p-3 md:p-4 md:rounded-xl border-b md:border border-gray-200 shadow-sm z-20">
        <div className="flex flex-col">
          <h1 className="text-sm md:text-lg font-bold text-gray-900 leading-tight truncate max-w-[200px] md:max-w-sm">{topic}</h1>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-[10px] md:text-xs font-semibold text-gray-500 uppercase">
              Câu <span className="text-gray-900">{currentIndex + 1}</span>/{questions.length}
            </span>
            <span className="text-[10px] md:text-xs font-semibold text-green-600 uppercase">Đúng: {stats.correct}</span>
          </div>
        </div>

        <button
          onClick={onExit}
          className="flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 text-xs md:text-sm font-bold text-gray-600 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200 uppercase tracking-wider"
        >
          <Home className="w-4 h-4" />
          <span className="hidden sm:inline">Thoát</span>
        </button>
      </header>

      {/* BODY */}
      <div className="flex-1 overflow-hidden flex flex-col mt-0 md:mt-4">
        <main className="flex-1 flex flex-col bg-white md:bg-transparent md:border-0 h-full overflow-hidden">
          <div className="bg-white md:border border-gray-200 md:rounded-xl flex-1 flex flex-col md:shadow-sm h-full overflow-hidden">

            {/* SCROLLABLE AREA */}
            <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
              <div className="mb-4">
                <span className="inline-block px-3 py-1 bg-gray-100 text-gray-600 text-[10px] md:text-xs font-bold uppercase rounded-full mb-3 tracking-wider">
                  Câu {currentIndex + 1} / {questions.length}
                </span>
                <h2 className="text-base md:text-xl font-medium text-gray-900 leading-relaxed text-justify">
                  {currentQuestion.question}
                </h2>
              </div>

              <div className="space-y-2 md:space-y-4">
                {currentQuestion.options.map((option, idx) => {
                  const isCorrectAnswer = currentQuestion.answer === idx;
                  const isSelected = selectedAnswer === idx;
                  const label = String.fromCharCode(65 + idx);

                  let containerClass = "border-gray-200 hover:border-gray-400 hover:bg-gray-50";
                  let textClass = "text-gray-700";

                  if (selectedAnswer !== null) {
                    if (isCorrectAnswer) {
                      containerClass = "bg-green-50 border-green-200 ring-1 ring-green-500/10";
                      textClass = "text-green-900 font-medium";
                    } else if (isSelected && !isCorrectAnswer) {
                      containerClass = "bg-red-50 border-red-200 ring-1 ring-red-500/10";
                      textClass = "text-red-900 font-medium";
                    } else {
                      containerClass = "opacity-50 border-gray-100 cursor-not-allowed bg-gray-50";
                      textClass = "text-gray-400";
                    }
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => handleAnswer(idx)}
                      disabled={selectedAnswer !== null}
                      className={`w-full text-left p-3.5 md:p-5 rounded-lg border transition-all duration-200 flex items-start group ${containerClass}`}
                    >
                      <span className={`flex-shrink-0 w-6 md:w-8 font-semibold text-sm md:text-lg mt-0.5 md:mt-0 ${textClass}`}>
                        {label}.
                      </span>
                      <span className={`text-sm md:text-lg leading-snug md:leading-relaxed ${textClass}`}>
                        {option}
                      </span>
                      {selectedAnswer !== null && isCorrectAnswer && (
                        <CheckCircle className="w-5 h-5 text-green-600 shrink-0 ml-2 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* FIXED FOOTER */}
            <div className="shrink-0 p-3 md:p-6 border-t border-gray-100 bg-white z-10">
              {selectedAnswer === null ? (
                <div className="flex justify-center py-2">
                  <p className="text-xs md:text-sm text-gray-400 font-medium italic">Chọn một đáp án để xem kết quả</p>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row justify-between items-center animate-in slide-in-from-bottom-2 duration-300 gap-3">
                  <div className="w-full sm:flex-1">
                    {selectedAnswer === currentQuestion.answer ? (
                      <div className="flex items-center gap-2 bg-green-50 text-green-700 px-3 py-2 md:px-4 md:py-3 rounded-lg border border-green-100 text-xs md:text-sm font-bold uppercase tracking-tight">
                        <CheckCircle className="w-4 h-4 md:w-5 md:h-5" />
                        <span>Chính xác! Tiếp tục phát huy nhé</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 bg-red-50 text-red-700 px-3 py-2 md:px-4 md:py-3 rounded-lg border border-red-100 text-xs md:text-sm font-bold uppercase tracking-tight">
                        <XCircle className="w-4 h-4 md:w-5 md:h-5" />
                        <span>Sai rồi! Đáp án đúng là {String.fromCharCode(65 + currentQuestion.answer)}</span>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={handleNext}
                    className="w-full sm:w-auto flex items-center justify-center bg-black text-white px-8 py-3 rounded-lg hover:bg-gray-800 transition-colors font-bold text-xs md:text-sm uppercase tracking-wider shadow-md min-w-[140px]"
                  >
                    {isLastQuestion ? 'Hoàn thành' : (
                      <>
                        Tiếp theo
                        <ChevronRight className="w-4 h-4 ml-1" />
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

          </div>
        </main>
      </div>
    </div>
  );
};

export default TopicStudyScreen;
