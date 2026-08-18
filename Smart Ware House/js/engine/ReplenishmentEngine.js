/**
 * Smart Stock Replenishment Engine
 * Calculates reorder points, projects run-out timeline, and generates automated purchase recommendations.
 */
export class ReplenishmentEngine {
  /**
   * Generates a sorted list of replenishment recommendations.
   * @param {Array} inventory - Current inventory items
   * @returns {Array} List of items needing replenishment
   */
  static generateReplenishmentList(inventory) {
    const list = [];

    inventory.forEach(item => {
      if (item.availableQuantity <= item.reorderThreshold) {
        const isStockout = item.availableQuantity === 0;
        const priority = isStockout ? 'Critical' : (item.availableQuantity <= item.reorderThreshold / 2 ? 'High' : 'Medium');

        let reason = '';
        if (isStockout) {
          reason = `Critical Stockout: Available inventory is 0 units. Reorder point threshold is ${item.reorderThreshold} units.`;
        } else {
          reason = `Low Stock Warning: Available inventory (${item.availableQuantity} units) has fallen below the safety threshold of ${item.reorderThreshold} units.`;
        }

        list.push({
          sku: item.sku,
          name: item.name,
          category: item.category,
          zone: item.zone,
          bin: item.bin,
          currentStock: item.availableQuantity,
          reservedStock: item.reservedQuantity,
          damagedStock: item.damagedQuantity,
          reorderThreshold: item.reorderThreshold,
          recommendedQuantity: item.recommendedReorderQuantity,
          unitPrice: item.unitPrice,
          totalCost: item.recommendedReorderQuantity * item.unitPrice,
          leadTimeDays: item.leadTimeDays,
          priority,
          reason
        });
      }
    });

    // Sort by priority (Critical > High > Medium)
    const priorityWeight = { 'Critical': 3, 'High': 2, 'Medium': 1, 'Low': 0 };
    return list.sort((a, b) => priorityWeight[b.priority] - priorityWeight[a.priority]);
  }
}
