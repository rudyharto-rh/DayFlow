import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckSquare,
  ExternalLink,
  Link2,
  Receipt,
  Search,
  X,
} from 'lucide-react';
import {
  FinanceMenuSection,
  LinkItem,
  NavTab,
  NoteItem,
  ScheduleEvent,
  TaskItem,
  TransactionItem,
} from '../types/modules';
import { isSafeHttpUrl } from '../utils/security';
import { AppLang, DICTIONARY } from '../i18n/translations';
import { formatRupiah } from './FinanceModule';

interface GlobalSearchModalProps {
  isOpen: boolean;
  lang: AppLang;
  tasks: TaskItem[];
  events: ScheduleEvent[];
  notes: NoteItem[];
  links: LinkItem[];
  transactions: TransactionItem[];
  hideAmounts: boolean;
  onClose: () => void;
  onNavigateTab: (tab: NavTab) => void;
  onOpenFinanceSection: (section: FinanceMenuSection) => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  lang,
  tasks,
  events,
  notes,
  links,
  transactions,
  hideAmounts,
  onClose,
  onNavigateTab,
  onOpenFinanceSection,
}) => {
  const t = DICTIONARY[lang].globalSearch;
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (isOpen) {
      setQuery('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const trimmed = query.trim().toLowerCase();

  const results = useMemo(() => {
    if (!trimmed) {
      return {
        tasks: [] as TaskItem[],
        events: [] as ScheduleEvent[],
        notes: [] as NoteItem[],
        links: [] as LinkItem[],
        transactions: [] as TransactionItem[],
      };
    }

    return {
      tasks: tasks
        .filter(
          (item) =>
            item.title.toLowerCase().includes(trimmed) ||
            item.project.toLowerCase().includes(trimmed)
        )
        .slice(0, 5),
      events: events
        .filter(
          (ev) =>
            ev.title.toLowerCase().includes(trimmed) ||
            (ev.location ?? '').toLowerCase().includes(trimmed)
        )
        .slice(0, 5),
      notes: notes
        .filter(
          (n) =>
            n.title.toLowerCase().includes(trimmed) ||
            n.content.toLowerCase().includes(trimmed) ||
            n.folder.toLowerCase().includes(trimmed)
        )
        .slice(0, 5),
      links: links
        .filter(
          (l) =>
            l.title.toLowerCase().includes(trimmed) ||
            l.folder.toLowerCase().includes(trimmed) ||
            l.description.toLowerCase().includes(trimmed)
        )
        .slice(0, 5),
      transactions: transactions
        .filter(
          (tx) =>
            tx.title.toLowerCase().includes(trimmed) ||
            tx.category.toLowerCase().includes(trimmed) ||
            tx.owner.toLowerCase().includes(trimmed)
        )
        .slice(0, 5),
    };
  }, [trimmed, tasks, events, notes, links, transactions]);

  if (!isOpen) return null;

  const totalMatches =
    results.tasks.length +
    results.events.length +
    results.notes.length +
    results.links.length +
    results.transactions.length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.title}
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-start justify-center p-4 pt-12 sm:pt-20"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white dark:bg-[#1F1C18] w-full max-w-2xl rounded-3xl border border-[#E6E1D6] dark:border-[#2F2B25] shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
        {/* Search Input Header */}
        <div className="px-4 py-3.5 border-b border-[#EFECE3] dark:border-[#2F2B25] flex items-center gap-3">
          <Search className="w-5 h-5 text-[#877E72] shrink-0" aria-hidden="true" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.placeholder}
            className="flex-1 bg-transparent text-sm text-[#26211B] dark:text-[#F3EFE6] placeholder:text-[#8B8276] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="w-8 h-8 rounded-xl hover:bg-[#F2EFE7] dark:hover:bg-[#2A2620] flex items-center justify-center text-[#5C544B] dark:text-[#C9C1B4] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results Area */}
        <div className="p-4 overflow-y-auto space-y-4">
          {!trimmed && (
            <p className="py-8 text-center text-xs text-[#736B60] dark:text-[#A8A093] px-4">
              {t.emptyQuery}
            </p>
          )}

          {trimmed && totalMatches === 0 && (
            <p className="py-8 text-center text-xs text-[#736B60] dark:text-[#A8A093] px-4">
              {t.noResults}
            </p>
          )}

          {results.tasks.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold text-[#736B60] dark:text-[#A8A093] px-2">
                {t.sections.tasks}
              </p>
              {results.tasks.map((task) => (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => {
                    onNavigateTab('tugas');
                    onClose();
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-2xl hover:bg-[#FAF8F4] dark:hover:bg-[#26221D] flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CheckSquare className="w-4 h-4 text-[#C7A23A] shrink-0" aria-hidden="true" />
                    <span
                      className={`text-xs font-medium truncate ${
                        task.completed
                          ? 'line-through text-[#8B8276]'
                          : 'text-[#26211B] dark:text-[#F3EFE6]'
                      }`}
                    >
                      {task.title}
                    </span>
                  </div>
                  <span className="text-[11px] text-[#736B60] dark:text-[#A8A093] tabular-nums shrink-0">
                    {task.project} · {task.dueDate}
                  </span>
                </button>
              ))}
            </div>
          )}

          {results.events.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold text-[#736B60] dark:text-[#A8A093] px-2">
                {t.sections.events}
              </p>
              {results.events.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => {
                    onNavigateTab('jadwal');
                    onClose();
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-2xl hover:bg-[#FAF8F4] dark:hover:bg-[#26221D] flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Calendar className="w-4 h-4 text-[#56858C] shrink-0" aria-hidden="true" />
                    <span className="text-xs font-medium text-[#26211B] dark:text-[#F3EFE6] truncate">
                      {ev.title}
                    </span>
                  </div>
                  <span className="text-[11px] text-[#736B60] dark:text-[#A8A093] tabular-nums shrink-0">
                    {ev.date} · {ev.startTime}
                  </span>
                </button>
              ))}
            </div>
          )}

          {results.notes.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold text-[#736B60] dark:text-[#A8A093] px-2">
                {t.sections.notes}
              </p>
              {results.notes.map((note) => (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => {
                    onNavigateTab('catatan');
                    onClose();
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-2xl hover:bg-[#FAF8F4] dark:hover:bg-[#26221D] flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <BookOpen className="w-4 h-4 text-[#A56272] shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#26211B] dark:text-[#F3EFE6] truncate">
                        {note.title}
                      </p>
                      <p className="text-[11px] text-[#736B60] dark:text-[#A8A093] truncate">
                        {note.content}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] text-[#736B60] dark:text-[#A8A093] shrink-0">
                    {note.folder}
                  </span>
                </button>
              ))}
            </div>
          )}

          {results.links.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold text-[#736B60] dark:text-[#A8A093] px-2">
                {t.sections.links}
              </p>
              {results.links.map((link) => {
                const safeUrl = isSafeHttpUrl(link.url) ? link.url : '#';
                return (
                  <a
                    key={link.id}
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={onClose}
                    className="w-full px-3 py-2.5 rounded-2xl hover:bg-[#FAF8F4] dark:hover:bg-[#26221D] flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Link2 className="w-4 h-4 text-[#3B6340] shrink-0" aria-hidden="true" />
                      <span className="text-xs font-medium text-[#26211B] dark:text-[#F3EFE6] truncate">
                        {link.title}
                      </span>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-[#877E72] shrink-0" aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          )}

          {results.transactions.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold text-[#736B60] dark:text-[#A8A093] px-2">
                {t.sections.transactions}
              </p>
              {results.transactions.map((tx) => (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => {
                    onOpenFinanceSection('transaksi');
                    onClose();
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-2xl hover:bg-[#FAF8F4] dark:hover:bg-[#26221D] flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Receipt className="w-4 h-4 text-[#284B2A] dark:text-[#86C48B] shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#26211B] dark:text-[#F3EFE6] truncate">
                        {tx.title}
                      </p>
                      <p className="text-[11px] text-[#736B60] dark:text-[#A8A093] truncate">
                        {tx.category} · {tx.date}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-semibold tabular-nums shrink-0 ${
                      tx.type === 'masuk'
                        ? 'text-[#2A4D2E] dark:text-[#86C48B]'
                        : 'text-[#26211B] dark:text-[#F3EFE6]'
                    }`}
                  >
                    {tx.type === 'masuk' ? '+' : '-'}
                    {formatRupiah(tx.amount, hideAmounts)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer Tip */}
        <div className="px-4 py-2.5 bg-[#FAF8F4] dark:bg-[#191613] border-t border-[#EFECE3] dark:border-[#2F2B25] text-[11px] text-[#736B60] dark:text-[#A8A093] hidden sm:block">
          {t.shortcutHint}
        </div>
      </div>
    </div>
  );
};
