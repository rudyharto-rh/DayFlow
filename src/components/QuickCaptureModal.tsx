import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { EventCategory, NoteKind, TaskPriority, WalletItem } from '../types/modules';
import { TODAY_ISO } from '../data/initialData';
import { AppLang, DICTIONARY } from '../i18n/translations';

export type QuickCaptureType = 'tugas' | 'jadwal' | 'catatan' | 'keuangan' | 'tautan';

interface QuickCaptureModalProps {
  isOpen: boolean;
  initialType?: QuickCaptureType;
  initialDate?: string;
  wallets: WalletItem[];
  lang: AppLang;
  onClose: () => void;
  onCreateTask: (payload: {
    title: string;
    project: string;
    dueDate: string;
    dueTime?: string;
    priority: TaskPriority;
    isRoutine: boolean;
    routineInterval?: string;
  }) => void;
  onCreateEvent: (payload: {
    title: string;
    date: string;
    startTime: string;
    endTime?: string;
    category: EventCategory;
    location?: string;
  }) => void;
  onCreateNote: (payload: {
    title: string;
    content: string;
    kind: NoteKind;
    folder: string;
  }) => void;
  onCreateTransaction: (payload: {
    title: string;
    amount: number;
    type: 'keluar' | 'masuk';
    category: string;
    walletId: string;
    date: string;
  }) => void;
  onCreateLink: (payload: {
    title: string;
    url: string;
    folder: string;
    description: string;
  }) => void;
}

