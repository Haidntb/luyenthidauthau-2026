import React from 'react';
import { ArrowLeft, BookOpen, ChevronRight, Loader2 } from 'lucide-react';
import { Logo } from './Logo';

interface TopicItem {
  name: string;
  count: number;
}

interface TopicSelectScreenProps {
  topics: TopicItem[];
  descriptions: Record<string, string>;
  isLoading: boolean;
  onSelect: (topic: string) => void;
  onBack: () => void;
}

const TopicSelectScreen: React.FC<TopicSelectScreenProps> = ({ topics, descriptions, isLoading, onSelect, onBack }) => {
  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col">
      <div className="flex-1 flex flex-col items-center p-4 md:p-8 w-full max-w-3xl mx-auto">
        {/* Header */}
        <div className="w-full flex items-center mb-6 md:mb-10">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-gray-500 hover:text-gray-800 transition-colors text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại
          </button>
        </div>

        <div className="text-center mb-6 md:mb-10 w-full">
          <div className="flex justify-center mb-3 md:mb-5">
            <Logo className="w-10 h-10 md:w-16 md:h-16" />
          </div>
          <h1 className="text-xl md:text-3xl font-bold text-gray-900 mb-2">Học Theo Chủ Đề</h1>
          <p className="text-gray-500 text-sm md:text-base">
            Chọn một chủ đề để ôn luyện chuyên sâu — câu hỏi theo thứ tự, phản hồi ngay sau mỗi câu
          </p>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center gap-3 mt-10">
            <Loader2 className="w-8 h-8 text-gray-400 animate-spin" />
            <p className="text-gray-500 text-sm">Đang tải danh sách chủ đề...</p>
          </div>
        ) : topics.length === 0 ? (
          <div className="text-center mt-10">
            <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">Chưa có chủ đề nào trong ngân hàng câu hỏi.</p>
          </div>
        ) : (
          <div className="w-full space-y-3">
            {topics.map(({ name, count }) => (
              <button
                key={name}
                onClick={() => onSelect(name)}
                className="w-full bg-white border border-gray-200 rounded-xl p-4 md:p-5 flex items-center justify-between text-left hover:border-gray-400 hover:shadow-sm transition-all group"
              >
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg bg-gray-100 flex items-center justify-center shrink-0 group-hover:bg-gray-200 transition-colors mt-0.5">
                    <BookOpen className="w-4 h-4 md:w-5 md:h-5 text-gray-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-gray-800 text-sm md:text-base">{name}</span>
                      {count > 0 && (
                        <span className="inline-block px-2 py-0.5 bg-gray-100 text-gray-500 text-[10px] md:text-xs font-bold rounded-full shrink-0">
                          {count} câu
                        </span>
                      )}
                    </div>
                    {descriptions[name] && (
                      <p className="text-gray-400 text-xs md:text-sm mt-0.5 leading-snug line-clamp-2">
                        {descriptions[name]}
                      </p>
                    )}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-gray-600 transition-colors shrink-0 ml-2" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TopicSelectScreen;
