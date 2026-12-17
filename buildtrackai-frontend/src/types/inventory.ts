
export interface InventoryItem {
    id: string;
    materialId: string;
    materialName?: string;
    warehouseId: string | null;
    warehouseName?: string;
    sku: string;
    unit: string;
    quantity: number;
    minimumStockLevel: number;
    unitPrice: number;
    createdAt?: string;
    updatedAt?: string;
}

export interface CreateInventoryItem {
    materialId: string;
    warehouseId: string | null;
    sku: string;
    unit: string;
    quantity: number;
    minimumStockLevel: number;
    unitPrice: number;
}

export interface StockTransaction {
    id: string;
    inventoryItemId: string;
    projectId?: string | null;
    performedById?: string | null;
    transactionType: string;
    quantity: number;
    previousQuantity: number;
    newQuantity: number;
    notes?: string | null;
    transactionDate: string;
}

export interface StockRequest {
    inventoryItemId: string;
    quantity: number;
    notes?: string;
}