export const QuickCaptureModal: React.FC<QuickCaptureModalProps> = ({
  isOpen,
  initialType = 'tugas',
  initialDate = TODAY_ISO,
  wallets,
  lang,
  onClose,
  onCreateTask,
  onCreateEvent,
  onCreateNote,
  onCreateTransaction,
  onCreateLink,
}) => {
  const t = DICTIONARY[lang].quickCapture;
  const catLabels = DICTIONARY[lang].calendar.categories;
  const noteKindLabels = DICTIONARY[lang].notes.kindFull;

  const [captureType, setCaptureType] = useState<QuickCaptureType>(initialType);
  const [title, setTitle] = useState('');
  const [secondary, setSecondary] = useState('');
  const [date, setDate] = useState(initialDate);
  const [time, setTime] = useState('09:00');
  const [priority, setPriority] = useState<TaskPriority>('sedang');
  const [isRoutine, setIsRoutine] = useState(false);
  const [eventCategory, setEventCategory] = useState<EventCategory>('kerja');
  const [noteKind, setNoteKind] = useState<NoteKind>('catatan');
  const [content, setContent] = useState('');

  const [txAmount, setTxAmount] = useState('');
  const [txType, setTxType] = useState<'keluar' | 'masuk'>('keluar');
  const [txWalletId, setTxWalletId] = useState(wallets[0]?.id ?? 'w1');
  const [linkFolder, setLinkFolder] = useState(lang === 'en' ? 'Reference' : 'Referensi');

  useEffect(() => {
    if (isOpen) {
      setCaptureType(initialType);
      setDate(initialDate);
      setTitle('');
      setSecondary('');
      setContent('');
      setIsRoutine(false);
      setTxAmount('');
      setTxType('keluar');
      setTxWalletId(wallets[0]?.id ?? 'w1');
      setLinkFolder(lang === 'en' ? 'Reference' : 'Referensi');
    }
  }, [isOpen, initialType, initialDate, wallets, lang]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (captureType === 'tugas') {
      onCreateTask({
        title: title.trim(),
        project: secondary.trim() || (lang === 'en' ? 'General' : 'Umum'),
        dueDate: date || TODAY_ISO,
        dueTime: time || undefined,
        priority,
        isRoutine,
        routineInterval: isRoutine ? (lang === 'en' ? 'Weekly recurring' : 'Berkala mingguan') : undefined,
      });
    } else if (captureType === 'jadwal') {
      onCreateEvent({
        title: title.trim(),
        date: date || TODAY_ISO,
        startTime: time || '09:00',
        category: eventCategory,
        location: secondary.trim() || undefined,
      });
    } else if (captureType === 'catatan') {
      onCreateNote({
        title: title.trim(),
        content: content.trim() || (lang === 'en' ? 'New note.' : 'Catatan baru.'),
        kind: noteKind,
        folder: secondary.trim() || (lang === 'en' ? 'Quick Notes' : 'Catatan Cepat'),
      });
    } else if (captureType === 'keuangan') {
      const parsedAmount = Number(txAmount.replace(/[^0-9]/g, ''));
      if (!parsedAmount) return;
      onCreateTransaction({
        title: title.trim(),
        amount: parsedAmount,
        type: txType,
        category:
          secondary.trim() ||
          (txType === 'masuk'
            ? lang === 'en'
              ? 'Income'
              : 'Pemasukan'
            : lang === 'en'
              ? 'Groceries'
              : 'Belanja Bulanan'),
        walletId: txWalletId,
        date: date || TODAY_ISO,
      });
    } else if (captureType === 'tautan') {
      const rawUrl = secondary.trim();
      const normalizedUrl =
        rawUrl.startsWith('http://') || rawUrl.startsWith('https://')
          ? rawUrl
          : `https://${rawUrl.replace(/^[^a-zA-Z0-9]+/, '') || 'drive.google.com'}`;
      onCreateLink({
        title: title.trim(),
        url: normalizedUrl,
        folder: linkFolder.trim() || (lang === 'en' ? 'Reference' : 'Referensi'),
        description: content.trim() || (lang === 'en' ? 'Saved link.' : 'Tautan tersimpan.'),
      });
    }

    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.title}
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-[#1F1C18] w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl border border-[#E6E1D6] dark:border-[#2F2B25] overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-[#EFECE3] dark:border-[#2F2B25] flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
            {t.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.cancel}
            className="w-9 h-9 rounded-xl hover:bg-[#F2EFE7] dark:hover:bg-[#2A2620] flex items-center justify-center text-[#5C544B] dark:text-[#C9C1B4] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-5 gap-1 p-1 bg-[#F2EFE7] dark:bg-[#2A2620] rounded-xl">
            {(
              [
                ['tugas', t.tabs.tugas],
                ['jadwal', t.tabs.jadwal],
                ['catatan', t.tabs.catatan],
                ['keuangan', t.tabs.keuangan],
                ['tautan', t.tabs.tautan],
              ] as const
            ).map(([type, label]) => (
              <button
                key={type}
                type="button"
                onClick={() => setCaptureType(type)}
                className={`py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                  captureType === type
                    ? 'bg-white dark:bg-[#1F1C18] text-[#26211B] dark:text-[#F3EFE6] shadow-xs'
                    : 'text-[#6D655A] dark:text-[#A8A093] hover:text-[#26211B] dark:hover:text-[#F3EFE6]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
              {t.nameLabels[captureType]}
            </label>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.placeholders[captureType]}
              className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6] focus:outline-none focus:border-[#26211B] dark:focus:border-[#C7A23A]"
            />
          </div>

          {captureType === 'keuangan' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                    {t.txType}
                  </label>
                  <select
                    value={txType}
                    onChange={(e) => setTxType(e.target.value as 'keluar' | 'masuk')}
                    className="w-full h-11 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-xs text-[#26211B] dark:text-[#F3EFE6]"
                  >
                    <option value="keluar">{t.expense}</option>
                    <option value="masuk">{t.income}</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                    {t.amount}
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={txAmount}
                    onChange={(e) => setTxAmount(e.target.value)}
                    placeholder="150000"
                    className="w-full h-11 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-xs text-[#26211B] dark:text-[#F3EFE6] tabular-nums"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                    {t.wallet}
                  </label>
                  <select
                    value={txWalletId}
                    onChange={(e) => setTxWalletId(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-xs text-[#26211B] dark:text-[#F3EFE6]"
                  >
                    {wallets.length > 0 ? (
                      wallets.map((w) => (
                        <option key={w.id} value={w.id}>
                          {w.name}
                        </option>
                      ))
                    ) : (
                      <option value="w1">{lang === 'en' ? 'Primary Wallet' : 'Dompet Utama'}</option>
                    )}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                    {t.category}
                  </label>
                  <input
                    type="text"
                    value={secondary}
                    onChange={(e) => setSecondary(e.target.value)}
                    placeholder={lang === 'en' ? 'Groceries' : 'Belanja Bulanan'}
                    className="w-full h-11 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-xs text-[#26211B] dark:text-[#F3EFE6]"
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(txType === 'masuk' ? t.categoryChipsIncome : t.categoryChipsExpense).map((chip) => {
                  const active = secondary.trim().toLowerCase() === chip.toLowerCase();
                  return (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setSecondary(chip)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#284B2A] text-white border-[#284B2A]'
                          : 'bg-[#FAF8F4] dark:bg-[#26221D] text-[#5C544B] dark:text-[#C9C1B4] border-[#E6E1D6] dark:border-[#342F28] hover:border-[#C7A23A]'
                      }`}
                    >
                      {chip}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {(captureType === 'tugas' || captureType === 'jadwal') && (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                  {t.date}
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-xs text-[#26211B] dark:text-[#F3EFE6]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                  {t.time}
                </label>
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-xs text-[#26211B] dark:text-[#F3EFE6]"
                />
              </div>
            </div>
          )}

          {captureType === 'tugas' && (
            <div className="grid grid-cols-2 gap-3 items-end">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                  {t.project}
                </label>
                <input
                  type="text"
                  value={secondary}
                  onChange={(e) => setSecondary(e.target.value)}
                  placeholder={lang === 'en' ? 'e.g. Product' : 'Contoh: Produk'}
                  className="w-full h-11 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-xs text-[#26211B] dark:text-[#F3EFE6]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                  {t.priority}
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}
                  className="w-full h-11 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-xs text-[#26211B] dark:text-[#F3EFE6]"
                >
                  <option value="tinggi">{t.priorityOptions.tinggi}</option>
                  <option value="sedang">{t.priorityOptions.sedang}</option>
                  <option value="rendah">{t.priorityOptions.rendah}</option>
                </select>
              </div>
            </div>
          )}

          {captureType === 'tugas' && (
            <label className="flex items-center gap-2.5 text-xs text-[#5C544B] dark:text-[#C9C1B4] cursor-pointer">
              <input
                type="checkbox"
                checked={isRoutine}
                onChange={(e) => setIsRoutine(e.target.checked)}
                className="w-4 h-4 accent-[#2A4D2E] rounded"
              />
              <span>{t.makeRoutine}</span>
            </label>
          )}

          {captureType === 'jadwal' && (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                  {t.category}
                </label>
                <select
                  value={eventCategory}
                  onChange={(e) => setEventCategory(e.target.value as EventCategory)}
                  className="w-full h-11 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-xs text-[#26211B] dark:text-[#F3EFE6]"
                >
                  <option value="kerja">{catLabels.kerja}</option>
                  <option value="rutin">{catLabels.rutin}</option>
                  <option value="pribadi">{catLabels.pribadi}</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                  {t.location}
                </label>
                <input
                  type="text"
                  value={secondary}
                  onChange={(e) => setSecondary(e.target.value)}
                  placeholder="Google Meet / Room..."
                  className="w-full h-11 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-xs text-[#26211B] dark:text-[#F3EFE6]"
                />
              </div>
            </div>
          )}

          {captureType === 'catatan' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                    {t.noteKind}
                  </label>
                  <select
                    value={noteKind}
                    onChange={(e) => setNoteKind(e.target.value as NoteKind)}
                    className="w-full h-11 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-xs text-[#26211B] dark:text-[#F3EFE6]"
                  >
                    <option value="catatan">{noteKindLabels.catatan}</option>
                    <option value="rapat">{noteKindLabels.rapat}</option>
                    <option value="refleksi">{noteKindLabels.refleksi}</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                    {t.folder}
                  </label>
                  <input
                    type="text"
                    value={secondary}
                    onChange={(e) => setSecondary(e.target.value)}
                    placeholder={lang === 'en' ? 'e.g. Projects' : 'Contoh: Proyek'}
                    className="w-full h-11 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-xs text-[#26211B] dark:text-[#F3EFE6]"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                  {t.noteBody}
                </label>
                <textarea
                  rows={4}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder={lang === 'en' ? 'Write key points...' : 'Tuliskan poin utama...'}
                  className="w-full p-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-xs text-[#26211B] dark:text-[#F3EFE6] focus:outline-none focus:border-[#26211B] dark:focus:border-[#C7A23A]"
                />
              </div>
            </>
          )}

          {captureType === 'tautan' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                    {t.urlLabel}
                  </label>
                  <input
                    type="text"
                    value={secondary}
                    onChange={(e) => setSecondary(e.target.value)}
                    placeholder="https://drive.google.com/..."
                    className="w-full h-11 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-xs text-[#26211B] dark:text-[#F3EFE6]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                    {t.folder}
                  </label>
                  <input
                    type="text"
                    value={linkFolder}
                    onChange={(e) => setLinkFolder(e.target.value)}
                    placeholder={t.linkFolderPh}
                    className="w-full h-11 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-xs text-[#26211B] dark:text-[#F3EFE6]"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                  {t.shortDesc}
                </label>
                <input
                  type="text"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder={
                    lang === 'en' ? 'Brief document summary...' : 'Catatan singkat isi dokumen...'
                  }
                  className="w-full h-11 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-xs text-[#26211B] dark:text-[#F3EFE6]"
                />
              </div>
            </>
          )}
        </div>

        <div className="px-6 py-4 bg-[#FAF8F4] dark:bg-[#191613] border-t border-[#EFECE3] dark:border-[#2F2B25] flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-4 rounded-xl text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4] hover:bg-[#EFECE3] dark:hover:bg-[#2A2620] cursor-pointer"
          >
            {t.cancel}
          </button>
          <button
            type="submit"
            className="min-h-[40px] px-5 rounded-xl bg-[#C7A23A] hover:bg-[#B89430] text-[#1E1B18] text-xs font-semibold cursor-pointer"
          >
            {t.save}
          </button>
        </div>
      </form>
    </div>
  );
};
