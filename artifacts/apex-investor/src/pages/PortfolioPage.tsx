import { useState } from 'react';
import { useGetPortfolio, useGetPortfolioSummary, useDeletePortfolioItem } from '@workspace/api-client-react';
import { formatCurrency, formatPercent, cn } from '@/lib/utils';
import { useQueryClient } from '@tanstack/react-query';
import { TrendingUp, TrendingDown, Target, Activity, Trash2, Edit } from 'lucide-react';
import { format } from 'date-fns';

export default function PortfolioPage() {
  const [filter, setFilter] = useState<'holding' | 'sold' | 'watching'>('holding');
  const { data: portfolio, isLoading } = useGetPortfolio({ status: filter });
  const { data: summary } = useGetPortfolioSummary();
  const queryClient = useQueryClient();
  const deleteMutation = useDeletePortfolioItem();

  const handleDelete = async (id: number) => {
    if(confirm('Delete this portfolio item?')) {
      await deleteMutation.mutateAsync({ id });
      queryClient.invalidateQueries({ queryKey: ['/api/portfolio'] });
      queryClient.invalidateQueries({ queryKey: ['/api/portfolio/summary'] });
    }
  };

  return (
    <div className="space-y-8 pb-24">
      <header>
        <p className="text-sm font-bold text-primary uppercase tracking-wider mb-2">Execution</p>
        <h1 className="text-4xl font-display font-bold text-foreground">Paper Portfolio</h1>
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="glass-panel p-6 rounded-2xl">
          <p className="text-sm text-muted-foreground mb-1">Total Value</p>
          <h3 className="text-2xl font-bold">{formatCurrency(summary?.totalValue)}</h3>
        </div>
        <div className="glass-panel p-6 rounded-2xl">
          <p className="text-sm text-muted-foreground mb-1">Total Cost</p>
          <h3 className="text-2xl font-bold">{formatCurrency(summary?.totalCost)}</h3>
        </div>
        <div className="glass-panel p-6 rounded-2xl">
          <p className="text-sm text-muted-foreground mb-1">Unrealised P&L</p>
          <h3 className={cn("text-2xl font-bold flex items-center gap-2", 
            (summary?.totalUnrealisedPnl || 0) >= 0 ? "text-success" : "text-destructive"
          )}>
            {(summary?.totalUnrealisedPnl || 0) >= 0 ? <TrendingUp className="w-5 h-5"/> : <TrendingDown className="w-5 h-5"/>}
            {formatCurrency(summary?.totalUnrealisedPnl)}
          </h3>
        </div>
        <div className="glass-panel p-6 rounded-2xl">
          <p className="text-sm text-muted-foreground mb-1">Return %</p>
          <h3 className={cn("text-2xl font-bold", 
            (summary?.totalUnrealisedPnlPercent || 0) >= 0 ? "text-success" : "text-destructive"
          )}>
            {formatPercent(summary?.totalUnrealisedPnlPercent)}
          </h3>
        </div>
      </div>

      <div className="flex gap-2 p-1 bg-card rounded-xl w-max">
        {['holding', 'sold', 'watching'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f as any)}
            className={cn(
              "px-6 py-2 rounded-lg text-sm font-bold capitalize transition-all",
              filter === f ? "bg-primary text-primary-foreground shadow-md" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase bg-black/20 text-muted-foreground">
                <tr>
                  <th className="px-6 py-4 font-bold">Asset</th>
                  <th className="px-6 py-4 font-bold text-right">Shares</th>
                  <th className="px-6 py-4 font-bold text-right">Avg Cost</th>
                  <th className="px-6 py-4 font-bold text-right">Current</th>
                  <th className="px-6 py-4 font-bold text-right">P&L</th>
                  <th className="px-6 py-4 font-bold text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {portfolio?.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">
                      No items found in {filter}.
                    </td>
                  </tr>
                )}
                {portfolio?.map((item) => {
                  const isPositive = (item.unrealisedPnl || 0) >= 0;
                  return (
                    <tr key={item.id} className="hover:bg-white/5 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="font-bold text-foreground text-base">{item.ticker}</div>
                        <div className="text-xs text-muted-foreground">{item.companyName}</div>
                      </td>
                      <td className="px-6 py-4 text-right font-mono">{item.shares}</td>
                      <td className="px-6 py-4 text-right font-mono">{formatCurrency(item.entryPrice)}</td>
                      <td className="px-6 py-4 text-right font-mono">{formatCurrency(item.currentPrice)}</td>
                      <td className="px-6 py-4 text-right">
                        {item.status === 'holding' ? (
                          <div className={cn("font-bold", isPositive ? "text-success" : "text-destructive")}>
                            {formatCurrency(item.unrealisedPnl)}
                            <div className="text-xs opacity-80">{formatPercent(item.unrealisedPnlPercent)}</div>
                          </div>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button className="p-2 hover:bg-muted rounded-full text-muted-foreground hover:text-primary"><Edit className="w-4 h-4" /></button>
                          <button onClick={() => handleDelete(item.id)} className="p-2 hover:bg-destructive/20 rounded-full text-muted-foreground hover:text-destructive"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
