import { useParams } from 'wouter';
import { useGetEntries, useToggleStar, useToggleArchive, useDeleteEntry } from '@workspace/api-client-react';
import { ALL_SECTIONS } from '@/lib/constants';
import { EntryCard } from '@/components/cards/EntryCard';
import { useQueryClient } from '@tanstack/react-query';
import { FileQuestion, Filter } from 'lucide-react';

export default function SectionPage() {
  const { slug } = useParams<{ slug: string }>();
  const sectionInfo = ALL_SECTIONS.find(s => s.slug === slug);
  const queryClient = useQueryClient();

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

  return (
    <div className="space-y-8 pb-24">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border/50 pb-6">
        <div>
          <p className="text-sm font-bold text-primary uppercase tracking-wider mb-2">Knowledge Base</p>
          <h1 className="text-4xl font-display font-bold text-foreground">{sectionInfo.name}</h1>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border bg-card hover:bg-muted transition-colors text-sm font-medium">
            <Filter className="w-4 h-4" /> Filter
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
          <p className="text-muted-foreground text-center max-w-sm">
            You haven't added anything to {sectionInfo.name} yet. Use the + button in the bottom right to capture your first insight.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {entries?.map(entry => (
            <EntryCard 
              key={entry.id} 
              entry={entry}
              onToggleStar={handleToggleStar}
              onToggleArchive={handleToggleArchive}
              onEdit={() => {}}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
