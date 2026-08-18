/**
 * Order Data Model
 */
export class Order {
  constructor(data) {
    this.id = data.id; // e.g. 'ORD-104'
    this.customer = data.customer; // e.g. 'Nexus Dynamics'
    this.customerTier = data.customerTier || 'Standard'; // 'VIP Enterprise', 'Premium', 'Standard'
    this.orderDate = data.orderDate || new Date().toISOString();
    this.dueDate = data.dueDate || new Date(Date.now() + 3600000 * 8).toISOString();
    this.orderValue = Number(data.orderValue || 0);
    this.paymentStatus = data.paymentStatus || 'Paid'; // 'Paid', 'Pending', 'Credit Line'
    
    // Items list: array of { sku, productName, requestedQty, allocatedQty, pickedQty, packedQty, unitPrice }
    this.items = data.items.map(item => ({
      sku: item.sku,
      productName: item.productName || item.sku,
      requestedQty: Number(item.requestedQty || item.quantity || 1),
      allocatedQty: Number(item.allocatedQty || 0),
      pickedQty: Number(item.pickedQty || 0),
      packedQty: Number(item.packedQty || 0),
      unitPrice: Number(item.unitPrice || 50),
      zone: item.zone || 'Zone A',
      bin: item.bin || 'A-01-01'
    }));

    // Overall Status
    // 'Created' | 'Priority Calculated' | 'Stock Allocated' | 'Picking' | 'Packing' | 'Quality Check' | 'Ready for Dispatch' | 'Dispatched' | 'Cancelled' | 'Backordered' | 'Waiting for Stock'
    this.status = data.status || 'Created';

    // Granular Sub-stages
    this.inventoryStatus = data.inventoryStatus || 'Unallocated'; // 'Unallocated', 'Fully Allocated', 'Partially Allocated', 'Shortage / Backordered', 'Waiting for Stock'
    this.pickingStatus = data.pickingStatus || 'Pending'; // 'Pending', 'In Progress', 'Picked', 'Exception'
    this.packingStatus = data.packingStatus || 'Pending'; // 'Pending', 'In Progress', 'Packed', 'Issue'
    this.qualityStatus = data.qualityStatus || 'Pending'; // 'Pending', 'Passed', 'Damaged', 'Missing', 'Quantity Mismatch', 'Failed'
    this.dispatchStatus = data.dispatchStatus || 'Pending'; // 'Pending', 'Ready', 'Scheduled', 'Dispatched', 'Delayed', 'Blocked'

    // Smart Prioritization Data
    this.priority = data.priority || 'Medium'; // 'Critical', 'High', 'Medium', 'Low'
    this.priorityScore = Number(data.priorityScore || 50);
    this.priorityReasons = data.priorityReasons || ['Standard order intake'];

    // Packaging & Shipping Details
    this.packageInfo = data.packageInfo || {
      boxType: 'Standard Carton (Medium)',
      weightKg: 4.2,
      trackingNumber: null,
      carrier: 'FedEx Express',
      notes: ''
    };

    // Timeline Events Log
    this.timeline = data.timeline || [
      {
        stage: 'Order Created',
        timestamp: this.orderDate,
        actor: 'Customer ERP Integration',
        status: 'Completed',
        details: `Order received with ${this.items.length} line items totaling $${this.orderValue.toLocaleString()}`
      }
    ];

    // Backordered quantities if any
    this.backorders = data.backorders || [];
    this.activeExceptions = data.activeExceptions || [];
  }

  get totalItemsCount() {
    return this.items.reduce((sum, item) => sum + item.requestedQty, 0);
  }

  get isOverdue() {
    return new Date(this.dueDate).getTime() < Date.now() && this.status !== 'Dispatched';
  }

  get hoursUntilDue() {
    const diffMs = new Date(this.dueDate).getTime() - Date.now();
    return Math.round(diffMs / 3600000);
  }

  get isFullyPicked() {
    return this.items.every(item => item.pickedQty >= item.allocatedQty && item.allocatedQty > 0);
  }

  get isFullyPacked() {
    return this.packingStatus === 'Packed';
  }

  get isQualityPassed() {
    return this.qualityStatus === 'Passed';
  }

  get canDispatch() {
    return this.isFullyPicked && this.isFullyPacked && this.isQualityPassed && this.activeExceptions.length === 0;
  }
}
