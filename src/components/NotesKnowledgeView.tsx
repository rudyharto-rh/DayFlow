import React, { useMemo, useState } from 'react';
import { BookOpen, ExternalLink, Link2, Pencil, Pin, Plus, Search, Trash2, X } from 'lucide-react';
import { LinkItem, NoteItem, NoteKind } from '../types/modules';
import { isSafeHttpUrl } from '../utils/security';
import { AppLang, DICTIONARY } from '../i18n/translations';

interface NotesKnowledgeViewProps {
  notes: NoteItem[];
  links: LinkItem[];
  lang: AppLang;
  onSelectCreateNote: (kind?: NoteKind) => void;
  onUpdateNote: (updated: NoteItem) => void;
  onDeleteNote: (id: string) => void;
  onUpdateLink?: (updated: LinkItem) => void;
  onDeleteLink: (id: string) => void;
  onOpenQuickAddLink: () => void;
}

export const NotesKnowledgeView: React.FC<NotesKnowledgeViewProps> = ({
  notes,
  links,
  lang,
  onSelectCreateNote,
  onUpdateNote,
  onDeleteNote,
  onUpdateLink,
  onDeleteLink,
  onOpenQuickAddLink,
}) => {
  const t = DICTIONARY[lang].notes;
  const [filterKind, setFilterKind] = useState<'semua' | NoteKind>('semua');
  const [query, setQuery] = useState('');
  const [selectedNoteId, setSelectedNoteId] = useState<string>(notes[0]?.id ?? '');
  const [editingLink, setEditingLink] = useState<LinkItem | null>(null);

  const filteredNotes = useMemo(() => {
    const sorted = [...notes].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
    return sorted.filter((n) => {
      if (filterKind !== 'semua' && n.kind !== filterKind) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q) ||
          n.folder.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [notes, filterKind, query]);

  const activeNote = useMemo(
    () => notes.find((n) => n.id === selectedNoteId) ?? filteredNotes[0] ?? null,
    [notes, selectedNoteId, filteredNotes]
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#A56272]/15 text-[#874957] dark:text-[#DF96A7] flex items-center justify-center shrink-0">
                <BookOpen className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                  {t.title}
                </h2>
                <p className="text-xs text-[#736B60] dark:text-[#A8A093] tabular-nums">
                  {t.savedCount(notes.length)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSelectCreateNote('catatan')}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#26211B] dark:bg-[#E7E1D6] hover:bg-[#3A332B] dark:hover:bg-[#F5F1E8] text-white dark:text-[#1A1714] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.newNote}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F2EFE7] dark:bg-[#2A2620] rounded-xl">
            {(['semua', 'catatan', 'rapat', 'refleksi'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setFilterKind(k)}
                className={`flex-1 px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filterKind === k
                    ? 'bg-white dark:bg-[#1F1C18] text-[#26211B] dark:text-[#F3EFE6] shadow-xs'
                    : 'text-[#6D655A] dark:text-[#A8A093] hover:text-[#26211B] dark:hover:text-[#F3EFE6]'
                }`}
              >
                {k === 'semua' ? t.all : t.kinds[k]}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search
              className="w-4 h-4 text-[#877E72] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-xs text-[#26211B] dark:text-[#F3EFE6] placeholder:text-[#8B8276] focus:outline-none focus:border-[#26211B] dark:focus:border-[#C7A23A]"
            />
          </div>

          <div className="divide-y divide-[#EFECE3] dark:divide-[#2D2923]">
            {filteredNotes.map((note) => {
              const isSelected = activeNote?.id === note.id;
              return (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => setSelectedNoteId(note.id)}
                  className={`w-full text-left py-3 px-3 rounded-2xl transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#EFECE3] dark:bg-[#2E2A24]'
                      : 'hover:bg-[#FAF8F4] dark:hover:bg-[#26221D]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-[#26211B] dark:text-[#F3EFE6] line-clamp-1">
                      {note.title || t.untitled}
                    </p>
                    {note.pinned && (
                      <Pin
                        className="w-3.5 h-3.5 text-[#C7A23A] shrink-0 mt-0.5"
                        aria-label={t.pinned}
                      />
                    )}
                  </div>
                  <p className="text-xs text-[#6D655A] dark:text-[#B5ADA0] line-clamp-2 mt-1 leading-relaxed">
                    {note.content}
                  </p>
                  <div className="flex items-center gap-2 text-[11px] text-[#877E72] dark:text-[#9A9286] mt-1.5">
                    <span>{t.kinds[note.kind]}</span>
                    <span aria-hidden="true">·</span>
                    <span>{note.folder}</span>
                    <span aria-hidden="true">·</span>
                    <span>{note.updatedAt}</span>
                  </div>
                </button>
              );
            })}

            {filteredNotes.length === 0 && (
              <div className="py-8 text-center text-xs text-[#736B60] dark:text-[#A8A093]">
                {t.emptyCategory}
              </div>
            )}
          </div>
        </section>

        <section className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 md:p-6 space-y-4">
          {activeNote ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#EFECE3] dark:border-[#2F2B25]">
                <div className="flex items-center gap-2 text-xs text-[#736B60] dark:text-[#A8A093]">
                  <select
                    aria-label={t.kindFull[activeNote.kind]}
                    value={activeNote.kind}
                    onChange={(e) =>
                      onUpdateNote({
                        ...activeNote,
                        kind: e.target.value as NoteKind,
                        updatedAt: t.justNow,
                      })
                    }
                    className="h-8 px-2.5 rounded-lg bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-xs font-medium text-[#26211B] dark:text-[#F3EFE6] cursor-pointer"
                  >
                    <option value="catatan">{t.kindFull.catatan}</option>
                    <option value="rapat">{t.kindFull.rapat}</option>
                    <option value="refleksi">{t.kindFull.refleksi}</option>
                  </select>
                  <span aria-hidden="true">·</span>
                  <input
                    type="text"
                    aria-label="Folder"
                    value={activeNote.folder}
                    onChange={(e) =>
                      onUpdateNote({
                        ...activeNote,
                        folder: e.target.value,
                        updatedAt: t.justNow,
                      })
                    }
                    className="h-8 px-2.5 rounded-lg bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-xs text-[#26211B] dark:text-[#F3EFE6] w-36"
                  />
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateNote({
                        ...activeNote,
                        pinned: !activeNote.pinned,
                      })
                    }
                    className={`min-h-[36px] px-3 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                      activeNote.pinned
                        ? 'bg-[#C7A23A]/15 border-[#C7A23A]/40 text-[#7A5E12] dark:text-[#E3C15A]'
                        : 'bg-[#FAF8F4] dark:bg-[#26221D] border-[#E6E1D6] dark:border-[#342F28] text-[#5C544B] dark:text-[#C9C1B4] hover:bg-[#EFECE3] dark:hover:bg-[#302B24]'
                    }`}
                  >
                    <Pin className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{activeNote.pinned ? t.pinned : t.pin}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteNote(activeNote.id)}
                    aria-label={activeNote.title}
                    className="min-h-[36px] min-w-[36px] rounded-xl text-[#8B8276] hover:text-[#B36352] hover:bg-[#FAF8F4] dark:hover:bg-[#26221D] inline-flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <input
                type="text"
                aria-label={t.titlePlaceholder}
                value={activeNote.title}
                onChange={(e) =>
                  onUpdateNote({
                    ...activeNote,
                    title: e.target.value,
                    updatedAt: t.justNow,
                  })
                }
                placeholder={t.titlePlaceholder}
                className="w-full text-xl font-semibold text-[#26211B] dark:text-[#F3EFE6] bg-transparent focus:outline-none"
              />

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const existing = activeNote.content.trim();
                    onUpdateNote({
                      ...activeNote,
                      kind: 'rapat',
                      content: existing
                        ? `${existing}\n\n${t.meetingTemplateBody}`
                        : t.meetingTemplateBody,
                      updatedAt: t.justNow,
                    });
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] hover:border-[#C7A23A] text-[11px] font-medium text-[#5C544B] dark:text-[#C9C1B4] cursor-pointer"
                >
                  {t.templateMeetingBtn}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const existing = activeNote.content.trim();
                    onUpdateNote({
                      ...activeNote,
                      kind: 'refleksi',
                      content: existing
                        ? `${existing}\n\n${t.reflectionTemplateBody}`
                        : t.reflectionTemplateBody,
                      updatedAt: t.justNow,
                    });
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] hover:border-[#C7A23A] text-[11px] font-medium text-[#5C544B] dark:text-[#C9C1B4] cursor-pointer"
                >
                  {t.templateReflectionBtn}
                </button>
              </div>

              <textarea
                aria-label={t.contentPlaceholder}
                rows={10}
                value={activeNote.content}
                onChange={(e) =>
                  onUpdateNote({
                    ...activeNote,
                    content: e.target.value,
                    updatedAt: t.justNow,
                  })
                }
                placeholder={t.contentPlaceholder}
                className="w-full text-sm text-[#3B342C] dark:text-[#DDD6CA] leading-relaxed bg-[#FAF8F4] dark:bg-[#26221D] border border-[#ECE7DD] dark:border-[#342F28] rounded-2xl p-4 focus:outline-none focus:border-[#26211B] dark:focus:border-[#C7A23A] resize-y"
              />
            </>
          ) : (
            <div className="py-12 text-center space-y-3">
              <p className="text-sm text-[#736B60] dark:text-[#A8A093]">{t.selectOrCreate}</p>
              <button
                type="button"
                onClick={() => onSelectCreateNote('catatan')}
                className="px-4 py-2 rounded-xl bg-[#26211B] dark:bg-[#E7E1D6] text-white dark:text-[#1A1714] text-xs font-medium cursor-pointer"
              >
                {t.createFirst}
              </button>
            </div>
          )}
        </section>
      </div>

      <section className="rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 md:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#56858C]/15 text-[#3F6970] dark:text-[#7BB0B8] flex items-center justify-center shrink-0">
              <Link2 className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                {t.linksTitle}
              </h2>
              <p className="text-xs text-[#736B60] dark:text-[#A8A093]">{t.linksSub}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenQuickAddLink}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] hover:bg-[#EFECE3] dark:hover:bg-[#302B24] border border-[#E6E1D6] dark:border-[#342F28] text-xs font-medium text-[#26211B] dark:text-[#F3EFE6] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.addLink}</span>
          </button>
        </div>

        {links.length === 0 ? (
          <div className="py-6 text-center text-xs text-[#736B60] dark:text-[#A8A093] rounded-2xl bg-[#FAF8F4] dark:bg-[#26221D] border border-dashed border-[#E6E1D6] dark:border-[#342F28]">
            {t.emptyLinks}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {links.map((item) => {
              const safeUrl = isSafeHttpUrl(item.url) ? item.url : '#';
              return (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#ECE7DD] dark:border-[#342F28] flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[11px] font-medium text-[#736B60] dark:text-[#A8A093]">
                        {item.folder}
                      </span>
                      <div className="flex items-center gap-1">
                        {onUpdateLink && (
                          <button
                            type="button"
                            onClick={() => setEditingLink(item)}
                            aria-label={`${t.editLinkAria}: ${item.title}`}
                            className="p-1 text-[#8B8276] hover:text-[#26211B] dark:hover:text-[#F3EFE6] cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onDeleteLink(item.id)}
                          aria-label={`${t.deleteLinkAria}: ${item.title}`}
                          className="p-1 text-[#8B8276] hover:text-[#B36352] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <h3 className="text-sm font-semibold text-[#26211B] dark:text-[#F3EFE6] mt-1">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#6D655A] dark:text-[#B5ADA0] mt-1 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <a
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium text-[#2A4D2E] dark:text-[#86C48B] hover:underline inline-flex items-center gap-1"
                  >
                    <span>{t.openLink}</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Edit Link Modal */}
      {editingLink && onUpdateLink && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.editLinkTitle}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!editingLink.title.trim()) return;
              const rawUrl = editingLink.url.trim();
              const normalizedUrl =
                rawUrl.startsWith('http://') || rawUrl.startsWith('https://')
                  ? rawUrl
                  : `https://${rawUrl.replace(/^[^a-zA-Z0-9]+/, '') || 'drive.google.com'}`;
              onUpdateLink({
                ...editingLink,
                title: editingLink.title.trim(),
                url: normalizedUrl,
                folder: editingLink.folder.trim() || (lang === 'en' ? 'Reference' : 'Referensi'),
                description: editingLink.description.trim(),
              });
              setEditingLink(null);
            }}
            className="bg-white dark:bg-[#1F1C18] w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl border border-[#E6E1D6] dark:border-[#2F2B25] overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-[#EFECE3] dark:border-[#2F2B25] flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                {t.editLinkTitle}
              </h3>
              <button
                type="button"
                onClick={() => setEditingLink(null)}
                aria-label={t.cancelBtn}
                className="w-8 h-8 rounded-xl hover:bg-[#F2EFE7] dark:hover:bg-[#2A2620] flex items-center justify-center text-[#5C544B] dark:text-[#C9C1B4] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                  {t.linkTitleLabel}
                </label>
                <input
                  type="text"
                  required
                  value={editingLink.title}
                  onChange={(e) => setEditingLink({ ...editingLink, title: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-xs text-[#26211B] dark:text-[#F3EFE6]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                  {t.linkUrlLabel}
                </label>
                <input
                  type="text"
                  required
                  value={editingLink.url}
                  onChange={(e) => setEditingLink({ ...editingLink, url: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-xs text-[#26211B] dark:text-[#F3EFE6]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                  {t.linkFolderLabel}
                </label>
                <input
                  type="text"
                  value={editingLink.folder}
                  onChange={(e) => setEditingLink({ ...editingLink, folder: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-xs text-[#26211B] dark:text-[#F3EFE6]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                  {t.linkDescLabel}
                </label>
                <input
                  type="text"
                  value={editingLink.description}
                  onChange={(e) => setEditingLink({ ...editingLink, description: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-xs text-[#26211B] dark:text-[#F3EFE6]"
                />
              </div>
            </div>
            <div className="px-6 py-4 bg-[#FAF8F4] dark:bg-[#191613] border-t border-[#EFECE3] dark:border-[#2F2B25] flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingLink(null)}
                className="min-h-[38px] px-4 rounded-xl text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4] hover:bg-[#EFECE3] dark:hover:bg-[#2A2620] cursor-pointer"
              >
                {t.cancelBtn}
              </button>
              <button
                type="submit"
                className="min-h-[38px] px-4 rounded-xl bg-[#C7A23A] hover:bg-[#B89430] text-[#1E1B18] text-xs font-semibold cursor-pointer"
              >
                {t.saveLinkBtn}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
