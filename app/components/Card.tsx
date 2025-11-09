'use client';

import { useState, useEffect } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { Calendar, Tag, Users, CheckSquare, Edit2, Trash2, GripVertical, User } from 'lucide-react';
import { format } from 'date-fns';
import { Card } from '@/store/boardStore';
import CardModal from './CardModal';

interface CardComponentProps {
  card: Card;
  index: number;
  isCompletedList?: boolean;
  isCancelledList?: boolean;
  onUpdate?: (cardId: string, updates: Partial<Card>) => void;
  onDelete?: (cardId: string) => void;
  onMove?: (card: Card, targetListId: string) => Promise<void>;
}

export default function CardComponent({
  card,
  index,
  isCompletedList = false,
  isCancelledList = false,
  onUpdate,
  onDelete,
  onMove,
}: CardComponentProps) {
  const [showModal, setShowModal] = useState(false);
  const [isInlineEditing, setIsInlineEditing] = useState(false);
  const [inlineTitle, setInlineTitle] = useState(card.title);
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: card.$id,
  });

  const dueDate = card.dueDate ? new Date(card.dueDate) : null;
  const isOverdue = dueDate && dueDate < new Date();
  
  const checklists = Array.isArray(card.checklists) ? card.checklists : [];
  const completedChecklists = checklists.filter((item) => item.completed).length || 0;
  const totalChecklists = checklists.length || 0;

  const creatorName =
    card.creatorName ||
    card.createdByName ||
    card.createdBy ||
    (Array.isArray(card.assignedUsers) && card.assignedUsers.length > 0 ? card.assignedUsers[0] : null);

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
  } : undefined;

  const handleDelete = () => {
    if (onDelete) {
      onDelete(card.$id);
    }
  };

  const handleInlineSave = () => {
    if (!inlineTitle.trim()) return;
    if (onUpdate) {
      onUpdate(card.$id, { title: inlineTitle.trim() });
    }
    setIsInlineEditing(false);
  };

  const handleInlineCancel = () => {
    setInlineTitle(card.title);
    setIsInlineEditing(false);
  };

  useEffect(() => {
    setInlineTitle(card.title);
  }, [card.title]);

  return (
    <>
      <div
        ref={setNodeRef}
        style={style}
        {...attributes}
        {...listeners}
        className={`relative rounded-2xl border p-4 pt-6 shadow-[0_12px_32px_rgba(0,0,0,0.45)] transition-all ${
          isCompletedList
            ? 'border-emerald-400/40 bg-emerald-600/20 text-emerald-50'
            : isCancelledList
            ? 'border-rose-500/40 bg-rose-600/20 text-rose-50'
            : 'border-white/10 bg-[#1a1a1a]/95 text-white/80'
        } ${isDragging ? 'shadow-lg opacity-50 rotate-2' : 'hover:shadow-[0_18px_40px_rgba(0,0,0,0.55)]'}`}
      >
        {/* Drag Handle Icon */}
        <div 
          style={{ touchAction: 'none' }}
          className="pointer-events-none absolute top-3 left-3 rounded-lg p-1.5"
          title="Sürükle"
        >
          <GripVertical className="w-5 h-5 text-white/40" />
        </div>
        
        {creatorName && (
          <div
            className={`absolute top-3 right-3 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
              isCompletedList
                ? 'bg-emerald-500/30 text-emerald-50'
                : isCancelledList
                ? 'bg-rose-500/30 text-rose-50'
                : 'bg-white/10 text-white/60'
            }`}
          >
            <User className="h-3 w-3" />
            {creatorName}
          </div>
        )}

        {/* Content layer */}
        <div 
          className="relative pl-8"
          onDoubleClick={(e) => {
            e.stopPropagation();
            setShowModal(true);
          }}
        >
          {isInlineEditing ? (
            <div className="space-y-3">
              <input
                value={inlineTitle}
                onChange={(e) => setInlineTitle(e.target.value)}
                placeholder="Kart başlığı..."
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-white/30"
                autoFocus
              />
              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleInlineSave();
                  }}
                  className="rounded-lg bg-white/15 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/25"
                >
                  Kaydet
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleInlineCancel();
                  }}
                  className="rounded-lg px-3 py-1.5 text-xs font-medium text-white/50 transition hover:bg-white/10"
                >
                  İptal
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Labels */}
              {card.labels && Array.isArray(card.labels) && card.labels.length > 0 && (
                <div className="mb-2 flex gap-1">
                  {card.labels.map((label) => (
                    <span
                      key={label.id}
                      className="rounded-full px-2 py-0.5 text-xs font-medium"
                      style={{ backgroundColor: label.color + '33', color: label.color }}
                    >
                      {label.text}
                    </span>
                  ))}
                </div>
              )}

              {/* Title with Actions */}
              <div className="mb-2 flex items-start justify-between gap-2">
                <div className="flex-1">
                  <h4
                    className={`font-medium ${
                      isCompletedList || isCancelledList ? 'text-white' : 'text-white'
                    }`}
                  >
                    {card.title}
                  </h4>
                </div>
                {!isDragging && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsInlineEditing(true);
                      }}
                      className="rounded-lg p-1.5 transition hover:bg-white/15"
                      title="Düzenle"
                    >
                      <Edit2 className="h-4 w-4 text-white/60" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete();
                      }}
                      className="rounded-lg p-1.5 transition hover:bg-red-500/20"
                      title="Sil"
                    >
                      <Trash2 className="h-4 w-4 text-red-400" />
                    </button>
                  </div>
                )}
              </div>

              {/* Description Preview */}
              {card.description && (
                <p
                  className={`mb-2 line-clamp-2 text-sm ${
                    isCompletedList ? 'text-emerald-100/80' : 'text-white/60'
                  } ${
                    isCancelledList ? 'text-rose-100/80' : ''
                  }`}
                >
                  {card.description}
                </p>
              )}

              {/* Metadata */}
              <div
                className={`flex items-center gap-3 text-xs ${
                  isCompletedList
                    ? 'text-emerald-100/70'
                    : isCancelledList
                    ? 'text-rose-100/80'
                    : 'text-white/50'
                }`}
              >
                {dueDate && (
                  <div
                    className={`flex items-center gap-1 ${
                      isOverdue ? 'text-red-300 font-semibold' : ''
                    }`}
                  >
                    <Calendar className="h-3 w-3" />
                    <span>{format(dueDate, 'dd MMM')}</span>
                  </div>
                )}
                
                {totalChecklists > 0 && (
                  <div className="flex items-center gap-1">
                    <CheckSquare className="h-3 w-3" />
                    <span>{completedChecklists}/{totalChecklists}</span>
                  </div>
                )}
                
                {card.assignedUsers && card.assignedUsers.length > 0 && (
                  <div className="flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    <span>{card.assignedUsers.length}</span>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    
      {showModal && (
        <CardModal 
          card={card} 
          onClose={() => setShowModal(false)}
          onUpdate={onUpdate}
          onDelete={onDelete}
          onMove={onMove}
        />
      )}
    </>
  );
}
