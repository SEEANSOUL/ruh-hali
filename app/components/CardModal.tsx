'use client';

import { useState } from 'react';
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
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(card.title);
  const [description, setDescription] = useState(card.description || '');

  const dueDate = card.dueDate ? new Date(card.dueDate) : null;
  const isOverdue = dueDate && dueDate < new Date();
  
  const checklists = Array.isArray(card.checklists) ? card.checklists : [];
  const completedChecklists = checklists.filter((item) => item.completed).length || 0;
  const totalChecklists = checklists.length || 0;

  const handleSave = () => {
    if (onUpdate && (title !== card.title || description !== card.description)) {
      onUpdate(card.$id, { title, description });
    }
    setIsEditing(false);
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
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              {isEditing ? (
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="text-2xl font-bold text-gray-800 w-full border-none outline-none focus:ring-2 focus:ring-[#3c3c3c] rounded px-2 -ml-2"
                  autoFocus
                />
              ) : (
                <h2 className="text-2xl font-bold text-gray-800">{card.title}</h2>
              )}
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => isEditing ? handleSave() : setIsEditing(true)}
                className="p-2 hover:bg-gray-100 rounded-lg transition"
                title={isEditing ? 'Kaydet' : 'Düzenle'}
              >
                <Edit2 className="w-5 h-5 text-gray-600" />
              </button>
              
              <button
                onClick={handleDelete}
                className="p-2 hover:bg-red-50 rounded-lg transition"
                title="Sil"
              >
                <Trash2 className="w-5 h-5 text-red-600" />
              </button>
              
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>

          {/* Labels */}
          {card.labels && Array.isArray(card.labels) && card.labels.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {card.labels.map((label) => (
                <span
                  key={label.id}
                  className="px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2"
                  style={{ backgroundColor: label.color + '20', color: label.color }}
                >
                  <Tag className="w-4 h-4" />
                  {label.text}
                </span>
              ))}
            </div>
          )}

          {/* Description */}
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-sm font-semibold text-gray-700">Açıklama</h3>
            </div>
            {isEditing ? (
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Açıklama ekleyin..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#3c3c3c] min-h-[100px]"
              />
            ) : (
              <p className="text-gray-600 whitespace-pre-wrap">
                {description || <span className="text-gray-400 italic">Açıklama yok</span>}
              </p>
            )}
          </div>

          {/* Metadata */}
          <div className="flex flex-wrap gap-4 text-sm">
            {dueDate && (
              <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${isOverdue ? 'bg-red-50 text-red-600 font-semibold' : 'bg-gray-50 text-gray-700'}`}>
                <Calendar className="w-4 h-4" />
                <span>{format(dueDate, 'dd MMM yyyy')}</span>
              </div>
            )}
            
            {totalChecklists > 0 && (
              <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 text-gray-700 rounded-lg">
                <CheckSquare className="w-4 h-4" />
                <span>{completedChecklists}/{totalChecklists} tamamlandı</span>
              </div>
            )}
            
            {card.assignedUsers && card.assignedUsers.length > 0 && (
              <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 text-gray-700 rounded-lg">
                <Users className="w-4 h-4" />
                <span>{card.assignedUsers.length} kişi</span>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

