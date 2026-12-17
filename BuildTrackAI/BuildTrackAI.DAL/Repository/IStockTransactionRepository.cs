
using BuildTrackAI.DAL.Entities;

namespace BuildTrackAI.DAL.Repositories
{
    public interface IStockTransactionRepository
    {
        Task AddAsync(StockTransaction transaction);

        Task<List<StockTransaction>> GetByInventoryItemIdAsync(
            Guid inventoryItemId);

        Task<List<StockTransaction>> GetByProjectIdAsync(
            Guid projectId);

        Task SaveChangesAsync();
    }
}
