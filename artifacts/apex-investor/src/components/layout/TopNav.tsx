import { useState } from 'react';
import { useLocation } from 'wouter';
import { Search, Bell, User, Plus } from 'lucide-react';
import { QuickAddDialog } from '../dialogs/QuickAddDialog';

export function TopNav() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <>
      <header className="h-20 bg-background/80 backdrop-blur-md border-b border-border/50 sticky top-0 z-30 flex items-center justify-between px-8">
        <form onSubmit={handleSearch} className="max-w-md w-full relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input 
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search notes, tickers, ideas..."
            className="w-full bg-card border border-border rounded-full pl-12 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
          />
        </form>

        <div className="flex items-center gap-4">
          <button className="p-2.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-full transition-colors relative">
            <Bell className="w-5 h-5" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full border-2 border-background"></span>
          </button>
          
          <div className="w-px h-6 bg-border mx-2"></div>
          
          <button className="flex items-center gap-3 p-1 pr-3 rounded-full border border-border hover:border-primary/50 hover:bg-muted transition-all">
            <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center overflow-hidden">
              <User className="w-4 h-4 text-muted-foreground" />
            </div>
            <span className="text-sm font-medium">Investor</span>
          </button>
        </div>
      </header>

      {/* Global Quick Add FAB */}
      <button
        onClick={() => setIsQuickAddOpen(true)}
        className="fixed bottom-8 right-8 w-14 h-14 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/40 hover:-translate-y-1 transition-all z-40"
      >
        <Plus className="w-6 h-6" />
      </button>

      <QuickAddDialog 
        isOpen={isQuickAddOpen} 
        onClose={() => setIsQuickAddOpen(false)} 
      />
    </>
  );
}
