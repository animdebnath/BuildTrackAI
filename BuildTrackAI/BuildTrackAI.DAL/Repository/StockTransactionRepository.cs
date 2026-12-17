
using BuildTrackAI.DAL.EF;
using BuildTrackAI.DAL.Entities;
using Microsoft.EntityFrameworkCore;

namespace BuildTrackAI.DAL.Repositories
{
    public class StockTransactionRepository
        : IStockTransactionRepository
    {
        private readonly ApplicationDbContext _context;

        public StockTransactionRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task AddAsync(StockTransaction transaction)
        {
            await _context.StockTransactions.AddAsync(transaction);
        }

        public async Task<List<StockTransaction>>
            GetByInventoryItemIdAsync(Guid inventoryItemId)
        {
            return await _context.StockTransactions
                .Include(t => t.InventoryItem)
                .Include(t => t.PerformedBy)
                .Where(t => t.InventoryItemId == inventoryItemId)
                .OrderByDescending(t => t.TransactionDate)
                .ToListAsync();
        }

        public async Task<List<StockTransaction>>
            GetByProjectIdAsync(Guid projectId)
        {
            return await _context.StockTransactions
                .Include(t => t.InventoryItem)
                .Include(t => t.PerformedBy)
                .Where(t => t.ProjectId == projectId)
                .OrderByDescending(t => t.TransactionDate)
                .ToListAsync();
        }

        public async Task SaveChangesAsync()
        {
            await _context.SaveChangesAsync();
        }
    }
}
