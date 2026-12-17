using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildTrackAI.DAL.Migrations
{
    /// <inheritdoc />
    public partial class FixStockTransactionUserId : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_InventoryItems_Warehouses_WarehouseId1",
                table: "InventoryItems");

            migrationBuilder.DropForeignKey(
                name: "FK_StockTransactions_AspNetUsers_PerformedById1",
                table: "StockTransactions");

            migrationBuilder.DropForeignKey(
                name: "FK_StockTransactions_InventoryItems_InventoryItemId",
                table: "StockTransactions");

            migrationBuilder.DropIndex(
                name: "IX_StockTransactions_PerformedById1",
                table: "StockTransactions");

            migrationBuilder.DropIndex(
                name: "IX_InventoryItems_WarehouseId1",
                table: "InventoryItems");

            migrationBuilder.DropColumn(
                name: "PerformedById1",
                table: "StockTransactions");

            migrationBuilder.DropColumn(
                name: "WarehouseId1",
                table: "InventoryItems");

            migrationBuilder.AlterColumn<string>(
                name: "PerformedById",
                table: "StockTransactions",
                type: "nvarchar(450)",
                nullable: true,
                oldClrType: typeof(Guid),
                oldType: "uniqueidentifier",
                oldNullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_StockTransactions_PerformedById",
                table: "StockTransactions",
                column: "PerformedById");

            migrationBuilder.AddForeignKey(
                name: "FK_StockTransactions_AspNetUsers_PerformedById",
                table: "StockTransactions",
                column: "PerformedById",
                principalTable: "AspNetUsers",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_StockTransactions_InventoryItems_InventoryItemId",
                table: "StockTransactions",
                column: "InventoryItemId",
                principalTable: "InventoryItems",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_StockTransactions_AspNetUsers_PerformedById",
                table: "StockTransactions");

            migrationBuilder.DropForeignKey(
                name: "FK_StockTransactions_InventoryItems_InventoryItemId",
                table: "StockTransactions");

            migrationBuilder.DropIndex(
                name: "IX_StockTransactions_PerformedById",
                table: "StockTransactions");

            migrationBuilder.AlterColumn<Guid>(
                name: "PerformedById",
                table: "StockTransactions",
                type: "uniqueidentifier",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(450)",
                oldNullable: true);

            migrationBuilder.AddColumn<string>(
                name: "PerformedById1",
                table: "StockTransactions",
                type: "nvarchar(450)",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "WarehouseId1",
                table: "InventoryItems",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_StockTransactions_PerformedById1",
                table: "StockTransactions",
                column: "PerformedById1");

            migrationBuilder.CreateIndex(
                name: "IX_InventoryItems_WarehouseId1",
                table: "InventoryItems",
                column: "WarehouseId1");

            migrationBuilder.AddForeignKey(
                name: "FK_InventoryItems_Warehouses_WarehouseId1",
                table: "InventoryItems",
                column: "WarehouseId1",
                principalTable: "Warehouses",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_StockTransactions_AspNetUsers_PerformedById1",
                table: "StockTransactions",
                column: "PerformedById1",
                principalTable: "AspNetUsers",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_StockTransactions_InventoryItems_InventoryItemId",
                table: "StockTransactions",
                column: "InventoryItemId",
                principalTable: "InventoryItems",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
