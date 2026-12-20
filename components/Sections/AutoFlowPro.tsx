import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Bot,
  BrainCircuit,
  CheckCircle2,
  GitBranch,
  LineChart,
  MailPlus,
  Maximize2,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  DOMATION_2026_OVERHAUL_SHOWCASE,
  DOMATION_2026_PLATFORM_PILLARS,
} from '../../constants';
import Modal from '../UI/Modal';
import ResponsiveSlideDeck from '../UI/ResponsiveSlideDeck';

import domLogo from '../../imgs/dom_logo.webp';
import auto1 from '../../imgs/automation (1).webp';
import auto2 from '../../imgs/automation (2).webp';
import auto3 from '../../imgs/automation (3).webp';
import auto4 from '../../imgs/automation (4).webp';
import auto5 from '../../imgs/automation (5).webp';
import auto6 from '../../imgs/automation (6).webp';
import auto7 from '../../imgs/automation (7).webp';
import auto8 from '../../imgs/automation (8).webp';
import aiTrain1 from '../../imgs/ai_tu_train (1).webp';
import aiTrain2 from '../../imgs/ai_tu_train (2).webp';
import aiTrain3 from '../../imgs/ai_tu_train (3).webp';

const WORKFLOW_IMAGES = [
  { src: auto4, label: 'Visual Flow Builder — Nhánh Điều Kiện' },
  { src: auto5, label: 'Kịch Bản Tự Động Đa Nhánh (IF/ELSE)' },
  { src: auto6, label: 'Kho Action & Bước Tiếp Theo Workflow' },
  { src: auto7, label: 'Thư Viện Mẫu Kịch Bản Tự Động' },
  { src: auto1, label: 'Chi Tiết Hồ Sơ & Hành Vi Khách Hàng' },
  { src: auto2, label: 'Bảng Quản Trị Đối Tượng & Phân Nhóm' },
  { src: aiTrain1, label: 'Huấn Luyện AI Tri Thức Nội Bộ' },
  { src: auto3, label: 'Chuỗi Email & Zalo ZNS Tự Động' },
  { src: auto8, label: 'Báo Cáo Chuyển Đổi Real-time' },
  { src: aiTrain2, label: 'RAG Knowledge Vault (PDF/Docs)' },
  { src: aiTrain3, label: 'Trợ Lý AI Phòng Ban' },
];

const DOMATION_FEATURES = [
  {
    icon: <MailPlus size={18} />,
    title: 'Email Editor Pro (@dnd-kit)',
    desc: 'Blocks/Bento kéo thả, đồng hồ Gmail 102 KB, Kiểm duyệt nhanh & Global Brand Color Picker.',
  },
  {
    icon: <GitBranch size={18} />,
    title: 'Visual Flow & Cảnh Báo Xung Đột',
    desc: 'Nhánh song song Online/Offline 31 bước, Zalo ZNS, Auto Fix & kiểm tra bước tách rời.',
  },
  {
    icon: <LineChart size={18} />,
    title: 'Drop-off Funnel & Debugger',
    desc: 'Theo dõi KPI realtime (46% mở, CTR 8.2%), rơi rụng từng bước & Enrollment Debugger.',
  },
  {
    icon: <Users size={18} />,
    title: 'Audience Hygiene 1 Chạm',
    desc: 'Đối soát đã gửi vs hiện tại (+339 mới), lọc bounce/invalid/unsub/trùng & Dynamic Segment.',
  },
  {
    icon: <Bot size={18} />,
    title: 'AI Agent & RAG Phòng Ban',
    desc: 'Huấn luyện từ PDF, bảng giá nội bộ để chăm sóc & chốt lịch 24/7 trên Zalo, Messenger.',
  },
  {
    icon: <BrainCircuit size={18} />,
    title: 'ERP Utilities & PDPL 2026',
    desc: 'EntityLink drawers, ⌘K Palette, Ctrl+./⌘. Scratchpad, VAT 8%/10%, 435/435 tests & PWA.',
  },
];

interface PreviewMedia {
  src: string;
  title: string;
  desc?: string;
}

