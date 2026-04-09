import React, { useState, useEffect } from 'react';
import { QuestionData } from '../types';
import { CheckCircle, XCircle, Loader2, Home, ChevronRight } from 'lucide-react';
import confetti from 'canvas-confetti';

interface ReviewScreenProps {
  fetchMoreQuestions: () => Promise<QuestionData[]>;
  onExit: () => void;
}

const ReviewScreen: React.FC<ReviewScreenProps> = ({ fetchMoreQuestions, onExit }) => {
  const [questions, setQuestions] = useState<QuestionData[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [stats, setStats] = useState({ correct: 0, total: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);

  // Initial load
  useEffect(() => {
    loadInitialQuestions();
  }, []);

  const loadInitialQuestions = async () => {
    setIsLoading(true);
    const initialBatch = await fetchMoreQuestions();
    setQuestions(initialBatch);
    setIsLoading(false);
  };

  const handleFetchMore = async () => {
    setIsFetchingMore(true);
    const newBatch = await fetchMoreQuestions();
    setQuestions(prev => [...prev, ...newBatch]);
    setIsFetchingMore(false);
  };

  const handleAnswer = (optionIdx: number) => {
    if (selectedAnswer !== null) return; // Prevent changing answer

    setSelectedAnswer(optionIdx);
    const currentQuestion = questions[currentIndex];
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
    const nextIndex = currentIndex + 1;
    
    if (nextIndex >= questions.length - 2 && !isFetchingMore) {
      handleFetchMore();
    }

    if (nextIndex < questions.length) {
      setCurrentIndex(nextIndex);
      setSelectedAnswer(null);
    }
  };

  if (isLoading && questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F9FAFB]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-black animate-spin" />
          <p className="text-gray-500 font-medium">Đang tải câu hỏi ôn tập...</p>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];

  if (!currentQuestion) {
     return (
        <div className="h-[100dvh] flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin" />
        </div>
     )
  }

  return (
    <div className="h-[100dvh] flex flex-col bg-[#F9FAFB] md:py-6 md:px-4 max-w-7xl mx-auto w-full">
      
      {/* 1. HEADER (Fixed at top) */}
      <header className="shrink-0 flex justify-between items-center bg-white p-3 md:p-4 md:rounded-xl border-b md:border border-gray-200 shadow-sm z-20">
        <div className="flex flex-col">
          <h1 className="text-sm md:text-lg font-bold text-gray-900 leading-tight">Ôn tập kiến thức</h1>
          <div className="flex items-center gap-2 mt-0.5">
             <span className="text-[10px] md:text-xs font-semibold text-gray-500 uppercase">Đã làm: <span className="text-gray-900">{stats.total}</span></span>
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

      {/* 2. BODY CONTAINER (Main Scrollable Content) */}
      <div className="flex-1 overflow-hidden flex flex-col mt-0 md:mt-4">
        <main className="flex-1 flex flex-col bg-white md:bg-transparent md:border-0 h-full overflow-hidden">
          <div className="bg-white md:border border-gray-200 md:rounded-xl flex-1 flex flex-col md:shadow-sm h-full overflow-hidden">
            
            {/* SCROLLABLE AREA: Question & Options */}
            <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
              <div className="mb-4">
                <span className="inline-block px-3 py-1 bg-gray-100 text-gray-600 text-[10px] md:text-xs font-bold uppercase rounded-full mb-3 tracking-wider">
                  Câu hỏi ôn tập {currentIndex + 1}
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

            {/* FIXED FOOTER: Feedback and Navigation */}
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
                    {isFetchingMore && currentIndex >= questions.length - 1 ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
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

export default ReviewScreen;