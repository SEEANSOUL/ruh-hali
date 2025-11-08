'use client';

import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Edit2, Trash2, Calendar, Tag, Users, CheckSquare, Loader2, Video, MonitorUp, Copy, PhoneOff } from 'lucide-react';
import { format } from 'date-fns';
import { Card, List, useBoardStore } from '@/store/boardStore';
import { databases, COLLECTIONS, DATABASE_ID, generateId } from '@/lib/appwrite';

interface CardModalProps {
  card: Card;
  onClose: () => void;
  onUpdate?: (cardId: string, updates: Partial<Card>) => void;
  onDelete?: (cardId: string) => void;
  onMove?: (card: Card, targetListId: string) => Promise<void>;
}

const STATUS_OPTIONS = [
  {
    key: 'todo',
    label: 'Yapılacak',
    subtitle: 'Planlama aşaması',
    matchers: ['yapilacak', 'yapılacak', 'todo', 'to do'],
    gradient: 'from-sky-500/30 via-sky-400/20 to-sky-300/10',
  },
  {
    key: 'doing',
    label: 'Yapılıyor',
    subtitle: 'Çalışma sürüyor',
    matchers: ['yapiliyor', 'yapılıyor', 'doing'],
    gradient: 'from-amber-500/35 via-amber-400/20 to-amber-300/10',
  },
  {
    key: 'done',
    label: 'Yapıldı',
    subtitle: 'Tamamlandı',
    matchers: ['yapildi', 'yapıldı', 'done'],
    gradient: 'from-emerald-500/35 via-emerald-400/20 to-emerald-300/10',
  },
  {
    key: 'cancelled',
    label: 'İptal',
    subtitle: 'Durduruldu',
    matchers: ['iptal', 'iptal edildi', 'cancel', 'cancelled'],
    gradient: 'from-rose-500/35 via-rose-400/20 to-rose-300/10',
  },
] as const;

export default function CardModal({ card, onClose, onUpdate, onDelete, onMove }: CardModalProps) {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [isEditingDescription, setIsEditingDescription] = useState(!card.description);
  const [title, setTitle] = useState(card.title);
  const [description, setDescription] = useState(card.description || '');
  const [lastSavedTitle, setLastSavedTitle] = useState(card.title);
  const [lastSavedDescription, setLastSavedDescription] = useState(card.description || '');
  const [isMounted, setIsMounted] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [tempStatusKey, setTempStatusKey] = useState<string | null>(null);
  const { currentBoard, addListToCurrentBoard } = useBoardStore();
  const [isCallOpen, setIsCallOpen] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);

  useEffect(() => {
    setIsEditingTitle(false);
    setIsEditingDescription(!card.description);
    setTitle(card.title);
    setDescription(card.description || '');
    setLastSavedTitle(card.title);
    setLastSavedDescription(card.description || '');
  }, [card]);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    setTempStatusKey(null);
  }, [card.listId]);

  const normalize = (value: string) =>
    value
      .toLocaleLowerCase('tr-TR')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

  const getStatusOptionByListId = useMemo(() => {
    if (!currentBoard) return () => null;
    return (listId: string) => {
      const targetList = currentBoard.lists.find((list) => list.$id === listId);
      if (!targetList) return null;
      const normalizedTitle = normalize(targetList.title);
      return (
        STATUS_OPTIONS.find((option) =>
          option.matchers.some((matcher) => normalizedTitle.includes(normalize(matcher)))
        ) || null
      );
    };
  }, [currentBoard]);

  const activeStatusKey = tempStatusKey ?? getStatusOptionByListId(card.listId)?.key ?? null;

  const findListByStatusKey = (statusKey: string) => {
    if (!currentBoard) return undefined;
    const option = STATUS_OPTIONS.find((status) => status.key === statusKey);
    if (!option) return undefined;
    return currentBoard.lists.find((list) => {
      const normalizedTitle = normalize(list.title);
      return option.matchers.some((matcher) => normalizedTitle.includes(normalize(matcher)));
    });
  };

  const createListForStatus = async (statusKey: string): Promise<List | null> => {
    if (!currentBoard) return null;

    const option = STATUS_OPTIONS.find((status) => status.key === statusKey);
    if (!option) return null;

    const listId = generateId();
    try {
      await databases.createDocument(DATABASE_ID, COLLECTIONS.LISTS, listId, {
        boardId: currentBoard.$id,
        title: option.label,
        order: Date.now(),
        createdAt: new Date().toISOString(),
      });

      const newList: List = {
        $id: listId,
        boardId: currentBoard.$id,
        title: option.label,
        order: Date.now(),
        cards: [],
      };

      addListToCurrentBoard(newList);
      return newList;
    } catch (error) {
      console.error('Liste oluşturulamadı:', error);
      alert('İptal listesi oluşturulurken bir hata oluştu. Lütfen tekrar deneyin.');
      return null;
    }
  };

  const ensureListForStatus = async (statusKey: string): Promise<List | null> => {
    let targetList = findListByStatusKey(statusKey) || null;

    if (!targetList && statusKey === 'cancelled') {
      targetList = await createListForStatus(statusKey);
    }

    return targetList;
  };

  const handleStatusChange = async (statusKey: string) => {
    if (statusUpdating) return;
    setStatusUpdating(true);

    try {
      const targetList = await ensureListForStatus(statusKey);
      if (!targetList) {
        if (statusKey !== 'cancelled') {
          alert('Bu durum için uygun bir liste bulunamadı. Lütfen ilgili listeyi oluşturun.');
        }
        setStatusUpdating(false);
        return;
      }

      if (targetList.$id === card.listId) {
        setStatusUpdating(false);
        return;
      }

      setTempStatusKey(statusKey);

      if (onMove) {
        await onMove(card, targetList.$id);
      } else if (onUpdate) {
        await onUpdate(card.$id, { listId: targetList.$id });
      }
    } catch (error) {
      console.error('Durum güncellenirken hata:', error);
      alert('Durum güncellenirken bir hata oluştu.');
      setTempStatusKey(null);
    } finally {
      setStatusUpdating(false);
    }
  };

  const meetingRoom = useMemo(() => {
    const sanitizedCardId = card.$id.replace(/[^a-zA-Z0-9_-]/g, '');
    return `Palalorelo-${sanitizedCardId}`;
  }, [card.$id]);

  const meetingUrl = useMemo(() => {
    return `https://meet.jit.si/${meetingRoom}#config.prejoinPageEnabled=false&config.startWithAudioMuted=false&config.startWithVideoMuted=false`;
  }, [meetingRoom]);

  const handleStartCall = () => {
    setIsCallOpen(true);
  };

  const handleEndCall = () => {
    setIsCallOpen(false);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(meetingUrl);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (error) {
      console.error('Bağlantı kopyalanamadı:', error);
      alert('Bağlantı kopyalanamadı. Tarayıcınızın kopyalama izinlerini kontrol edin.');
    }
  };

  const dueDate = card.dueDate ? new Date(card.dueDate) : null;
  const isOverdue = dueDate && dueDate < new Date();
  
  const checklists = Array.isArray(card.checklists) ? card.checklists : [];
  const completedChecklists = checklists.filter((item) => item.completed).length || 0;
  const totalChecklists = checklists.length || 0;

  const saveUpdates = (updates: Partial<Card>) => {
    if (onUpdate) {
      onUpdate(card.$id, updates);
    }
  };

  const handleSaveTitle = () => {
    if (title !== lastSavedTitle) {
      saveUpdates({ title });
      setLastSavedTitle(title);
    }
    setIsEditingTitle(false);
  };

  const handleSaveDescription = () => {
    if (description !== lastSavedDescription) {
      saveUpdates({ description });
      setLastSavedDescription(description);
    }
    setIsEditingDescription(false);
  };

  const handleCancelDescription = () => {
    setDescription(lastSavedDescription);
    setIsEditingDescription(false);
  };

  const handleDelete = () => {
    if (onDelete) {
      onDelete(card.$id);
      onClose();
    }
  };

  if (!isMounted) return null;

  return createPortal(
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 sm:p-6 backdrop-blur-xl"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="relative z-10 flex w-full max-w-3xl max-h-[90vh] flex-col overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-br from-[#1b1b1e]/95 via-[#121214]/95 to-[#0b0b0d]/90 text-white shadow-[0_40px_120px_rgba(0,0,0,0.6)]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="pointer-events-none absolute -top-32 right-0 h-72 w-72 rounded-full bg-purple-500/20 blur-[120px]" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-sky-400/25 blur-[100px]" />

          {/* Header */}
          <div className="relative z-10 border-b border-white/5 bg-white/5/10 px-6 pt-6 pb-5 sm:px-8">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/60">
              Kart Detayı
            </div>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex-1">
              {isEditingTitle ? (
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-2xl font-semibold text-white outline-none transition focus:border-white/30 focus:ring-2 focus:ring-white/30"
                  autoFocus
                />
              ) : (
                  <div className="space-y-2">
                    <h2 className="text-3xl font-bold leading-tight text-white">{title}</h2>
                    <p className="text-sm text-white/50">Kartın detaylarını burada görüntüleyebilir ve düzenleyebilirsiniz.</p>
                  </div>
              )}
            </div>
            
              <div className="flex items-center gap-2 self-start rounded-full bg-white/5 p-1.5">
              <button
                  onClick={() => (isEditingTitle ? handleSaveTitle() : setIsEditingTitle(true))}
                  className="rounded-full p-2 text-white/70 transition hover:bg-white/10 hover:text-white"
                title={isEditingTitle ? 'Kaydet' : 'Düzenle'}
              >
                  <Edit2 className="h-4 w-4" />
              </button>
              
              <button
                onClick={handleDelete}
                  className="rounded-full p-2 text-red-300 transition hover:bg-red-500/20 hover:text-red-200"
                title="Sil"
              >
                  <Trash2 className="h-4 w-4" />
              </button>
              
              <button
                onClick={onClose}
                  className="rounded-full p-2 text-white/70 transition hover:bg-white/10 hover:text-white"
              >
                  <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Labels */}
          {card.labels && Array.isArray(card.labels) && card.labels.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
              {card.labels.map((label) => (
                <span
                  key={label.id}
                    className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold"
                    style={{ backgroundColor: label.color + '25', color: label.color }}
                >
                    <Tag className="h-3.5 w-3.5" />
                  {label.text}
                </span>
              ))}
            </div>
          )}
          </div>

          <div className="relative z-10 flex flex-1 flex-col overflow-y-auto">
            <div className="grid grid-cols-1 gap-6 px-6 py-6 sm:grid-cols-[1.6fr,1fr] sm:px-8 sm:py-8">
          {/* Description */}
              <div className="rounded-2xl border border-white/10 bg-black/20 p-5 shadow-inner shadow-black/20">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold uppercase tracking-wide text-white/70">Açıklama</h3>
                    <p className="mt-1 text-xs text-white/40">Kartınızın amacı ve ayrıntıları.</p>
                  </div>
              {!isEditingDescription && (
                <button
                  onClick={() => setIsEditingDescription(true)}
                      className="rounded-full border border-white/10 px-3 py-1 text-xs font-medium text-white/70 transition hover:border-white/30 hover:text-white"
                >
                  Düzenle
                </button>
              )}
            </div>

            {isEditingDescription ? (
                  <div className="space-y-3">
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Açıklama ekleyin..."
                      className="h-40 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white placeholder-white/30 focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/25"
                    />
                    <div className="flex items-center gap-2">
                <button
                  onClick={handleSaveDescription}
                        className="rounded-full bg-white/15 px-5 py-2 text-sm font-semibold text-white transition hover:bg-white/25"
                >
                  Kaydet
                </button>
                <button
                  onClick={handleCancelDescription}
                        className="rounded-full px-5 py-2 text-sm font-semibold text-white/60 transition hover:bg-white/10 hover:text-white"
                >
                  İptal
                </button>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl bg-black/40 px-4 py-5 text-sm leading-relaxed text-white/70">
                    {description ? (
                      <p className="whitespace-pre-wrap">{description}</p>
                    ) : (
                      <span className="italic text-white/35">Açıklama eklenmemiş.</span>
                    )}
              </div>
            )}
          </div>

              {/* Status + Metadata + Video */}
              <div className="grid gap-4">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 shadow-inner shadow-black/10">
                  <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/60">Durum</p>
                      <p className="mt-1 text-sm text-white/45">Kartın süreçteki konumunu belirleyin.</p>
                    </div>
                    <span className="mt-3 inline-flex items-center rounded-full bg-white/5 px-3 py-1 text-[11px] font-medium text-white/55 sm:mt-0">
                      {activeStatusKey ? STATUS_OPTIONS.find((opt) => opt.key === activeStatusKey)?.label : 'Durum seçilmedi'}
                    </span>
                  </div>
                  <div className="flex flex-col gap-3">
                    {STATUS_OPTIONS.map((option) => {
                      const isActive = activeStatusKey === option.key;
                      const isPending = statusUpdating && (tempStatusKey ?? activeStatusKey) === option.key;
                      return (
                        <button
                          key={option.key}
                          type="button"
                          onClick={() => handleStatusChange(option.key)}
                          disabled={statusUpdating}
                          className={`group relative flex w-full flex-col items-start gap-1 rounded-xl border px-4 py-3 text-left transition ${
                            isActive
                              ? `border-white/40 bg-gradient-to-br ${option.gradient} text-white shadow-lg shadow-black/30`
                              : 'border-white/10 bg-black/20 text-white/55 hover:border-white/20 hover:text-white'
                          } ${statusUpdating ? 'cursor-wait opacity-80' : ''}`}
                        >
                          <span className="text-sm font-semibold">{option.label}</span>
                          <span className="text-[11px] text-white/50 group-hover:text-white/70">{option.subtitle}</span>
                          {isPending && <Loader2 className="absolute right-3 top-3 h-4 w-4 animate-spin text-white/80" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#14161d] via-[#181a23] to-[#0f1118] p-4 shadow-lg shadow-black/25">
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/60">Görüntülü Görüşme</p>
                      <p className="mt-1 text-sm text-white/45">Jitsi Meet ile ücretsiz görüntülü konuşma ve ekran paylaşımı.</p>
                    </div>
                    <button
                      onClick={handleCopyLink}
                      className="inline-flex items-center gap-1 rounded-full border border-white/10 px-3 py-1 text-[11px] font-medium text-white/60 transition hover:border-white/25 hover:text-white/90"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      {copySuccess ? 'Kopyalandı' : 'Bağlantıyı kopyala'}
                    </button>
                  </div>

                  <div className="flex flex-col gap-3">
                    {!isCallOpen ? (
                      <button
                        onClick={handleStartCall}
                        className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white/15 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/25"
                      >
                        <Video className="h-4 w-4" />
                        Görüşme Başlat
                      </button>
                    ) : (
                      <>
                        <div className="relative w-full overflow-hidden rounded-2xl border border-white/10 bg-black/40">
                          <iframe
                            key={meetingRoom}
                            src={meetingUrl}
                            allow="camera; microphone; fullscreen; display-capture"
                            className="h-[260px] w-full"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={handleEndCall}
                            className="inline-flex items-center gap-2 rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-200 transition hover:bg-red-500/20"
                          >
                            <PhoneOff className="h-4 w-4" />
                            Görüşmeyi Bitir
                          </button>
                          <a
                            href={meetingUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/10 px-4 py-2 text-sm font-medium text-white/80 transition hover:border-white/25 hover:text-white"
                          >
                            <MonitorUp className="h-4 w-4" />
                            Yeni Sekmede Aç
                          </a>
                        </div>
                      </>
                    )}
                  </div>
                </div>

            {dueDate && (
                  <div className={`rounded-2xl border px-4 py-4 shadow-lg shadow-black/20 ${isOverdue ? 'border-red-500/40 bg-red-500/15 text-red-100' : 'border-white/10 bg-white/5 text-white/80'}`}>
                    <div className="mb-2 flex items-center justify-between text-xs uppercase tracking-wider">
                      <span>Son Tarih</span>
                <Calendar className="h-4 w-4" />
                    </div>
                    <p className="text-lg font-semibold">
                      {format(dueDate, 'dd MMM yyyy')}
                    </p>
                    {isOverdue && <p className="mt-1 text-xs font-semibold text-red-200/80">Bu kartın süresi doldu!</p>}
              </div>
            )}
            
            {totalChecklists > 0 && (
                  <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-white/80 shadow-lg shadow-black/20">
                    <div className="mb-2 flex items-center justify-between text-xs uppercase tracking-wider">
                      <span>Kontrol Listeleri</span>
                <CheckSquare className="h-4 w-4" />
                    </div>
                    <p className="text-lg font-semibold">{completedChecklists}/{totalChecklists} tamamlandı</p>
                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-500"
                        style={{ width: `${Math.round((completedChecklists / totalChecklists) * 100)}%` }}
                      />
                    </div>
              </div>
            )}
            
            {card.assignedUsers && card.assignedUsers.length > 0 && (
                  <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-white/80 shadow-lg shadow-black/20">
                    <div className="mb-2 flex items-center justify-between text-xs uppercase tracking-wider">
                      <span>Atanan Kişiler</span>
                <Users className="h-4 w-4" />
                    </div>
                    <p className="text-lg font-semibold">{card.assignedUsers.length} kişi</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {card.assignedUsers.slice(0, 4).map((user) => (
                        <span key={user} className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/80">
                          {user}
                        </span>
                      ))}
                      {card.assignedUsers.length > 4 && (
                        <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/50">
                          +{card.assignedUsers.length - 4} daha
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  , document.body);
}

