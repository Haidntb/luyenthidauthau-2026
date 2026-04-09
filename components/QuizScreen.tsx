import React, { useState } from 'react';
import { QuestionData } from '../types';
import Timer from './Timer';
import ProgressBar from './ProgressBar';
import QuestionNavigator from './QuestionNavigator';
import { ChevronLeft, ChevronRight, Menu, X } from 'lucide-react';

interface QuizScreenProps {
  questions: QuestionData[];
  currentQuestionIndex: number;
  userAnswers: Record<number, number>;
  timeRemaining: number;
  onAnswer: (questionIdx: number, answerIdx: number) => void;
  onNavigate: (index: number) => void;
  onTick: () => void;
  onSubmit: () => void;
}

const QuizScreen: React.FC<QuizScreenProps> = ({
  questions,
  currentQuestionIndex,
  userAnswers,
  timeRemaining,
  onAnswer,
  onNavigate,
  onTick,
  onSubmit
}) => {
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const currentQuestion = questions[currentQuestionIndex];
  
  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      onNavigate(currentQuestionIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentQuestionIndex > 0) {
      onNavigate(currentQuestionIndex - 1);
    }
  };

  const answeredCount = Object.keys(userAnswers).length;

  return (
    // LAYOUT TỔNG: Cố định chiều cao 100dvh (dynamic viewport height) để không bị thanh địa chỉ che trên mobile
    <div className="h-[100dvh] flex flex-col bg-[#F9FAFB] md:py-6 md:px-4 max-w-7xl mx-auto w-full">
      
      {/* 1. HEADER (Cố định ở trên) */}
      <header className="shrink-0 flex justify-between items-center bg-white p-3 md:p-4 md:rounded-xl border-b md:border border-gray-200 shadow-sm z-20">
        <div className="flex items-center gap-3 md:gap-4">
          <button 
            className="md:hidden p-2 text-gray-500 hover:bg-gray-50 rounded-lg -ml-2"
            onClick={() => setIsMobileNavOpen(true)}
          >
            <Menu className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-base md:text-lg font-semibold text-gray-900 hidden sm:block">Bài thi trắc nghiệm</h1>
            <p className="text-xs md:text-sm text-gray-500 font-medium whitespace-nowrap">Đã làm: <span className="text-gray-900 font-bold">{answeredCount}/{questions.length}</span></p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 md:gap-6">
          <div className="scale-90 origin-right md:scale-100">
             <Timer 
              timeRemaining={timeRemaining} 
              onTimeUp={onSubmit} 
              tick={onTick} 
            />
          </div>
          <button
            onClick={onSubmit}
            className="bg-black text-white px-3 py-1.5 md:px-4 md:py-2 rounded-lg hover:bg-gray-800 transition-colors text-xs md:text-sm font-bold uppercase tracking-wider whitespace-nowrap shadow-sm"
          >
            Nộp bài
          </button>
        </div>
      </header>

      {/* 2. PROGRESS BAR (Cố định) */}
      <div className="shrink-0 md:my-4 md:px-0">
        <ProgressBar current={answeredCount} total={questions.length} />
      </div>

      {/* 3. BODY CONTAINER (Chứa Sidebar + Nội dung chính) */}
      <div className="flex-1 flex overflow-hidden relative md:gap-6 mt-0 md:mt-2">
        
        {/* Sidebar (Desktop) */}
        <aside className="hidden md:block w-72 shrink-0 h-full overflow-y-auto border border-gray-200 rounded-xl bg-white">
          <QuestionNavigator 
            totalQuestions={questions.length}
            currentQuestionIndex={currentQuestionIndex}
            answeredQuestions={userAnswers}
            onSelectQuestion={onNavigate}
          />
        </aside>

        {/* Mobile Sidebar (Drawer) */}
        {isMobileNavOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <div 
              className="absolute inset-0 bg-black/20 backdrop-blur-sm"
              onClick={() => setIsMobileNavOpen(false)}
            />
            <div className="relative w-4/5 max-w-xs bg-white h-full shadow-2xl p-4 overflow-y-auto animate-in slide-in-from-left duration-200">
              <div className="flex justify-between items-center mb-4 border-b pb-2">
                <h2 className="font-semibold text-lg">Câu hỏi</h2>
                <button onClick={() => setIsMobileNavOpen(false)} className="p-2 bg-gray-50 rounded-full">
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              <QuestionNavigator 
                totalQuestions={questions.length}
                currentQuestionIndex={currentQuestionIndex}
                answeredQuestions={userAnswers}
                onSelectQuestion={(idx) => {
                  onNavigate(idx);
                  setIsMobileNavOpen(false);
                }}
              />
            </div>
          </div>
        )}

        {/* 4. MAIN CONTENT (Vùng hiển thị câu hỏi) */}
        <main className="flex-1 flex flex-col min-w-0 bg-white md:bg-transparent md:border-0 h-full">
          <div className="bg-white md:border border-gray-200 md:rounded-xl flex-1 flex flex-col md:shadow-sm h-full overflow-hidden">
            
            {/* SCROLLABLE AREA: Câu hỏi và Đáp án cuộn ở giữa */}
            <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
              <div className="mb-2 md:mb-4">
                <span className="inline-block px-3 py-1 bg-gray-100 text-gray-600 text-xs font-bold uppercase rounded-full mb-3 tracking-wider">
                  Câu hỏi {currentQuestionIndex + 1}
                </span>
                
                {/* Style giữ nguyên, chỉ chỉnh size chữ mobile cho gọn */}
                <h2 className="text-base md:text-xl font-medium text-gray-900 leading-relaxed text-justify">
                  {currentQuestion.question}
                </h2>
              </div>

              <div className="space-y-2 md:space-y-4 pb-2">
                {currentQuestion.options.map((option, idx) => {
                  const isSelected = userAnswers[currentQuestionIndex] === idx;
                  const label = String.fromCharCode(65 + idx); // A, B, C, D
                  
                  return (
                    <button
                      key={idx}
                      onClick={() => onAnswer(currentQuestionIndex, idx)}
                      // Mobile: p-3 để tiết kiệm diện tích. Desktop: p-5 như cũ
                      className={`w-full text-left p-3 md:p-5 rounded-lg border transition-all duration-200 flex items-start group ${
                        isSelected 
                          ? 'border-black bg-gray-50 ring-1 ring-black/5' 
                          : 'border-gray-200 hover:border-gray-400 hover:bg-gray-50'
                      }`}
                    >
                      {/* Label A, B, C */}
                      <span className={`flex-shrink-0 w-6 md:w-8 font-semibold text-sm md:text-lg mt-0.5 md:mt-0 ${isSelected ? 'text-gray-900' : 'text-gray-500'}`}>
                        {label}.
                      </span>
                      
                      {/* Option Text */}
                      <span className={`text-sm md:text-lg leading-snug md:leading-relaxed ${isSelected ? 'font-medium text-gray-900' : 'text-gray-700'}`}>
                        {option}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* FIXED FOOTER: Nút điều hướng cố định dưới đáy */}
            <div className="shrink-0 p-3 md:p-6 md:pt-6 border-t border-gray-100 bg-white z-10">
              <div className="flex justify-between items-center gap-3">
                <button
                  onClick={handlePrev}
                  disabled={currentQuestionIndex === 0}
                  className="flex-1 flex items-center justify-center px-4 py-3 text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed hover:text-black transition-colors font-bold uppercase tracking-wider text-xs md:text-sm rounded-lg bg-gray-50 hover:bg-gray-100 border border-gray-200 md:border-transparent md:bg-transparent"
                >
                  <ChevronLeft className="w-5 h-5 mr-1" />
                  Trước
                </button>
                
                {currentQuestionIndex === questions.length - 1 ? (
                  <button
                    onClick={onSubmit}
                    className="flex-[2] bg-black text-white px-8 py-3 rounded-lg hover:bg-gray-800 transition-colors font-medium shadow-md hover:shadow-lg uppercase text-xs md:text-sm tracking-wider"
                  >
                    Nộp bài
                  </button>
                ) : (
                  <button
                    onClick={handleNext}
                    className="flex-[2] flex items-center justify-center px-4 py-3 bg-black text-white hover:bg-gray-800 transition-colors font-bold uppercase tracking-wider text-xs md:text-sm rounded-lg shadow-sm"
                  >
                    Câu tiếp theo
                    <ChevronRight className="w-5 h-5 ml-1" />
                  </button>
                )}
              </div>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
};

export default QuizScreen;