const AutoFlowPro: React.FC = () => {
  const [previewMedia, setPreviewMedia] = useState<PreviewMedia | null>(null);
  const [showLegacyDeck, setShowLegacyDeck] = useState(false);

  return (
    <section
      id="autoflow-pro"
      className="py-10 sm:py-16 lg:py-20 border-b border-slate-200/80 relative overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 relative z-10 space-y-8 sm:space-y-10">
        {/* Top Row: Narrative + 6 Upgraded 2026 Capabilities */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 items-end">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-5"
          >
            <div className="flex flex-wrap items-center gap-2.5 mb-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-[#1E40FF] text-[11px] font-bold uppercase tracking-[0.14em]">
                <Sparkles size={13} />
                <span>Marketing Automation • 2026 Overhaul</span>
              </div>
              <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200 p-1 flex items-center justify-center shrink-0">
                <img
                  src={domLogo}
                  alt="DOMATION Logo"
                  width={24}
                  height={24}
                  className="w-full h-full object-contain"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-[2.2rem] font-extrabold text-slate-900 leading-[1.3] mb-3">
              DOMATION{' '}
              <span className="block sm:inline font-editorial text-gradient-inkica">
                Automation Flow 2026.
              </span>
            </h2>

            <p className="text-slate-600 text-sm leading-relaxed mb-5">
              Bản nâng cấp thực chiến với 5 màn hình vận hành mới nhất: unified{' '}
              <span className="font-semibold text-slate-900">@dnd-kit</span> Email/Survey/Flow
              builders, cảnh báo xung đột luồng, phễu drop-off 31 bước và vệ sinh tệp đối tượng 1
              chạm — vượt qua <span className="font-bold text-slate-900 tabular-nums">435/435</span>{' '}
              bài kiểm thử.
            </p>

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href="https://domation.net"
                target="_blank"
                rel="noreferrer"
                className="btn-inkica-primary min-h-[44px] px-5 py-2.5 text-xs font-bold inline-flex items-center gap-2"
              >
                <span>Khám Phá Hệ Sinh Thái DOMATION</span>
                <ArrowUpRight size={14} />
              </a>
              <span className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
                <ShieldCheck size={14} className="shrink-0" />
                <span>VN 2026 PDPL • Light/Dark PWA</span>
              </span>
            </div>
          </motion.div>

          <div className="lg:col-span-7">
            <ResponsiveSlideDeck
              items={DOMATION_FEATURES}
              keyExtractor={(feature) => feature.title}
              desktopMode="grid"
              desktopGridClass="lg:grid-cols-3"
              gapClass="gap-3"
              ariaLabel="Tính năng DOMATION Automation Flow 2026"
              renderItem={(feature) => (
                <div className="group p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:bg-white hover:border-[#1E40FF]/35 hover:shadow-md transition-all h-full">
                  <div className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-200/70 text-[#1E40FF] flex items-center justify-center shrink-0 transition-colors group-hover:bg-[#1E40FF] group-hover:border-[#1E40FF] group-hover:text-white [&_svg]:group-hover:text-white">
                      {feature.icon}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-xs sm:text-[13px] font-bold text-slate-900 mb-0.5 leading-snug">
                        {feature.title}
                      </h3>
                      <p className="text-[11.5px] text-slate-600 leading-relaxed line-clamp-3">
                        {feature.desc}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            />
          </div>
        </div>

        {/* 5 Real DOMATION 2026 Product Screenshots Bento (2 featured + 3 balanced row, 0 crop, 0 CLS) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
          {DOMATION_2026_OVERHAUL_SHOWCASE.map((screen, idx) => (
            <button
              key={screen.id}
              type="button"
              onClick={() =>
                setPreviewMedia({
                  src: screen.image,
                  title: screen.title,
                  desc: screen.subtitle,
                })
              }
              className={`group text-left rounded-2xl bg-white border border-slate-200/90 hover:border-[#1E40FF]/45 shadow-sm hover:shadow-xl transition-all p-2.5 sm:p-3 flex flex-col justify-between cursor-pointer min-w-0 ${
                idx < 2 ? 'lg:col-span-3' : 'lg:col-span-2'
              }`}
            >
              <div>
                <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden bg-slate-50 border border-slate-200/75 mb-3">
                  <img
                    src={screen.image}
                    alt={`${screen.title} — ${screen.metric}`}
                    width={screen.width}
                    height={screen.height}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                  <span className="absolute top-2 right-2 w-8 h-8 rounded-lg bg-white/95 border border-slate-200 text-slate-700 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm">
                    <Maximize2 size={13} />
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-1.5 px-1 mb-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#1E40FF]">
                    {screen.badge}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-blue-50 border border-blue-200/80 text-[#1D4ED8] text-[11px] font-bold tabular-nums">
                    {screen.metric}
                  </span>
                </div>

                <h3 className="px-1 text-sm sm:text-[15px] font-extrabold text-slate-900 group-hover:text-[#1E40FF] transition-colors leading-snug mb-1">
                  {screen.title}
                </h3>

                <p className="px-1 text-xs text-slate-600 leading-relaxed line-clamp-2 mb-2.5">
                  {screen.subtitle}
                </p>
              </div>

              <div className="px-1 pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] font-bold text-slate-700">
                <span className="inline-flex items-center gap-1 text-emerald-700 truncate">
                  <CheckCircle2 size={12} className="shrink-0" />
                  <span className="truncate">{screen.highlights[0]}</span>
                </span>
                <span className="text-[#1E40FF] shrink-0 whitespace-nowrap">Phóng to</span>
              </div>
            </button>
          ))}
        </div>

        {/* Platform Utility Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
          {DOMATION_2026_PLATFORM_PILLARS.map((item) => (
            <div
              key={item.label}
              className="rounded-xl bg-slate-50/90 border border-slate-200/80 px-3 py-2.5 min-w-0"
            >
              <div className="text-[11px] font-extrabold text-slate-900 truncate tabular-nums">
                {item.label}
              </div>
              <div className="text-[11px] text-slate-500 leading-tight truncate mt-0.5">
                {item.detail}
              </div>
            </div>
          ))}
        </div>

        {/* Secondary Toggleable Archive: 11 Additional Automation & AI Screens */}
        <div className="pt-2 border-t border-slate-200/70">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-bold text-slate-600">
              Thư viện giao diện Automation &amp; AI bổ sung ({WORKFLOW_IMAGES.length} màn hình)
            </span>
            <button
              type="button"
              onClick={() => setShowLegacyDeck((v) => !v)}
              className="ql-btn-outline min-h-[44px] px-4 py-2 text-xs font-bold cursor-pointer"
            >
              <span>{showLegacyDeck ? 'Thu gọn thư viện bổ sung' : 'Xem thêm 11 màn hình'}</span>
            </button>
          </div>

          {showLegacyDeck && (
            <div className="mt-5">
              <ResponsiveSlideDeck
                items={WORKFLOW_IMAGES}
                keyExtractor={(item) => item.label}
                desktopMode="slider"
                desktopPerPage={4}
                desktopGridClass="lg:grid-cols-2"
                gapClass="gap-3.5"
                ariaLabel="Giao diện DOMATION Automation & AI bổ sung"
                renderItem={(item, idx) => (
                  <button
                    type="button"
                    onClick={() =>
                      setPreviewMedia({
                        src: item.src,
                        title: item.label,
                      })
                    }
                    className="group relative w-full text-left rounded-2xl overflow-hidden bg-slate-50/70 border border-slate-200/90 hover:border-[#1E40FF]/45 shadow-sm hover:shadow-xl transition-all cursor-pointer p-2 h-full"
                  >
                    <div className="relative rounded-xl overflow-hidden bg-white aspect-[16/10]">
                      <img
                        src={item.src}
                        alt={item.label}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-contain group-hover:scale-[1.02] transition-transform duration-500"
                      />
                      <span className="absolute top-2 right-2 w-8 h-8 rounded-lg bg-white/95 border border-slate-200 text-slate-700 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm">
                        <Maximize2 size={13} />
                      </span>
                    </div>
                    <div className="px-2 pt-2.5 pb-1 flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-800 group-hover:text-[#1E40FF] transition-colors truncate">
                        {item.label}
                      </span>
                      <span className="text-[11px] font-mono text-slate-500 tabular-nums shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>
                  </button>
                )}
              />
            </div>
          )}
        </div>
      </div>

      <Modal
        isOpen={!!previewMedia}
        onClose={() => setPreviewMedia(null)}
        title={previewMedia?.title || 'DOMATION Automation 2026 Preview'}
        className="max-w-5xl"
      >
        {previewMedia && (
          <div className="space-y-3">
            <div className="flex justify-center items-center w-full bg-slate-50 rounded-2xl p-2 border border-slate-200">
              <img
                src={previewMedia.src}
                alt={previewMedia.title}
                className="max-w-full max-h-[75dvh] object-contain rounded-xl"
                loading="lazy"
                decoding="async"
              />
            </div>
            {previewMedia.desc && (
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed text-center max-w-3xl mx-auto">
                {previewMedia.desc}
              </p>
            )}
          </div>
        )}
      </Modal>
    </section>
  );
};

export default AutoFlowPro;
