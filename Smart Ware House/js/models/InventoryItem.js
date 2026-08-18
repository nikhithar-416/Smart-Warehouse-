/**
 * InventoryItem Data Model
 */
export class InventoryItem {
  constructor(data) {
    this.sku = data.sku;
    this.name = data.name;
    this.category = data.category;
    this.zone = data.zone; // 'Zone A', 'Zone B', 'Zone C', 'Zone D'
    this.bin = data.bin;   // e.g. 'A-12-04'
    this.availableQuantity = Math.max(0, Number(data.availableQuantity || 0));
    this.reservedQuantity = Math.max(0, Number(data.reservedQuantity || 0));
    this.damagedQuantity = Math.max(0, Number(data.damagedQuantity || 0));
    this.reorderThreshold = Number(data.reorderThreshold || 10);
    this.recommendedReorderQuantity = Number(data.recommendedReorderQuantity || 50);
    this.unitPrice = Number(data.unitPrice || 25.00);
    this.leadTimeDays = Number(data.leadTimeDays || 3);
    this.history = data.history || [
      {
        timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
        action: 'Initial Stocking',
        change: `+${this.availableQuantity + this.reservedQuantity + this.damagedQuantity}`,
        reason: 'Warehouse system baseline initialization'
      }
    ];
  }

  get totalPhysicalQuantity() {
    return this.availableQuantity + this.reservedQuantity + this.damagedQuantity;
  }

  get status() {
    if (this.availableQuantity === 0 && this.reservedQuantity === 0) {
      return 'Out of Stock';
    }
    if (this.availableQuantity <= this.reorderThreshold) {
      return 'Low Stock';
    }
    if (this.damagedQuantity > 0 && this.availableQuantity === 0) {
      return 'Damaged';
    }
    return 'Healthy';
  }

  get isReplenishmentRecommended() {
    return this.availableQuantity <= this.reorderThreshold;
  }

  get replenishmentReason() {
    if (this.availableQuantity === 0) {
      return `Critical Stockout: 0 usable units available in ${this.zone} (Bin ${this.bin}). Reorder threshold is ${this.reorderThreshold}.`;
    }
    if (this.availableQuantity <= this.reorderThreshold) {
      return `Current usable stock (${this.availableQuantity} units) is at or below the safety reorder threshold of ${this.reorderThreshold} units.`;
    }
    return 'Stock levels are currently within nominal operational parameters.';
  }
}
