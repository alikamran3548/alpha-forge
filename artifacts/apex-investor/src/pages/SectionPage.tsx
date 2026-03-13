import { useState } from 'react';
import { useParams } from 'wouter';
import { useGetEntries, useToggleStar, useToggleArchive, useDeleteEntry } from '@workspace/api-client-react';
import { ALL_SECTIONS } from '@/lib/constants';
import { EntryCard } from '@/components/cards/EntryCard';
import { QuickAddDialog } from '@/components/dialogs/QuickAddDialog';
import { useQueryClient } from '@tanstack/react-query';
import { FileQuestion, Filter, Plus } from 'lucide-react';

export default function SectionPage() {
  const { slug } = useParams<{ slug: string }>();
  const sectionInfo = ALL_SECTIONS.find(s => s.slug === slug);
  const queryClient = useQueryClient();
  const [addOpen, setAddOpen] = useState(false);

  const { data: entries, isLoading, error } = useGetEntries({ sectionSlug: slug || '' }, {
    query: { enabled: !!slug }
  });

  const toggleStarMutation = useToggleStar();
  const toggleArchiveMutation = useToggleArchive();
  const deleteEntryMutation = useDeleteEntry();

  if (!sectionInfo) {
    return <div className="p-8 text-center text-muted-foreground">Section not found.</div>;
  }

  const handleToggleStar = async (id: number) => {
    await toggleStarMutation.mutateAsync({ id });
    queryClient.invalidateQueries({ queryKey: ['/api/entries'] });
  };

  const handleToggleArchive = async (id: number) => {
    await toggleArchiveMutation.mutateAsync({ id });
    queryClient.invalidateQueries({ queryKey: ['/api/entries'] });
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this entry?')) {
      await deleteEntryMutation.mutateAsync({ id });
      queryClient.invalidateQueries({ queryKey: ['/api/entries'] });
    }
  };

  const handleAdded = () => {
    queryClient.invalidateQueries({ queryKey: ['/api/entries'] });
    queryClient.invalidateQueries({ queryKey: ['/api/dashboard'] });
    setAddOpen(false);
  };

  return (
    <div className="space-y-8 pb-24">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border/50 pb-6">
        <div className="min-w-0">
          <p className="text-xs sm:text-sm font-bold text-primary uppercase tracking-wider mb-1 sm:mb-2">{sectionInfo.category}</p>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-display font-bold text-foreground truncate">{sectionInfo.name}</h1>
          {sectionInfo.description && (
            <p className="mt-1 sm:mt-2 text-sm sm:text-base text-muted-foreground line-clamp-2">{sectionInfo.description}</p>
          )}
        </div>
        <div className="flex gap-2 sm:gap-3 flex-shrink-0">
          <button className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl border border-border bg-card hover:bg-muted transition-colors text-sm font-medium">
            <Filter className="w-4 h-4" /> <span className="hidden sm:inline">Filter</span>
          </button>
          <button
            onClick={() => setAddOpen(true)}
            className="flex items-center gap-2 px-4 sm:px-5 py-2 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-colors text-sm font-bold shadow-md shadow-primary/20"
          >
            <Plus className="w-4 h-4" /> Add Entry
          </button>
        </div>
      </header>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : error ? (
        <div className="text-destructive p-8 bg-destructive/10 rounded-2xl">Failed to load entries.</div>
      ) : entries?.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 px-4 border border-dashed border-border rounded-3xl bg-card/30">
          <FileQuestion className="w-16 h-16 text-muted-foreground/30 mb-4" />
          <h3 className="text-xl font-bold text-foreground mb-2">No entries yet</h3>
          <p className="text-muted-foreground text-center max-w-sm mb-6">
            You haven't added anything to {sectionInfo.name} yet.
          </p>
          <button
            onClick={() => setAddOpen(true)}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-bold shadow-md shadow-primary/20"
          >
            <Plus className="w-5 h-5" /> Add Your First Entry
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {entries?.map(entry => (
            <EntryCard
              key={entry.id}
              entry={entry}
              onToggleStar={handleToggleStar}
              onToggleArchive={handleToggleArchive}
              onEdit={() => setAddOpen(true)}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <QuickAddDialog
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        defaultSectionSlug={slug}
      />
    </div>
  );
}
