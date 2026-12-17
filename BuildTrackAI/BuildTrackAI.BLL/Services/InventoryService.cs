
using BuildTrackAI.DAL.Entities;
using BuildTrackAI.DAL.Repositories;

namespace BuildTrackAI.BLL.Services
{
    public class InventoryService : IInventoryService
    {
        private readonly IInventoryRepository _repository;
        private readonly IStockTransactionRepository _transactionRepository;

        public InventoryService(
            IInventoryRepository repository,
            IStockTransactionRepository transactionRepository)
        {
            _repository = repository;
            _transactionRepository = transactionRepository;
        }

        public async Task<List<InventoryItem>> GetAllAsync()
        {
            return await _repository.GetAllAsync();
        }

        public async Task<InventoryItem?> GetByIdAsync(Guid id)
        {
            return await _repository.GetByIdAsync(id);
        }

        public async Task<List<InventoryItem>> GetByWarehouseIdAsync(
            Guid warehouseId)
        {
            return await _repository.GetByWarehouseIdAsync(warehouseId);
        }

        public async Task<InventoryItem> CreateAsync(InventoryItem item)
        {
            if (item.MaterialId == Guid.Empty)
                throw new ArgumentException("Material is required.");

            if (item.WarehouseId == null ||
                item.WarehouseId == Guid.Empty)
                throw new ArgumentException("Warehouse is required.");

            if (string.IsNullOrWhiteSpace(item.SKU))
                throw new ArgumentException("SKU is required.");

            if (string.IsNullOrWhiteSpace(item.Unit))
                throw new ArgumentException("Unit is required.");

            if (item.Quantity < 0 ||
                item.MinimumStockLevel < 0 ||
                item.UnitPrice < 0)
                throw new ArgumentException("Invalid inventory values.");

            var existing = await _repository.GetByMaterialAndWarehouseAsync(
                item.MaterialId,
                item.WarehouseId.Value);

            if (existing != null)
                throw new InvalidOperationException(
                    "This material already exists in this warehouse.");

            item.Id = Guid.NewGuid();
            item.CreatedAt = DateTime.UtcNow;
            item.UpdatedAt = DateTime.UtcNow;

            await _repository.AddAsync(item);
            await _repository.SaveChangesAsync();

            return item;
        }

        public async Task<bool> UpdateAsync(Guid id, InventoryItem item)
        {
            var existing = await _repository.GetByIdAsync(id);

            if (existing == null)
                return false;

            if (item.Quantity < 0 ||
                item.MinimumStockLevel < 0 ||
                item.UnitPrice < 0)
                throw new ArgumentException("Invalid inventory values.");

            existing.MaterialId = item.MaterialId;
            existing.WarehouseId = item.WarehouseId;
            existing.SKU = item.SKU;
            existing.Unit = item.Unit;
            existing.Quantity = item.Quantity;
            existing.MinimumStockLevel = item.MinimumStockLevel;
            existing.UnitPrice = item.UnitPrice;
            existing.UpdatedAt = DateTime.UtcNow;

            _repository.Update(existing);
            await _repository.SaveChangesAsync();

            return true;
        }

        public async Task<bool> DeleteAsync(Guid id)
        {
            var existing = await _repository.GetByIdAsync(id);

            if (existing == null)
                return false;

            var history = await _transactionRepository
                .GetByInventoryItemIdAsync(id);

            if (history.Count > 0)
                throw new InvalidOperationException(
                    "Cannot delete inventory with transaction history.");

            _repository.Delete(existing);
            await _repository.SaveChangesAsync();

            return true;
        }

        // Stock In
        public async Task StockInAsync(
            Guid inventoryItemId,
            decimal quantity,
            string? performedById,
            string? notes)
        {
            await ProcessStockAsync(
                inventoryItemId,
                quantity,
                performedById,
                notes,
                true);
        }

        // Stock Out
        public async Task<StockTransaction> StockOutAsync(
            Guid inventoryItemId,
            decimal quantity,
            string? performedById,
            string? notes)
        {
            return await ProcessStockAsync(
                inventoryItemId,
                quantity,
                performedById,
                notes,
                false);
        }

        // Common Stock Processing
        private async Task<StockTransaction> ProcessStockAsync(
            Guid inventoryItemId,
            decimal quantity,
            string? performedById,
            string? notes,
            bool isStockIn)
        {
            if (quantity <= 0)
                throw new ArgumentException(
                    "Quantity must be greater than zero.");

            var item = await _repository.GetByIdAsync(inventoryItemId);

            if (item == null)
                throw new KeyNotFoundException(
                    "Inventory item not found.");

            var previousQuantity = item.Quantity;

            if (!isStockIn && quantity > previousQuantity)
                throw new InvalidOperationException(
                    "Insufficient stock available.");

            var newQuantity = isStockIn
                ? previousQuantity + quantity
                : previousQuantity - quantity;

            item.Quantity = newQuantity;
            item.UpdatedAt = DateTime.UtcNow;

            var transaction = new StockTransaction
            {
                Id = Guid.NewGuid(),
                InventoryItemId = item.Id,
                ProjectId = item.Material.ProjectId,
                PerformedById = performedById,
                TransactionType = isStockIn ? "StockIn" : "StockOut",
                Quantity = quantity,
                PreviousQuantity = previousQuantity,
                NewQuantity = newQuantity,
                Notes = notes,
                TransactionDate = DateTime.UtcNow
            };

            _repository.Update(item);
            await _transactionRepository.AddAsync(transaction);

            // Both repositories must share the same scoped DbContext.
            await _transactionRepository.SaveChangesAsync();

            return transaction;
        }

        // Get Inventory Stock History
        public async Task<object?> GetStockHistoryAsync(Guid id)
        {
            var item = await _repository.GetByIdAsync(id);

            if (item == null)
                throw new KeyNotFoundException(
                    "Inventory item not found.");

            return await _transactionRepository
                .GetByInventoryItemIdAsync(id);
        }

        // Get Project Stock History
        public async Task<object?> GetProjectStockHistoryAsync(
            Guid projectId)
        {
            return await _transactionRepository
                .GetByProjectIdAsync(projectId);
        }
    }
}
