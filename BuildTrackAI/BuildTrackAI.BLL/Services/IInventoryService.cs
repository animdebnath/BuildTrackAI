using BuildTrackAI.DAL.Entities;

namespace BuildTrackAI.BLL.Services
{
    public interface IInventoryService
    {
        Task<List<InventoryItem>> GetAllAsync();
        Task<InventoryItem?> GetByIdAsync(Guid id);
        Task<List<InventoryItem>> GetByWarehouseIdAsync(Guid warehouseId);

        Task<InventoryItem> CreateAsync(InventoryItem item);
        Task<bool> UpdateAsync(Guid id, InventoryItem item);
        Task<bool> DeleteAsync(Guid id);
        Task StockInAsync(Guid inventoryItemId, decimal quantity, string? currentUserId, string? notes);
        Task<object?> GetProjectStockHistoryAsync(Guid projectId);
        Task<object?> GetStockHistoryAsync(Guid id);
    }
}