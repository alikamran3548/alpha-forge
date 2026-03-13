import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, Plus } from 'lucide-react';
import { ALL_SECTIONS } from '@/lib/constants';
import { RichTextEditor } from '../editor/RichTextEditor';
import { useCreateEntry, useCreatePortfolioItem, useCreateWatchlistItem } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';

interface QuickAddDialogProps {
  isOpen: boolean;
  onClose: () => void;
  defaultSectionSlug?: string;
}

export function QuickAddDialog({ isOpen, onClose, defaultSectionSlug = 'investing-notes' }: QuickAddDialogProps) {
  const [sectionSlug, setSectionSlug] = useState(defaultSectionSlug);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSectionSlug(defaultSectionSlug || 'investing-notes');
      setTitle('');
      setContent('');
      setTagsInput('');
    }
  }, [isOpen, defaultSectionSlug]);

  const queryClient = useQueryClient();
  const createEntryMutation = useCreateEntry();

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      if (sectionSlug === 'paper-portfolio' || sectionSlug === 'watchlist') {
        // Not implementing complex forms for these via quick add to keep it simple, 
        // normally we'd switch form fields based on sectionSlug
        return;
      }

      await createEntryMutation.mutateAsync({
        data: {
          sectionSlug,
          title,
          content,
          tags: tagsInput.split(',').map(t => t.trim()).filter(Boolean),
          starred: false
        }
      });
      
      queryClient.invalidateQueries({ queryKey: ['/api/entries'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard'] });
      
      // Reset & close
      setTitle('');
      setContent('');
      setTagsInput('');
      onClose();
    } catch (error) {
      console.error('Failed to create', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }} 
        className="absolute inset-0 bg-background/80 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-2xl glass-panel rounded-2xl flex flex-col max-h-[90vh]"
      >
        <div className="flex items-center justify-between p-6 border-b border-border/50">
          <h2 className="text-2xl font-bold text-foreground">Quick Capture</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10 text-muted-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1 flex flex-col gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">Section</label>
            <select 
              value={sectionSlug}
              onChange={(e) => setSectionSlug(e.target.value)}
              className="w-full bg-background border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary appearance-none"
            >
              {ALL_SECTIONS.map(s => (
                <option key={s.slug} value={s.slug}>{s.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">Title</label>
            <input 
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="E.g., Key takeaway from Q3 Earnings..."
              className="w-full bg-background border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">Notes</label>
            <RichTextEditor 
              content={content} 
              onChange={setContent}
              className="min-h-[200px]"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">Tags (comma separated)</label>
            <input 
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="tech, saas, high-conviction"
              className="w-full bg-background border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-border/50">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 rounded-xl font-medium text-foreground hover:bg-muted transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !title.trim()}
              className="px-8 py-3 rounded-xl font-bold bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/20 hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center gap-2"
            >
              {isSubmitting ? 'Saving...' : (
                <>
                  <Save className="w-5 h-5" /> Save Entry
                </>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
