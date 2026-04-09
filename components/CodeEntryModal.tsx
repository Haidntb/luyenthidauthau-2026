import React, { useState, useEffect } from 'react';
import { X, Delete, Loader2, ShieldCheck } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface CodeEntryModalProps {
  onSuccess: () => void;
  onCancel: () => void;
}

const CodeEntryModal: React.FC<CodeEntryModalProps> = ({ onSuccess, onCancel }) => {
  const [digits, setDigits] = useState<string[]>(Array(6).fill(''));
  const [error, setError] = useState('');
  const [isChecking, setIsChecking] = useState(false);
  const [isPasting, setIsPasting] = useState(false); // 1s delay trước khi validate
  const [shake, setShake] = useState(false);

  // Chỉ hiện nút Dán nếu browser hỗ trợ clipboard API
  const showPasteBtn = !!navigator.clipboard?.readText;

  const activeIndex = digits.findIndex(d => d === '');
  const filledCount = digits.filter(d => d !== '').length;
  const isBusy = isChecking || isPasting;

  const validateCode = async (code: string) => {
    setIsChecking(true);
    setError('');

    if (!supabase) {
      onSuccess();
      return;
    }

    try {
      const { data } = await supabase
        .from('access_codes')
        .select('*')
        .eq('code', code)
        .eq('is_active', true)
        .single();

      if (!data || data.current_uses >= data.max_uses) {
        setError(data ? 'Mã này đã hết lượt sử dụng.' : 'Mã không đúng. Vui lòng thử lại.');
        setDigits(Array(6).fill(''));
        setShake(true);
        setTimeout(() => setShake(false), 500);
        setIsChecking(false);
        return;
      }

      await supabase
        .from('access_codes')
        .update({ current_uses: data.current_uses + 1 })
        .eq('code', code);

      onSuccess();
    } catch {
      setError('Có lỗi xảy ra. Vui lòng thử lại.');
      setDigits(Array(6).fill(''));
      setIsChecking(false);
    }
  };

  const doPaste = async (raw?: string) => {
    if (isBusy) return;
    try {
      const text = raw ?? await navigator.clipboard.readText();
      // Chỉ lấy đúng 6 chữ số — sai format thì bỏ qua
      const nums = text.replace(/\D/g, '');
      if (nums.length !== 6) return;

      // Hiện số vào ô
      setDigits(nums.split(''));
      setError('');

      // 1 giây hiện số → spinner → validate
      setIsPasting(true);
      setTimeout(() => {
        setIsPasting(false);
        validateCode(nums);
      }, 1000);
    } catch { /* clipboard access denied */ }
  };

  // Ctrl+V / Cmd+V — dùng paste event để lấy clipboardData đồng bộ, không cần permission
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      e.preventDefault();
      const text = e.clipboardData?.getData('text') ?? '';
      doPaste(text);
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [isBusy]);

  const handleDigit = (d: string) => {
    if (isBusy) return;
    const idx = digits.findIndex(x => x === '');
    if (idx === -1) return;
    const next = [...digits];
    next[idx] = d;
    setDigits(next);
    setError('');
    if (idx === 5) validateCode(next.join(''));
  };

  const handleBackspace = () => {
    if (isBusy) return;
    const next = [...digits];
    const idx = [...next].reverse().findIndex(x => x !== '');
    if (idx === -1) return;
    next[5 - idx] = '';
    setDigits(next);
    setError('');
  };

  const keys = ['1','2','3','4','5','6','7','8','9', showPasteBtn ? 'paste' : '', '0','⌫'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-3 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xs overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-gray-700" />
            <span className="font-bold text-gray-900 text-sm">Nhập mã truy cập</span>
          </div>
          <button
            onClick={onCancel}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
          >
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        <div className="p-5">
          {/* OTP Boxes */}
          <div className={`flex justify-center gap-1.5 mb-4 ${shake ? 'animate-shake' : ''}`}>
            {digits.map((d, i) => (
              <div
                key={i}
                className={`w-10 h-12 rounded-xl border-2 flex items-center justify-center text-xl font-bold transition-all ${
                  isChecking
                    ? 'border-gray-200 bg-gray-50 text-gray-400'
                    : isPasting
                    ? 'border-blue-400 bg-blue-50 text-blue-700'
                    : d !== ''
                    ? 'border-gray-900 bg-gray-900 text-white'
                    : i === activeIndex
                    ? 'border-gray-900 bg-white'
                    : 'border-gray-200 bg-gray-50'
                }`}
              >
                {isChecking && d !== '' ? (
                  <div className="w-2.5 h-2.5 rounded-full bg-gray-400" />
                ) : d !== '' ? (
                  d
                ) : i === activeIndex && !isBusy ? (
                  <div className="w-0.5 h-6 bg-gray-900 animate-pulse" />
                ) : null}
              </div>
            ))}
          </div>

          {/* Status */}
          <div className="h-8 flex items-center justify-center mb-3">
            {isChecking ? (
              <div className="flex items-center gap-2 text-gray-500 text-xs">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Đang kiểm tra...</span>
              </div>
            ) : isPasting ? (
              <div className="flex items-center gap-2 text-blue-500 text-xs">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Đang xác nhận mã...</span>
              </div>
            ) : error ? (
              <p className="text-red-500 text-xs font-medium text-center">{error}</p>
            ) : (
              <p className="text-gray-400 text-xs">
                {filledCount > 0 ? `${filledCount}/6 số` : 'Nhập 6 chữ số để xác nhận'}
              </p>
            )}
          </div>

          {/* Numeric Keypad */}
          <div className="grid grid-cols-3 gap-2">
            {keys.map((key, i) => {
              if (key === '') return <div key={i} />;
              const isBackspace = key === '⌫';
              const isPasteBtn = key === 'paste';
              return (
                <button
                  key={i}
                  onClick={() => {
                    if (isBackspace) handleBackspace();
                    else if (isPasteBtn) doPaste();
                    else handleDigit(key);
                  }}
                  disabled={isBusy}
                  className={`h-12 rounded-xl font-semibold transition-all active:scale-95 disabled:opacity-40 ${
                    isPasteBtn
                      ? 'text-xs text-blue-600 bg-blue-50 hover:bg-blue-100'
                      : isBackspace
                      ? 'text-gray-500 bg-gray-100 hover:bg-gray-200'
                      : 'text-lg text-gray-900 bg-gray-100 hover:bg-gray-200'
                  }`}
                >
                  {isBackspace ? <Delete className="w-5 h-5 mx-auto" /> : isPasteBtn ? 'Dán' : key}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-6px); }
          40% { transform: translateX(6px); }
          60% { transform: translateX(-4px); }
          80% { transform: translateX(4px); }
        }
        .animate-shake { animation: shake 0.4s ease-in-out; }
      `}</style>
    </div>
  );
};

export default CodeEntryModal;
