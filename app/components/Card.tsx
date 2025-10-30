'use client';

import { useDraggable } from '@dnd-kit/core';
import { motion } from 'framer-motion';
import { Calendar, Tag, Users, CheckSquare } from 'lucide-react';
import { format } from 'date-fns';
import { Card } from '@/store/boardStore';

export default function CardComponent({ card, index }: { card: Card; index: number }) {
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

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`bg-white rounded-lg p-3 shadow-sm border border-gray-200 hover:shadow-md transition cursor-pointer ${
        isDragging ? 'shadow-lg opacity-50' : ''
      }`}
    >
      {/* Labels */}
      {card.labels && Array.isArray(card.labels) && card.labels.length > 0 && (
        <div className="flex gap-1 mb-2">
          {card.labels.map((label) => (
            <span
              key={label.id}
              className="px-2 py-0.5 rounded text-xs font-medium"
              style={{ backgroundColor: label.color + '20', color: label.color }}
            >
              {label.text}
            </span>
          ))}
        </div>
      )}

      {/* Title */}
      <h4 className="font-medium text-gray-800 mb-2">{card.title}</h4>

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
    </motion.div>
  );
}