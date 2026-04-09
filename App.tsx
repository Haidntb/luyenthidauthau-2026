import React, { useState, useCallback, useEffect } from 'react';
import { MOCK_DATA_SOURCE, MOCK_TOPICS, TOTAL_QUESTIONS, QUIZ_DURATION_SECONDS, SECONDS_PER_QUESTION, TOPIC_DESCRIPTIONS } from './constants';
import { AppStatus, QuestionData } from './types';
import QuizScreen from './components/QuizScreen';
import ResultScreen from './components/ResultScreen';
import ReviewScreen from './components/ReviewScreen';
import TopicSelectScreen from './components/TopicSelectScreen';
import TopicStudyScreen from './components/TopicStudyScreen';
import CodeEntryModal from './components/CodeEntryModal';
import SubmissionModal from './components/SubmissionModal';
import IncompleteAlertModal from './components/IncompleteAlertModal';
import { Logo } from './components/Logo';
import { Loader2, Database, Zap, Clock, CheckCircle2, FileText, BookOpen } from 'lucide-react';
import { supabase } from './lib/supabase';

// --- CẤU HÌNH GOOGLE FORM ---
const GOOGLE_FORM_ACTION_URL = "https://docs.google.com/forms/d/e/1FAIpQLSeR7ALlad6-uWR44ZnlmSJYhwX9Old__o-0l8ZiBq6hdtNf4g/formResponse";

const GOOGLE_FORM_ENTRY_IDS = {
  NAME: "entry.999343871",
  PHONE: "entry.1672201817",
  EMAIL: "entry.887321622",
  SCORE: "entry.1273001285"
};

const USER_INFO_STORAGE_KEY = 'quiz_user_info_v1';

