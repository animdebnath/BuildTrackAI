

import api from "./api";

import type {
    InventoryItem,
    CreateInventoryItem,
    StockTransaction,
    StockRequest,
} from "../types/inventory";


const BASE_URL = "/api/Inventory";

export const inventoryService = {
    // Get all inventory
    getAll: async (): Promise<InventoryItem[]> => {
        const response = await api.get(BASE_URL);
        return response.data;
    },

    // Get inventory by ID
    getById: async (id: string): Promise<InventoryItem> => {
        const response = await api.get(`${BASE_URL}/${id}`);
        return response.data;
    },

    // Get inventory by warehouse
    getByWarehouse: async (
        warehouseId: string
    ): Promise<InventoryItem[]> => {
        const response = await api.get(
            `${BASE_URL}/warehouse/${warehouseId}`
        );
        return response.data;
    },

    // Create inventory
    create: async (
        data: CreateInventoryItem
    ): Promise<InventoryItem> => {
        const response = await api.post(BASE_URL, data);
        return response.data;
    },

    // Update inventory
    update: async (
        id: string,
        data: CreateInventoryItem
    ): Promise<void> => {
        await api.put(`${BASE_URL}/${id}`, data);
    },

    // Delete inventory
    delete: async (id: string): Promise<void> => {
        await api.delete(`${BASE_URL}/${id}`);
    },

    // Stock In
    stockIn: async (data: StockRequest): Promise<void> => {
        await api.post(`${BASE_URL}/stock-in`, data);
    },

    // Stock Out
    stockOut: async (data: StockRequest): Promise<void> => {
        await api.post(`${BASE_URL}/stock-out`, data);
    },

    // Transaction History
    getTransactions: async (
        id: string
    ): Promise<StockTransaction[]> => {
        const response = await api.get(
            `${BASE_URL}/${id}/transactions`
        );
        return response.data;
    },
};
