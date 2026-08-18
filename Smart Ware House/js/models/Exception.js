/**
 * Exception Data Model
 * Follows the core principle: Exception -> Decision -> Resolution
 */
export class Exception {
  constructor(data) {
    this.id = data.id || `EXC-${Math.floor(1000 + Math.random() * 9000)}`;
    this.orderId = data.orderId || null;
    this.sku = data.sku || null;
    this.type = data.type; 
    // Types: 'Insufficient Inventory' | 'Missing Item' | 'Damaged Item' | 'Stock Mismatch' | 'Picking Delay' | 'Packing Delay' | 'Quality Check Failure' | 'Dispatch Delay' | 'Quantity Mismatch'
    this.severity = data.severity || 'Medium'; // 'Critical' | 'High' | 'Medium' | 'Low'
    this.description = data.description || '';
    this.detectedTime = data.detectedTime || new Date().toISOString();
    this.status = data.status || 'Open'; // 'Open' | 'Investigating' | 'Action Required' | 'Resolved'
    this.recommendedAction = data.recommendedAction || 'Investigate root cause and update stock.';
    this.decisionExplanation = data.decisionExplanation || '';
    this.resolutionOptions = data.resolutionOptions || [];
    this.resolution = data.resolution || null;
    this.resolvedBy = data.resolvedBy || null;
    this.resolvedTime = data.resolvedTime || null;
  }
}
