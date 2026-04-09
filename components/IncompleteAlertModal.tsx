import React from 'react';
import { AlertTriangle, ArrowLeft, ArrowRight } from 'lucide-react';

interface IncompleteAlertModalProps {
  remainingCount: number;
  onContinueQuiz: () => void;
  onSubmitAnyway: () => void;
}

const IncompleteAlertModal: React.FC<IncompleteAlertModalProps> = ({
  remainingCount,
  onContinueQuiz,
  onSubmitAnyway,
}) => {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-300 border border-gray-100">
        
        <div className="p-6 text-center">
          {/* Icon */}
          <div className="mx-auto bg-orange-50 w-16 h-16 rounded-full flex items-center justify-center mb-5 ring-8 ring-orange-50/50">
            <AlertTriangle className="w-8 h-8 text-orange-500" />
          </div>

          <h3 className="text-xl font-bold text-gray-900 mb-2">
            Chưa hoàn thành bài thi
          </h3>
          
          <p className="text-gray-500 text-sm leading-relaxed mb-6">
            Bạn còn <span className="font-bold text-orange-600 text-base">{remainingCount} câu hỏi</span> chưa được trả lời. 
            Điểm số có thể bị ảnh hưởng nếu bạn nộp bài ngay lúc này.
          </p>

          <div className="space-y-3">
            {/* Primary Action: Quay lại làm tiếp */}
            <button
              onClick={onContinueQuiz}
              className="w-full flex items-center justify-center bg-gray-900 hover:bg-black text-white font-bold py-3.5 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg group"
            >
              <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
              Quay lại làm tiếp
            </button>

            {/* Secondary Action: Nộp luôn */}
            <button
              onClick={onSubmitAnyway}
              className="w-full flex items-center justify-center bg-white border border-gray-200 text-gray-600 font-semibold py-3.5 rounded-xl hover:bg-gray-50 hover:text-gray-900 transition-colors"
            >
              Vẫn nộp bài
              <ArrowRight className="w-4 h-4 ml-2" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IncompleteAlertModal;