// --- HELPER: Fetch all questions (or filtered by topic) from Supabase, fall back to mock ---
async function fetchFromSupabase(topic?: string): Promise<{ data: QuestionData[]; isMock: boolean }> {
  if (supabase) {
    try {
      let query = supabase.from('questions').select('*');
      if (topic) {
        query = query.eq('topic', topic);
      }
      const { data, error } = await query;
      if (error) throw error;
      if (data && data.length > 0) {
        return { data: data as QuestionData[], isMock: false };
      }
    } catch (err) {}
  }
  const mockFiltered = topic
    ? MOCK_DATA_SOURCE.filter(q => q.topic === topic)
    : [...MOCK_DATA_SOURCE];
  return { data: mockFiltered, isMock: true };
}

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [questions, setQuestions] = useState<QuestionData[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [timeRemaining, setTimeRemaining] = useState(QUIZ_DURATION_SECONDS);
  const [isLoading, setIsLoading] = useState(false);
  const [usingMockData, setUsingMockData] = useState(false);

  const [showSubmissionModal, setShowSubmissionModal] = useState(false);
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);
  const [showIncompleteAlert, setShowIncompleteAlert] = useState(false);
  const [userInfo, setUserInfo] = useState<{name: string, phone: string, email: string} | null>(null);

  // Access code state (reset mỗi lần load trang)
  const [isAccessGranted, setIsAccessGranted] = useState(false);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

  const withAccessCheck = (action: () => void) => {
    if (isAccessGranted) { action(); return; }
    setPendingAction(() => action);
  };

  // Topic mode state
  const [availableTopics, setAvailableTopics] = useState<{ name: string; count: number }[]>([]);
  const [isLoadingTopics, setIsLoadingTopics] = useState(false);
  const [topicStudyQuestions, setTopicStudyQuestions] = useState<QuestionData[]>([]);
  const [selectedTopicName, setSelectedTopicName] = useState('');

  useEffect(() => {
    const savedInfo = localStorage.getItem(USER_INFO_STORAGE_KEY);
    if (savedInfo) {
      try {
        const parsed = JSON.parse(savedInfo);
        setUserInfo(parsed);
      } catch (e) {
        console.error("Failed to parse saved user info", e);
      }
    }
  }, []);

  const prepareQuizQuestions = (sourceData: QuestionData[], targetCount: number): QuestionData[] => {
    const shuffledSource = [...sourceData].sort(() => Math.random() - 0.5);
    let generated: QuestionData[] = [];
    while (generated.length < targetCount) {
      generated = [...generated, ...shuffledSource];
    }
    return generated.slice(0, targetCount).map((q, i) => ({ ...q, id: i }));
  };

  const fetchAndPrepareQuestions = useCallback(async () => {
    setIsLoading(true);
    const { data, isMock } = await fetchFromSupabase();
    setUsingMockData(isMock);
    const finalQuestions = prepareQuizQuestions(data, TOTAL_QUESTIONS);
    setQuestions(finalQuestions);
    setIsLoading(false);
    return finalQuestions;
  }, []);

  const fetchReviewBatch = useCallback(async (): Promise<QuestionData[]> => {
    const BATCH_SIZE = 10;
    const { data } = await fetchFromSupabase();
    const shuffled = [...data].sort(() => Math.random() - 0.5);
    let batch = [...shuffled];
    while (batch.length < BATCH_SIZE) { batch = [...batch, ...shuffled]; }
    return batch.slice(0, BATCH_SIZE);
  }, []);

  const fetchTopics = useCallback(async () => {
    setIsLoadingTopics(true);
    if (supabase) {
      try {
        const { data, error } = await supabase.from('questions').select('topic');
        if (!error && data && data.length > 0) {
          const countMap: Record<string, number> = {};
          const order: string[] = [];
          data.forEach((r: { topic?: string }) => {
            if (r.topic) {
              if (!countMap[r.topic]) { countMap[r.topic] = 0; order.push(r.topic); }
              countMap[r.topic]++;
            }
          });
          const topicData = order.map(name => ({ name, count: countMap[name] }));
          if (topicData.length > 0) {
            setAvailableTopics(topicData);
            setIsLoadingTopics(false);
            return;
          }
        }
      } catch (err) {}
    }
    setAvailableTopics(MOCK_TOPICS.map(name => ({ name, count: 0 })));
    setIsLoadingTopics(false);
  }, []);

  const handleStartQuiz = async () => {
    await fetchAndPrepareQuestions();
    setCurrentQuestionIndex(0);
    setUserAnswers({});
    setTimeRemaining(QUIZ_DURATION_SECONDS);
    setShowSubmissionModal(false);
    setShowIncompleteAlert(false);
    setStatus(AppStatus.RUNNING);
  };

  const handleStartReview = () => { setStatus(AppStatus.REVIEW); };

  const handleOpenTopicSelect = async () => {
    setStatus(AppStatus.TOPIC_SELECT);
    await fetchTopics();
  };

  const handleStartTopicQuiz = async (topic: string) => {
    setIsLoading(true);
    const { data, isMock } = await fetchFromSupabase(topic);
    setUsingMockData(isMock);
    setTopicStudyQuestions(data);
    setSelectedTopicName(topic);
    setIsLoading(false);
    setStatus(AppStatus.TOPIC_STUDY);
  };

  const handleAnswer = (questionIdx: number, answerIdx: number) => {
    setUserAnswers(prev => ({ ...prev, [questionIdx]: answerIdx }));
  };

  const calculateScore = () => {
    let score = 0;
    questions.forEach((q, idx) => {
      if (userAnswers[idx] === q.answer) score++;
    });
    return score;
  };

  const handleQuizFinishTrigger = () => {
    const answeredCount = Object.keys(userAnswers).length;
    if (questions.length - answeredCount > 0 && timeRemaining > 0) {
      setShowIncompleteAlert(true);
    } else {
      setShowSubmissionModal(true);
    }
  };

  const handleConfirmIncompleteSubmit = () => {
    setShowIncompleteAlert(false);
    if (Object.keys(userAnswers).length < questions.length) {
      setStatus(AppStatus.FINISHED);
    } else {
      setShowSubmissionModal(true);
    }
  };

  const handleContinueQuiz = () => { setShowIncompleteAlert(false); };

  const handleFormSubmit = async (name: string, phone: string, email: string) => {
    setIsSubmittingForm(true);
    const newInfo = { name, phone, email };
    setUserInfo(newInfo);
    localStorage.setItem(USER_INFO_STORAGE_KEY, JSON.stringify(newInfo));
    const scoreStr = `${calculateScore()}/${questions.length}`;
    const formData = new FormData();
    formData.append(GOOGLE_FORM_ENTRY_IDS.NAME, name);
    formData.append(GOOGLE_FORM_ENTRY_IDS.PHONE, phone);
    formData.append(GOOGLE_FORM_ENTRY_IDS.EMAIL, email);
    formData.append(GOOGLE_FORM_ENTRY_IDS.SCORE, scoreStr);
    try {
      await fetch(GOOGLE_FORM_ACTION_URL, { method: 'POST', mode: 'no-cors', body: formData });
    } catch (error) {} finally {
      setIsSubmittingForm(false);
      setShowSubmissionModal(false);
      setStatus(AppStatus.FINISHED);
    }
  };

  const handleRestart = () => {
    setStatus(AppStatus.IDLE);
    setQuestions([]);
    setShowSubmissionModal(false);
    setShowIncompleteAlert(false);
  };

  const handleTick = () => { setTimeRemaining(prev => Math.max(0, prev - 1)); };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F9FAFB]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-black animate-spin" />
          <p className="text-gray-500 font-medium">Đang khởi tạo bộ đề thi...</p>
        </div>
      </div>
    );
  }

  if (status === AppStatus.TOPIC_SELECT) {
    return (
      <TopicSelectScreen
        topics={availableTopics}
        descriptions={TOPIC_DESCRIPTIONS}
        isLoading={isLoadingTopics}
        onSelect={handleStartTopicQuiz}
        onBack={handleRestart}
      />
    );
  }

  if (status === AppStatus.TOPIC_STUDY) {
    return (
      <TopicStudyScreen
        questions={topicStudyQuestions}
        topic={selectedTopicName}
        onExit={handleRestart}
      />
    );
  }

  if (status === AppStatus.IDLE) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex flex-col">
        <div className="flex-1 flex flex-col justify-center items-center p-2 md:p-6 w-full">
          {/* Header Section */}
          <div className="text-center mb-4 md:mb-10 max-w-3xl mx-auto space-y-2 md:space-y-4">
            <div className="flex justify-center mb-2 md:mb-6">
              <a href="https://ydc.vn" target="_blank" rel="noopener noreferrer" className="hover:opacity-90 transition-opacity">
                <Logo className="w-12 h-12 md:w-28 md:h-28" />
              </a>
            </div>

            <h1 className="text-lg md:text-4xl font-bold text-gray-900 tracking-tight leading-tight px-2">
              Luyện Thi Chứng Chỉ Đấu Thầu 2026
            </h1>
            <p className="text-gray-500 text-xs md:text-lg leading-relaxed px-4">
              Ngân hàng câu hỏi mới nhất biên soạn theo cấu trúc của <br className="hidden md:block" />
              <span className="font-medium text-gray-700">Cục Quản lý đấu thầu - Bộ Tài Chính</span>.
            </p>
          </div>

          {/* Cards Container */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-6 w-full max-w-5xl px-3 md:px-4">

            {/* Card 1: Thi Thử */}
            <div className="bg-white border border-gray-200 rounded-xl p-3 md:p-8 flex flex-col transition-all relative overflow-hidden group shadow-sm">
              <div className="absolute top-0 right-0 p-4 opacity-5 hidden md:block">
                <FileText className="w-40 h-40" />
              </div>

              <div className="z-10 flex flex-col h-full">
                <div className="mb-1.5 md:mb-4">
                  <span className="inline-block px-2 py-0.5 bg-blue-50 text-blue-700 text-[10px] md:text-xs font-bold uppercase rounded-full tracking-wider mb-0.5">
                    Chế độ sát hạch
                  </span>
                  <h2 className="text-sm md:text-2xl font-bold text-gray-900">Thi Thử Tiêu Chuẩn</h2>
                </div>

                <p className="text-gray-500 text-xs md:text-base mb-2 md:mb-6 flex-1 md:line-clamp-none leading-snug">
                  Mô phỏng 100% áp lực phòng thi thực tế. Đánh giá năng lực chính xác trước kỳ thi chính thức.
                </p>

                <ul className="space-y-1 md:space-y-3 mb-3 md:mb-8">
                  <li className="flex items-center text-gray-700 text-xs md:text-sm">
                    <CheckCircle2 className="w-3 h-3 md:w-5 md:h-5 text-gray-900 mr-1.5 md:mr-3 shrink-0" />
                    Cấu trúc: {TOTAL_QUESTIONS} câu ngẫu nhiên
                  </li>
                  <li className="flex items-center text-gray-700 text-xs md:text-sm">
                    <CheckCircle2 className="w-3 h-3 md:w-5 md:h-5 text-gray-900 mr-1.5 md:mr-3 shrink-0" />
                    Thời gian: {QUIZ_DURATION_SECONDS / 60} phút
                  </li>
                </ul>

                <button
                  onClick={() => withAccessCheck(handleStartQuiz)}
                  disabled={isLoading}
                  className="w-full bg-black text-white py-2 md:py-4 rounded-lg hover:bg-gray-800 transition-colors font-bold uppercase tracking-wider text-xs md:text-sm shadow-sm"
                >
                  Bắt đầu làm bài
                </button>
              </div>
            </div>

            {/* Card 2: Ôn Tập */}
            <div className="bg-white border border-gray-200 rounded-xl p-3 md:p-8 flex flex-col transition-all relative overflow-hidden group shadow-sm">
              <div className="absolute top-0 right-0 p-4 opacity-5 hidden md:block">
                <Zap className="w-40 h-40" />
              </div>

              <div className="z-10 flex flex-col h-full">
                <div className="mb-1.5 md:mb-4">
                   <span className="inline-block px-2 py-0.5 bg-blue-50 text-blue-700 text-[10px] md:text-xs font-bold uppercase rounded-full tracking-wider mb-0.5">
                    Học & Luyện tập
                  </span>
                  <h2 className="text-sm md:text-2xl font-bold text-gray-900">Ôn Tập Kiến Thức</h2>
                </div>

                <p className="text-gray-500 text-xs md:text-base mb-2 md:mb-6 flex-1 md:line-clamp-none leading-snug">
                  Luyện tập các câu hỏi trắc nghiệm cập nhật. Biết ngay đáp án để ghi nhớ kiến thức tốt hơn.
                </p>

                <ul className="space-y-1 md:space-y-3 mb-3 md:mb-8">
                  <li className="flex items-center text-gray-700 text-xs md:text-sm">
                    <CheckCircle2 className="w-3 h-3 md:w-5 md:h-5 text-gray-900 mr-1.5 md:mr-3 shrink-0" />
                    Phản hồi kết quả ngay lập tức
                  </li>
                  <li className="flex items-center text-gray-700 text-xs md:text-sm">
                    <CheckCircle2 className="w-3 h-3 md:w-5 md:h-5 text-gray-900 mr-1.5 md:mr-3 shrink-0" />
                    Không giới hạn thời gian
                  </li>
                </ul>

                <button
                  onClick={() => withAccessCheck(handleStartReview)}
                  className="w-full bg-black text-white py-2 md:py-4 rounded-lg hover:bg-gray-800 transition-colors font-bold uppercase tracking-wider text-xs md:text-sm shadow-sm"
                >
                  Bắt đầu ôn tập
                </button>
              </div>
            </div>

            {/* Card 3: Thi Theo Chủ Đề */}
            <div className="bg-white border border-gray-200 rounded-xl p-3 md:p-8 flex flex-col transition-all relative overflow-hidden group shadow-sm">
              <div className="absolute top-0 right-0 p-4 opacity-5 hidden md:block">
                <BookOpen className="w-40 h-40" />
              </div>

              <div className="z-10 flex flex-col h-full">
                <div className="mb-1.5 md:mb-4">
                  <span className="inline-block px-2 py-0.5 bg-purple-50 text-purple-700 text-[10px] md:text-xs font-bold uppercase rounded-full tracking-wider mb-0.5">
                    Chuyên sâu
                  </span>
                  <h2 className="text-sm md:text-2xl font-bold text-gray-900">Thi Theo Chủ Đề</h2>
                </div>

                <p className="text-gray-500 text-xs md:text-base mb-2 md:mb-6 flex-1 md:line-clamp-none leading-snug">
                  Tập trung ôn luyện theo từng chương, chủ đề cụ thể để nắm chắc kiến thức trọng tâm.
                </p>

                <ul className="space-y-1 md:space-y-3 mb-3 md:mb-8">
                  <li className="flex items-center text-gray-700 text-xs md:text-sm">
                    <CheckCircle2 className="w-3 h-3 md:w-5 md:h-5 text-gray-900 mr-1.5 md:mr-3 shrink-0" />
                    Toàn bộ câu hỏi, theo thứ tự
                  </li>
                  <li className="flex items-center text-gray-700 text-xs md:text-sm">
                    <CheckCircle2 className="w-3 h-3 md:w-5 md:h-5 text-gray-900 mr-1.5 md:mr-3 shrink-0" />
                    Phản hồi ngay, không giới hạn giờ
                  </li>
                </ul>

                <button
                  onClick={() => withAccessCheck(handleOpenTopicSelect)}
                  className="w-full bg-black text-white py-2 md:py-4 rounded-lg hover:bg-gray-800 transition-colors font-bold uppercase tracking-wider text-xs md:text-sm shadow-sm"
                >
                  Chọn chủ đề
                </button>
              </div>
            </div>
          </div>

          {usingMockData && (
            <div className="mt-5 md:mt-12 flex items-center gap-2 text-gray-400 text-[8px] md:text-xs bg-gray-100 px-3 py-1.5 rounded-full">
              <Database className="w-3 h-3" />
              <span>Chế độ mô phỏng (Dữ liệu mẫu)</span>
            </div>
          )}
        </div>

        <footer className="py-2.5 md:py-6 text-center px-4 bg-[#F9FAFB]">
             <a
               href="https://zalo.me/g/jsijfa079"
               target="_blank"
               rel="noopener noreferrer"
               className="text-[9px] md:text-xs font-medium text-blue-600 hover:text-blue-800 transition-colors cursor-pointer block leading-snug"
             >
                Tham gia nhóm Zalo chia sẻ hỗ trợ đấu thầu cập nhật luật mới
            </a>
        </footer>

      {pendingAction && (
        <CodeEntryModal
          onSuccess={() => {
            setIsAccessGranted(true);
            pendingAction();
            setPendingAction(null);
          }}
          onCancel={() => setPendingAction(null)}
        />
      )}
      </div>
    );
  }

  if (status === AppStatus.REVIEW) {
    return <ReviewScreen fetchMoreQuestions={fetchReviewBatch} onExit={handleRestart} />;
  }

  if (status === AppStatus.FINISHED) {
    return (
      <ResultScreen
        score={calculateScore()}
        total={questions.length}
        questions={questions}
        userAnswers={userAnswers}
        onRetake={handleStartQuiz}
        onReview={handleStartReview}
        onGoHome={handleRestart}
      />
    );
  }

  return (
    <>
      <QuizScreen
        questions={questions}
        currentQuestionIndex={currentQuestionIndex}
        userAnswers={userAnswers}
        timeRemaining={timeRemaining}
        onAnswer={handleAnswer}
        onNavigate={setCurrentQuestionIndex}
        onTick={handleTick}
        onSubmit={handleQuizFinishTrigger}
      />
      {showIncompleteAlert && (
        <IncompleteAlertModal
          remainingCount={questions.length - Object.keys(userAnswers).length}
          onContinueQuiz={handleContinueQuiz}
          onSubmitAnyway={handleConfirmIncompleteSubmit}
        />
      )}
      {showSubmissionModal && (
        <SubmissionModal
          score={calculateScore()}
          totalQuestions={questions.length}
          onSubmit={handleFormSubmit}
          isSubmitting={isSubmittingForm}
          initialData={userInfo}
        />
      )}
      {pendingAction && (
        <CodeEntryModal
          onSuccess={() => {
            setIsAccessGranted(true);
            pendingAction();
            setPendingAction(null);
          }}
          onCancel={() => setPendingAction(null)}
        />
      )}
    </>
  );
};

export default App;
