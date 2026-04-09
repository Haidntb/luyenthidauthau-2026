import React, { useState, useEffect } from 'react';
import { User, Phone, Mail, ArrowRight, Loader2, Trophy } from 'lucide-react';
import confetti from 'canvas-confetti';

interface SubmissionModalProps {
  score: number;
  totalQuestions: number;
  onSubmit: (name: string, phone: string, email: string) => Promise<void>;
  isSubmitting: boolean;
  initialData?: {
    name: string;
    phone: string;
    email: string;
  } | null;
}

const SubmissionModal: React.FC<SubmissionModalProps> = ({ 
  onSubmit, 
  isSubmitting,
  initialData
}) => {
  const [name, setName] = useState(initialData?.name || '');
  const [phone, setPhone] = useState(initialData?.phone || '');
  const [email, setEmail] = useState(initialData?.email || '');
  const [error, setError] = useState('');

  useEffect(() => {
    const duration = 1500;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#FFD700', '#FFA500', '#000000', '#FFFFFF']
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#FFD700', '#FFA500', '#000000', '#FFFFFF']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };

    frame();
  }, []);

  const validatePhone = (p: string) => {
    // 1. Kiểm tra định dạng cơ bản & Đầu số (03, 05, 07, 08, 09)
    const baseRegex = /^0(3|5|7|8|9)\d{8}$/;
    if (!baseRegex.test(p)) return false;

    const suffix = p.substring(2); // Lấy 8 số cuối sau đầu số

    // 2. Kiểm tra lặp toàn bộ 1 chữ số (vd: 0911111111 hoặc phần đuôi 88888888)
    if (/^(\d)\1+$/.test(suffix)) return false;

    // 3. Kiểm tra số toàn 0 hoặc gần toàn 0 (vd: 0900000000)
    const zeroCount = (p.match(/0/g) || []).length;
    if (zeroCount >= 7) return false;

    // 4. Kiểm tra lặp theo cặp (vd: 0909090909 -> đuôi là 09090909)
    if (/^(\d{2})\1+$/.test(suffix)) return false;

    // 5. Kiểm tra dãy số tăng/giảm đều (vd: 12345678 hoặc 87654321)
    let isIncreasing = true;
    let isDecreasing = true;
    for (let i = 0; i < suffix.length - 1; i++) {
      if (parseInt(suffix[i]) + 1 !== parseInt(suffix[i+1])) isIncreasing = false;
      if (parseInt(suffix[i]) - 1 !== parseInt(suffix[i+1])) isDecreasing = false;
    }
    if (isIncreasing || isDecreasing) return false;

    // 6. Kiểm tra chuỗi tăng tiến dài trong số (vd: ...123456...)
    const increasingPattern = "0123456789";
    const decreasingPattern = "9876543210";
    if (increasingPattern.includes(suffix.substring(0, 5)) || 
        decreasingPattern.includes(suffix.substring(0, 5)) ||
        increasingPattern.includes(suffix.substring(3, 8))) {
      return false;
    }

    return true;
  };

  const validateAndSubmit = () => {
    if (name.trim().length < 3) {
      setError('Họ và tên cần ít nhất 3 ký tự.');
      return;
    }

    if (!validatePhone(phone)) {
      setError('Số điện thoại chưa chính xác.');
      return;
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const [localPart, domain] = email.split('@');
    if (!emailRegex.test(email) || (localPart && localPart.length < 4) || (domain && (domain.length < 4 || !domain.includes('.')))) {
      setError('Email chưa chính xác.');
      return;
    }

    setError('');
    onSubmit(name, phone, email);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-300 border border-gray-100">
        
        <div className="pt-8 px-8 pb-2 text-center">
          <div className="mx-auto bg-yellow-50 w-16 h-16 rounded-full flex items-center justify-center mb-4 ring-8 ring-yellow-50/50">
            <Trophy className="w-8 h-8 text-yellow-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Chúc mừng bạn!
          </h2>
          <p className="text-gray-500 text-sm leading-relaxed">
            {initialData ? (
              <span>Chào mừng <strong>{initialData.name}</strong> quay lại! Xác nhận thông tin để cập nhật kết quả mới nhé.</span>
            ) : (
              <span>Bạn đã hoàn thành bài thi. Hãy để lại thông tin để xem ngay <span className="font-semibold text-gray-900"> điểm số</span> và <span className="font-semibold text-gray-900">đáp án chi tiết</span> nhé.</span>
            )}
          </p>
        </div>

        <div className="p-8 space-y-5">
          
          {error && (
            <div className="bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm font-medium border border-red-100 flex items-start animate-in slide-in-from-top-2">
              <span>• {error}</span>
            </div>
          )}

          <div className="space-y-4">
            <div className="group">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 ml-1">
                Họ và tên
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-black transition-colors" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ví dụ: Nguyễn Văn A"
                  className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-black/5 focus:border-black outline-none transition-all font-medium text-gray-900 placeholder:text-gray-400 placeholder:font-normal"
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div className="group">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 ml-1">
                Số điện thoại
              </label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-black transition-colors" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0912..."
                  className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-black/5 focus:border-black outline-none transition-all font-medium text-gray-900 placeholder:text-gray-400 placeholder:font-normal"
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div className="group">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 ml-1">
                Email nhận kết quả
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-black transition-colors" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@email.com"
                  className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-black/5 focus:border-black outline-none transition-all font-medium text-gray-900 placeholder:text-gray-400 placeholder:font-normal"
                  disabled={isSubmitting}
                />
              </div>
            </div>
          </div>

          <div className="pt-4">
            <button
              onClick={validateAndSubmit}
              disabled={isSubmitting}
              className="w-full flex items-center justify-center bg-gray-900 hover:bg-black text-white font-bold py-4 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-70 disabled:cursor-not-allowed group"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Đang xử lý...
                </>
              ) : (
                <>
                  {initialData ? "Nộp bài lần nữa" : "Xem kết quả ngay"}
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
            <p className="text-center text-gray-400 text-xs mt-4">
              Thông tin của bạn được bảo mật an toàn.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubmissionModal;