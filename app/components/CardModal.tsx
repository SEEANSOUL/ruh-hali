'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Edit2, Trash2, Calendar, Tag, Users, CheckSquare } from 'lucide-react';
import { format } from 'date-fns';
import { Card } from '@/store/boardStore';

interface CardModalProps {
  card: Card;
  onClose: () => void;
  onUpdate?: (cardId: string, updates: Partial<Card>) => void;
  onDelete?: (cardId: string) => void;
}

export default function CardModal({ card, onClose, onUpdate, onDelete }: CardModalProps) {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [isEditingDescription, setIsEditingDescription] = useState(!card.description);
  const [title, setTitle] = useState(card.title);
  const [description, setDescription] = useState(card.description || '');
  const [lastSavedTitle, setLastSavedTitle] = useState(card.title);
  const [lastSavedDescription, setLastSavedDescription] = useState(card.description || '');

  useEffect(() => {
    setIsEditingTitle(false);
    setIsEditingDescription(!card.description);
    setTitle(card.title);
    setDescription(card.description || '');
    setLastSavedTitle(card.title);
    setLastSavedDescription(card.description || '');
  }, [card]);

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

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-white/10 bg-[#262626] text-white shadow-[0_30px_80px_rgba(0,0,0,0.5)]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-start justify-between px-6 pt-6 pb-4">
            <div className="flex-1">
              {isEditingTitle ? (
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-2xl font-bold text-white outline-none focus:ring-2 focus:ring-white/40"
                  autoFocus
                />
              ) : (
                <h2 className="text-2xl font-bold text-white">{title}</h2>
              )}
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => isEditingTitle ? handleSaveTitle() : setIsEditingTitle(true)}
                className="rounded-lg p-2 transition hover:bg-white/10"
                title={isEditingTitle ? 'Kaydet' : 'Düzenle'}
              >
                <Edit2 className="h-5 w-5 text-white/70" />
              </button>
              
              <button
                onClick={handleDelete}
                className="rounded-lg p-2 transition hover:bg-red-500/20"
                title="Sil"
              >
                <Trash2 className="h-5 w-5 text-red-400" />
              </button>
              
              <button
                onClick={onClose}
                className="rounded-lg p-2 transition hover:bg-white/10"
              >
                <X className="h-5 w-5 text-white/70" />
              </button>
            </div>
          </div>

          {/* Labels */}
          {card.labels && Array.isArray(card.labels) && card.labels.length > 0 && (
            <div className="flex flex-wrap gap-2 px-6 mb-4">
              {card.labels.map((label) => (
                <span
                  key={label.id}
                  className="flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium"
                  style={{ backgroundColor: label.color + '33', color: label.color }}
                >
                  <Tag className="h-4 w-4" />
                  {label.text}
                </span>
              ))}
            </div>
          )}

          {/* Description */}
          <div className="px-6 pb-6">
            <div className="mb-2 flex items-center gap-2">
              <h3 className="text-sm font-semibold text-white/80">Açıklama</h3>
              {!isEditingDescription && (
                <button
                  onClick={() => setIsEditingDescription(true)}
                  className="text-xs font-medium text-white/70 hover:text-white hover:underline"
                >
                  Düzenle
                </button>
              )}
            </div>
            {isEditingDescription ? (
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Açıklama ekleyin..."
                className="w-full min-h-[160px] rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/40 focus:ring-2 focus:ring-white/30"
              />
            ) : (
              <p className="whitespace-pre-wrap text-sm text-white/70">
                {description || <span className="italic text-white/30">Açıklama yok</span>}
              </p>
            )}
            {isEditingDescription && (
              <div className="mt-3 flex items-center gap-2">
                <button
                  onClick={handleSaveDescription}
                  className="rounded-lg bg-white/15 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/25"
                >
                  Kaydet
                </button>
                <button
                  onClick={handleCancelDescription}
                  className="rounded-lg px-4 py-2 text-sm font-medium text-white/60 transition hover:bg-white/10 hover:text-white"
                >
                  İptal
                </button>
              </div>
            )}
          </div>

          {/* Metadata */}
          <div className="flex flex-wrap gap-4 px-6 pb-6 text-sm text-white/70">
            {dueDate && (
              <div className={`flex items-center gap-2 rounded-lg px-3 py-2 ${isOverdue ? 'bg-red-500/20 text-red-200 font-semibold' : 'bg-white/10 text-white/80'}`}>
                <Calendar className="h-4 w-4" />
                <span>{format(dueDate, 'dd MMM yyyy')}</span>
              </div>
            )}
            
            {totalChecklists > 0 && (
              <div className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2">
                <CheckSquare className="h-4 w-4" />
                <span>{completedChecklists}/{totalChecklists} tamamlandı</span>
              </div>
            )}
            
            {card.assignedUsers && card.assignedUsers.length > 0 && (
              <div className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2">
                <Users className="h-4 w-4" />
                <span>{card.assignedUsers.length} kişi</span>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

