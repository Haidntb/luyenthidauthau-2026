import React, { useMemo } from 'react';
import { QuestionData } from '../types';
import { RefreshCcw, CheckCircle, XCircle, Trophy, TrendingUp, Award, FileText, ArrowRight, Eye, BookOpen, Star, Sparkles } from 'lucide-react';

interface ResultScreenProps {
  score: number;
  total: number;
  questions: QuestionData[];
  userAnswers: Record<number, number>;
  onRetake: () => void;
  onReview: () => void;
  onGoHome: () => void;
}

const ResultScreen: React.FC<ResultScreenProps> = ({
  score,
  total,
  questions,
  userAnswers,
  onRetake,
  onReview,
  onGoHome
}) => {
  const percentage = Math.round((score / total) * 100);

  // 2. Tính toán Top % giả lập
  const topPercent = useMemo(() => {
    if (percentage === 100) return 1;
    if (percentage === 0) return 99;
    const base = 100 - percentage;
    const variance = Math.floor(Math.random() * 5) - 2; 
    return Math.max(1, Math.min(99, base + variance));
  }, [percentage]);

  // 3. Logic Xếp loại và UX Writing (Friendly & Inspiring)
  const assessment = useMemo(() => {
    if (percentage > 90) {
      return {
        passed: true,
        rank: "XUẤT SẮC",
        title: "Tuyệt đỉnh! 🌟",
        desc: "Kiến thức cực kỳ vững vàng. Bạn chắc chắn sẽ là một chuyên gia xuất sắc!",
        color: "text-emerald-600",
        bgBadge: "bg-emerald-100",
        border: "border-emerald-200",
        icon: Trophy
      };
    } else if (percentage >= 80) {
      return {
        passed: true,
        rank: "GIỎI",
        title: "Làm rất tốt! 🚀",
        desc: "Kết quả ấn tượng. Chỉ cần ôn lại vài điểm nhỏ là đạt điểm tối đa.",
        color: "text-blue-600",
        bgBadge: "bg-blue-100",
        border: "border-blue-200",
        icon: Award
      };
    } else if (percentage >= 60) {
      return {
        passed: true,
        rank: "KHÁ",
        title: "Chúc mừng! 🎉",
        desc: "Bạn đã nắm được nền tảng. Hãy luyện tập thêm để đạt 'Xuất sắc'.",
        color: "text-indigo-600",
        bgBadge: "bg-indigo-100",
        border: "border-indigo-200",
        icon: CheckCircle
      };
    } else if (percentage >= 50) {
      return {
        passed: true,
        rank: "TRUNG BÌNH",
        title: "Vừa đủ điểm đạt 😅",
        desc: "Kết quả sít sao. Bạn nên dành thêm thời gian ôn luyện các câu sai.",
        color: "text-yellow-600",
        bgBadge: "bg-yellow-100",
        border: "border-yellow-200",
        icon: Star
      };
    } else {
      return {
        passed: false,
        rank: "CHƯA ĐẠT",
        title: "Đừng nản chí! 💪",
        desc: "Đây là cơ hội để nhận ra lỗ hổng kiến thức. Hãy ôn tập lại ngay!",
        color: "text-rose-600",
        bgBadge: "bg-rose-100",
        border: "border-rose-200",
        icon: Sparkles
      };
    }
  }, [percentage]);

  const scrollToDetails = () => {
    const element = document.getElementById('review-details-section');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 relative">
      
      {/* 2. Main Result Card */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 md:p-8 shadow-sm mb-4">
        <div className="flex flex-col md:flex-row gap-4 md:gap-8 items-center md:items-start">
          
          {/* Left: Score Circle Wrapper */}
          <div className="flex flex-col items-center shrink-0">
            <div className="w-32 h-32 md:w-48 md:h-48 relative flex items-center justify-center">
               <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="46" fill="none" stroke="#F3F4F6" strokeWidth="8" />
                <circle
                  cx="50"
                  cy="50"
                  r="46"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  strokeLinecap="round"
                  className={`${assessment.color} transition-all duration-1000 ease-out`}
                  strokeDasharray={`${2 * Math.PI * 46}`}
                  strokeDashoffset={`${2 * Math.PI * 46 * (1 - percentage / 100)}`}
                />
              </svg>
              <div className="flex flex-col items-center z-10">
                <span className="text-3xl md:text-5xl font-black text-gray-900 tracking-tighter">{score}</span>
                <span className="text-xs md:text-sm font-semibold text-gray-400 uppercase mt-1">/ {total} Điểm</span>
              </div>
            </div>
            
            {/* Rank Badge */}
            <div className={`mt-3 md:mt-6 ${assessment.bgBadge} ${assessment.color} px-4 py-1.5 md:px-6 md:py-2 rounded-full text-xs md:text-sm font-bold border ${assessment.border} uppercase tracking-wider flex items-center gap-2 shadow-sm`}>
               <assessment.icon className="w-3 h-3 md:w-4 md:h-4" />
               {assessment.rank}
            </div>
          </div>

          {/* Right: Detailed Info */}
          <div className="flex-1 space-y-3 md:space-y-6 w-full">
            <div className="text-center md:text-left">
              <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-1 md:mb-2">{assessment.title}</h2>
              <p className="text-sm md:text-base text-gray-600 leading-relaxed">{assessment.desc}</p>
            </div>

            {/* UPDATED: Single Stats Block */}
            <div className="bg-gray-50 rounded-xl p-3 md:p-4 border border-gray-100 flex items-center gap-3">
              <div className="bg-white p-2 rounded-lg shadow-sm border border-gray-100 shrink-0">
                <TrendingUp className="w-5 h-5 text-gray-700" />
              </div>
              <p className="text-sm md:text-base text-gray-900 font-medium">
                 Bạn nằm trong top <span className="font-bold text-gray-900 text-lg">{topPercent}%</span> thí sinh thi thử hôm nay.
              </p>
            </div>

            <div className="flex gap-3 pt-1">
               <button 
                onClick={onReview}
                className="flex-1 flex items-center justify-center gap-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-bold py-2.5 md:py-3.5 rounded-xl transition-all shadow-sm text-sm"
              >
                <BookOpen className="w-4 h-4" />
                Ôn tập
              </button>
              <button 
                onClick={onRetake}
                className="flex-1 flex items-center justify-center gap-2 bg-black text-white hover:bg-gray-800 font-bold py-2.5 md:py-3.5 rounded-xl transition-all shadow-md text-sm"
              >
                <RefreshCcw className="w-4 h-4" />
                Thi lại
              </button>
            </div>
            
            <div className="text-center md:hidden">
              <button 
                onClick={scrollToDetails}
                className="text-xs text-gray-500 hover:text-gray-800 font-medium flex items-center justify-center gap-1 mx-auto transition-colors"
              >
                <Eye className="w-3 h-3" />
                Xem chi tiết
              </button>
            </div>
          </div>
        </div>
      </div>
      
       {/* 3. Promo/CTA Section - UPDATED: Background Image + Overlay + Full Text */}
       <div className="relative rounded-xl overflow-hidden shadow-md mb-6 group min-h-[200px] flex flex-col justify-center">
          
          {/* Background Image */}
          <div className="absolute inset-0">
            <img 
              src="https://framerusercontent.com/images/fx6bkE3ViVq49T7Dmyd4o130aM.jpg" 
              alt="Chuyên gia đấu thầu" 
              className="w-full h-full object-cover"
            />
            {/* Overlay: Black with 20% opacity */}
            <div className="absolute inset-0 bg-black/20"></div>
          </div>

          {/* Content (Z-Index to stay on top) */}
          <div className="relative z-10 p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex-1">
              <h3 className="text-lg md:text-xl font-black text-white mb-2 uppercase tracking-tight leading-tight text-shadow-sm">
                ĐĂNG KÝ ÔN LUYỆN THI CHỨNG CHỈ CÙNG CHUYÊN GIA
              </h3>
              <p className="text-white text-sm md:text-base font-medium leading-relaxed max-w-2xl text-shadow-sm">
                Khóa học dành cho cán bộ, doanh nghiệp và cá nhân muốn nâng cao năng lực đấu thầu theo đúng quy định. Được hướng dẫn bởi chuyên gia giàu kinh nghiệm thực tế.
              </p>
            </div>

            {/* Button */}
            <a 
              href="https://ydc.vn" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="shrink-0 bg-white text-[#1E693D] hover:bg-gray-100 px-5 py-3 rounded-xl font-bold text-sm shadow-lg border border-transparent transition-all hover:shadow-xl flex items-center gap-2"
            >
              Tìm hiểu thêm
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
       </div>

       {/* 4. Detailed Answer Review Section */}
       <div id="review-details-section" className="space-y-4">
          <div className="flex items-center gap-3 mb-2">
             <div className="bg-gray-900 p-1.5 md:p-2 rounded-lg">
                <FileText className="w-4 h-4 md:w-5 md:h-5 text-white" />
             </div>
             <h3 className="text-lg md:text-xl font-bold text-gray-900">Chi tiết bài làm</h3>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {questions.map((q, idx) => {
              const userAnswer = userAnswers[idx];
              const isCorrect = userAnswer === q.answer;
              const isSkipped = userAnswer === undefined;
              
              return (
                <div key={idx} className="bg-white border border-gray-200 rounded-xl p-4 md:p-6 shadow-sm">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-bold text-xs md:text-sm text-gray-500 uppercase tracking-wider">Câu {idx + 1}</span>
                    {isSkipped ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] md:text-xs font-bold bg-orange-50 text-orange-600 border border-orange-100">
                        Chưa trả lời
                      </span>
                    ) : isCorrect ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] md:text-xs font-bold bg-green-50 text-green-600 border border-green-100">
                        <CheckCircle className="w-3 h-3" /> Chính xác
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] md:text-xs font-bold bg-red-50 text-red-600 border border-red-100">
                        <XCircle className="w-3 h-3" /> Sai
                      </span>
                    )}
                  </div>

                  <h4 className="text-gray-900 font-medium mb-3 text-sm md:text-lg leading-snug">{q.question}</h4>

                  <div className="space-y-2">
                    {q.options.map((option, optIdx) => {
                      const isOptionCorrect = optIdx === q.answer;
                      const isOptionSelected = optIdx === userAnswer;
                      
                      let containerClass = "border-gray-200 bg-white text-gray-600";
                      let icon = null;

                      if (isOptionCorrect) {
                        containerClass = "border-green-200 bg-green-50 text-green-800 font-medium ring-1 ring-green-500/20";
                        icon = <CheckCircle className="w-4 h-4 text-green-600 shrink-0" />;
                      } else if (isOptionSelected) {
                        containerClass = "border-red-200 bg-red-50 text-red-800 font-medium ring-1 ring-red-500/20";
                        icon = <XCircle className="w-4 h-4 text-red-600 shrink-0" />;
                      }

                      return (
                        <div key={optIdx} className={`p-2.5 md:p-3 rounded-lg border text-sm flex items-start gap-3 ${containerClass}`}>
                           <span className="shrink-0 pt-0.5 opacity-70">{String.fromCharCode(65 + optIdx)}.</span>
                           <span className="flex-1">{option}</span>
                           {icon}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
       </div>

    </div>
  );
};

export default ResultScreen;