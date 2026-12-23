import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, Maximize2, UsersRound } from 'lucide-react';
import Modal from '../UI/Modal';

/**
 * Phòng Marketing AI. Nội dung đi cùng trang domation.net/portfolio (src/data/aiMarketingDepartment.ts bên repo đó).
 * Thay ảnh: ghi đè tệp cùng tên trong public/imgs/ai-marketing/.
 * Tên khách hàng: chỉ đổi SHOW_CLIENT_NAME thành true khi khách đã đồng ý.
 */
const SHOW_CLIENT_NAME = false;
const CLIENT_LINE = SHOW_CLIENT_NAME ? 'Xây cho INKICA' : 'Xây cho một nền tảng in theo yêu cầu bán sang Mỹ';

const STEPS = [
  { who: 'Dữ liệu', what: 'Quét xu hướng ở 5 thị trường, mỗi 15 phút' },
  { who: 'Nội dung', what: 'Viết bài nháp từ xu hướng hợp với sản phẩm' },
  { who: 'Kiểm duyệt', what: 'Chấm từng bài, trả về sửa tối đa 2 vòng' },
  { who: 'Vận hành', what: 'Chọn giờ đăng và gửi thẻ duyệt lên Telegram' },
  { who: 'Bạn', what: 'Bấm Duyệt hoặc Từ chối, kèm lý do' },
  { who: 'Cả đội', what: 'Báo cáo mỗi tối, họp tuần mỗi thứ Hai' },
];

const STRENGTHS = [
  { title: 'Không bịa về sản phẩm', desc: 'Câu nói về sản phẩm phải khớp với kho kiến thức có nguồn. Không có nguồn thì bài bị giữ lại.' },
  { title: 'Người giữ quyền quyết định', desc: 'Có chế độ duyệt từng bài, giờ yên lặng và nút dừng khẩn cấp cho từng mảng.' },
  { title: 'Học từ góp ý và số liệu', desc: 'Mỗi quy tắc mới được thử, rồi giữ hoặc bỏ theo số đo. Chưa đủ mẫu thì hệ thống nói rõ.' },
  { title: 'Văn phòng 3D theo việc thật', desc: 'Nhìn vào là biết ai đang làm gì. Giao việc và duyệt bài ngay trong văn phòng.' },
];

const SHOTS = [
  { src: '/imgs/ai-marketing/office.webp', title: 'Văn phòng 3D của cả đội', desc: '17 nhân sự AI, 6 phòng ban, di chuyển theo việc đang chạy.' },
  { src: '/imgs/ai-marketing/approval.webp', title: 'Bài chờ duyệt', desc: 'Đọc bài, xem nguồn, rồi bấm Duyệt hoặc Từ chối.' },
  { src: '/imgs/ai-marketing/market.webp', title: 'Tín hiệu 5 thị trường', desc: 'Xu hướng công khai từ Mỹ, Anh, Canada, Úc và Việt Nam.' },
  { src: '/imgs/ai-marketing/flow.webp', title: 'Luồng chăm sóc khách', desc: '10 luồng dựng sẵn, chỉ gửi khi đã nối email và được bật.' },
];
type Shot = (typeof SHOTS)[number];

const AiMarketingDepartment: React.FC = () => {
  const [zoomed, setZoomed] = useState<Shot | null>(null);

  const shotCard = (shot: Shot, large = false) => (
    <button
      key={shot.src}
      type="button"
      onClick={() => setZoomed(shot)}
      aria-label={`Phóng to: ${shot.title}`}
      className="group w-full rounded-2xl overflow-hidden text-left cursor-pointer bg-white border border-slate-200/90 hover:border-[#1E40FF]/40 transition-colors flex flex-col"
    >
      <span className={`relative block w-full overflow-hidden bg-slate-100 ${large ? 'aspect-[1600/956]' : 'aspect-[16/10]'}`}>
        <img src={shot.src} alt={shot.title} loading="lazy" decoding="async" className="w-full h-full object-cover object-top" />
        <span className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-700">
          <Maximize2 size={14} aria-hidden="true" />
        </span>
      </span>
      <span className="block p-4">
        <span className="block text-[15px] font-extrabold text-slate-900 leading-snug">{shot.title}</span>
        <span className="block mt-1 text-sm text-slate-600 leading-relaxed">{shot.desc}</span>
      </span>
    </button>
  );

  return (
    <section id="ai-marketing" className="py-16 sm:py-20 px-4 sm:px-6 relative scroll-mt-20">
      <div className="max-w-7xl mx-auto space-y-8 sm:space-y-10">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 text-sm font-bold text-[#1E40FF] mb-3">
            <UsersRound size={16} aria-hidden="true" />
            <span>Phòng Marketing AI</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-[2.25rem] font-extrabold text-slate-900 leading-[1.35] mb-3">
            Cả một phòng marketing AI,{' '}
            <span className="font-editorial text-gradient-inkica">bạn chỉ cần duyệt</span>
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            17 nhân sự AI thuộc 6 phòng ban tự tìm xu hướng, viết bài, kiểm tra chéo rồi trình bạn quyết định.
          </p>
          <p className="mt-3 text-sm font-semibold text-slate-700">{CLIENT_LINE}</p>
        </div>

        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          {STEPS.map((step, i) => (
            <li key={step.who} className="relative rounded-xl p-4 bg-white border border-slate-200/90">
              <span className="flex items-center gap-2 text-[15px] font-extrabold text-slate-900">
                <span className="w-6 h-6 rounded-full bg-[#1E40FF] text-white text-xs flex items-center justify-center shrink-0 tabular-nums">{i + 1}</span>
                {step.who}
              </span>
              <span className="block mt-2 text-sm text-slate-600 leading-relaxed">{step.what}</span>
              {i < STEPS.length - 1 && (
                <ArrowRight size={16} className="hidden lg:block absolute top-1/2 -right-[15px] -translate-y-1/2 text-[#1E40FF] z-10" aria-hidden="true" />
              )}
            </li>
          ))}
        </ol>

        <div className="space-y-4 sm:space-y-5">
          {shotCard(SHOTS[0], true)}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">{SHOTS.slice(1).map((shot) => shotCard(shot))}</div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
          {STRENGTHS.map((item) => (
            <div key={item.title}>
              <h3 className="flex items-start gap-2 text-base font-extrabold text-slate-900 leading-snug mb-1.5">
                <CheckCircle2 size={16} className="mt-1 text-[#1E40FF] shrink-0" aria-hidden="true" />
                {item.title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        <p className="flex items-start gap-2 text-sm text-slate-600 leading-relaxed">
          <Clock size={16} className="mt-0.5 text-amber-600 shrink-0" aria-hidden="true" />
          <span>Hệ thống đang chạy trên máy chủ. Facebook, quảng cáo Meta và email đã xây xong phần xử lý, đang chờ nối tài khoản.</span>
        </p>
      </div>

      <Modal isOpen={!!zoomed} onClose={() => setZoomed(null)} title={zoomed?.title} className="max-w-6xl">
        {zoomed && (
          <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 p-2">
            <img src={zoomed.src} alt={zoomed.title} className="w-full h-auto max-h-[78vh] object-contain rounded-xl" />
          </div>
        )}
      </Modal>
    </section>
  );
};

export default AiMarketingDepartment;
