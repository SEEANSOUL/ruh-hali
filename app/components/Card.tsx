'use client';

import { useState } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { Calendar, Tag, Users, CheckSquare, Edit2, Trash2, GripVertical } from 'lucide-react';
import { format } from 'date-fns';
import { Card } from '@/store/boardStore';
import CardModal from './CardModal';

interface CardComponentProps {
  card: Card;
  index: number;
  onUpdate?: (cardId: string, updates: Partial<Card>) => void;
  onDelete?: (cardId: string) => void;
}

export default function CardComponent({ card, index, onUpdate, onDelete }: CardComponentProps) {
  const [showModal, setShowModal] = useState(false);
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: card.$id,
  });

  const dueDate = card.dueDate ? new Date(card.dueDate) : null;
  const isOverdue = dueDate && dueDate < new Date();
  
  const checklists = Array.isArray(card.checklists) ? card.checklists : [];
  const completedChecklists = checklists.filter((item) => item.completed).length || 0;
  const totalChecklists = checklists.length || 0;

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
  } : undefined;

  const handleDelete = () => {
    if (onDelete) {
      onDelete(card.$id);
    }
  };

  return (
    <>
      <div
        ref={setNodeRef}
        style={style}
        {...attributes}
        className={`bg-white rounded-2xl p-4 shadow-sm border border-gray-200 hover:shadow-md transition-all relative ${isDragging ? 'shadow-lg opacity-50 rotate-2' : ''}`}
      >
        {/* Drag Handle Icon */}
        <div 
          {...listeners}
          style={{ touchAction: 'none' }}
          className="absolute top-3 left-3 cursor-grab active:cursor-grabbing p-1.5 hover:bg-gray-100 rounded-lg transition z-10"
          title="Sürükle"
        >
          <GripVertical className="w-5 h-5 text-gray-400" />
        </div>
        
        {/* Content layer */}
        <div 
          className="pl-8 relative"
          onDoubleClick={(e) => {
            e.stopPropagation();
            setShowModal(true);
          }}
        >
          {/* Labels */}
          {card.labels && Array.isArray(card.labels) && card.labels.length > 0 && (
            <div className="flex gap-1 mb-2">
              {card.labels.map((label) => (
                <span
                  key={label.id}
                  className="px-2 py-0.5 rounded-full text-xs font-medium"
                  style={{ backgroundColor: label.color + '20', color: label.color }}
                >
                  {label.text}
                </span>
              ))}
            </div>
          )}

          {/* Title with Actions */}
          <div className="flex items-start justify-between gap-2 mb-2">
            <h4 className="font-medium text-gray-800 flex-1">{card.title}</h4>
            {!isDragging && (
              <div className="flex items-center gap-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowModal(true);
                  }}
                  className="p-1.5 hover:bg-gray-100 rounded-lg transition"
                  title="Düzenle"
                >
                  <Edit2 className="w-4 h-4 text-gray-600" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete();
                  }}
                  className="p-1.5 hover:bg-red-50 rounded-lg transition"
                  title="Sil"
                >
                  <Trash2 className="w-4 h-4 text-red-600" />
                </button>
              </div>
            )}
          </div>

          {/* Description Preview */}
          {card.description && (
            <p className="text-sm text-gray-600 mb-2 line-clamp-2">{card.description}</p>
          )}

          {/* Metadata */}
          <div className="flex items-center gap-3 text-xs text-gray-500">
            {dueDate && (
              <div className={`flex items-center gap-1 ${isOverdue ? 'text-red-600 font-semibold' : ''}`}>
                <Calendar className="w-3 h-3" />
                <span>{format(dueDate, 'dd MMM')}</span>
              </div>
            )}
            
            {totalChecklists > 0 && (
              <div className="flex items-center gap-1">
                <CheckSquare className="w-3 h-3" />
                <span>{completedChecklists}/{totalChecklists}</span>
              </div>
            )}
            
            {card.assignedUsers && card.assignedUsers.length > 0 && (
              <div className="flex items-center gap-1">
                <Users className="w-3 h-3" />
                <span>{card.assignedUsers.length}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    
      {showModal && (
        <CardModal 
          card={card} 
          onClose={() => setShowModal(false)}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      )}
    </>
  );
}
