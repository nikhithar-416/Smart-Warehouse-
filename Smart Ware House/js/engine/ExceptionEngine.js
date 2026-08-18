/**
 * Exception Management Engine
 * Implements the core principle: Exception -> Decision -> Resolution
 */
export class ExceptionEngine {
  /**
   * Creates a standardized exception object.
   */
  static createException(params) {
    const { orderId, sku, type, severity = 'Medium', description, recommendedAction, decisionExplanation, resolutionOptions = [] } = params;
    const id = `EXC-${Math.floor(1000 + Math.random() * 9000)}`;

    return {
      id,
      orderId,
      sku,
      type,
      severity,
      description,
      detectedTime: new Date().toISOString(),
      status: 'Open',
      recommendedAction: recommendedAction || this.getDefaultRecommendedAction(type),
      decisionExplanation: decisionExplanation || this.getDefaultDecisionExplanation(type),
      resolutionOptions: resolutionOptions.length > 0 ? resolutionOptions : this.getDefaultResolutions(type),
      resolution: null,
      resolvedBy: null,
      resolvedTime: null
    };
  }

  static getDefaultRecommendedAction(type) {
    switch (type) {
      case 'Insufficient Inventory':
        return 'Allocate available quantity, backorder shortage, and trigger supplier purchase order.';
      case 'Damaged Item':
        return 'Transfer damaged unit to quarantine bin, deduct from usable stock, and allocate replacement from alternate bin.';
      case 'Missing Item':
        return 'Trigger emergency cycle count for bin location and search adjacent bin locations.';
      case 'Quality Check Failure':
        return 'Hold order at QC station, quarantine defective items, and re-pick replacement units.';
      case 'Picking Delay':
        return 'Reassign picker resources from lower-load zones to balance workload.';
      case 'Dispatch Delay':
        return 'Escalate carrier service level to Express/Priority courier and fast-track to loading dock.';
      case 'Quantity Mismatch':
        return 'Verify physical count with secondary operator before releasing order.';
      default:
        return 'Perform root cause analysis and update system logs.';
    }
  }

  static getDefaultDecisionExplanation(type) {
    switch (type) {
      case 'Damaged Item':
        return 'Damaged physical goods cannot be dispatched to clients. Safety protocol requires immediate replacement and write-off.';
      case 'Quality Check Failure':
        return 'Quality gatekeeper prevents non-compliant packages from leaving warehouse facility.';
      case 'Insufficient Inventory':
        return 'Inventory shortage detected. System priority rules enforce allocating available stock to highest priority orders first.';
      default:
        return 'Operational standard operating procedure requires issue resolution prior to stage advancement.';
    }
  }

  static getDefaultResolutions(type) {
    switch (type) {
      case 'Damaged Item':
      case 'Quality Check Failure':
        return [
          { id: 'replace_alt_bin', label: 'Allocate Replacement from Alternate Bin', action: 'REPLACE_STOCK' },
          { id: 'backorder_missing', label: 'Split Order & Backorder Defective Item', action: 'BACKORDER_SPLIT' }
        ];
      case 'Insufficient Inventory':
        return [
          { id: 'generate_po', label: 'Trigger Expedited Supplier PO', action: 'GENERATE_PO' },
          { id: 'split_dispatch', label: 'Dispatch Available Units Now', action: 'SPLIT_DISPATCH' }
        ];
      case 'Picking Delay':
        return [
          { id: 'rebalance_zone', label: 'Rebalance Picker Resources', action: 'REBALANCE_ZONE' }
        ];
      default:
        return [
          { id: 'manual_resolve', label: 'Mark Resolved & Release Hold', action: 'MANUAL_RELEASE' }
        ];
    }
  }

  /**
   * Resolves an exception and updates affected Order & Inventory.
   */
  static resolveException(exceptionId, resolutionType, resolutionNotes, store) {
    const state = store.getState();
    const updatedExceptions = [...state.exceptions];
    const updatedOrders = [...state.orders];
    const updatedInventory = [...state.inventory];

    const excIndex = updatedExceptions.findIndex(e => e.id === exceptionId);
    if (excIndex === -1) return { success: false, error: 'Exception not found' };

    const exc = updatedExceptions[excIndex];
    exc.status = 'Resolved';
    exc.resolution = `${resolutionType}: ${resolutionNotes || 'Resolved through automated warehouse decision workflow.'}`;
    exc.resolvedBy = 'Operations Supervisor';
    exc.resolvedTime = new Date().toISOString();

    // If linked to an order, unblock or update order
    if (exc.orderId) {
      const order = updatedOrders.find(o => o.id === exc.orderId);
      if (order) {
        order.activeExceptions = (order.activeExceptions || []).filter(id => id !== exceptionId);
        
        if (exc.type === 'Damaged Item' || exc.type === 'Quality Check Failure') {
          // If replacement allocated, pass QC and advance to ready for dispatch
          order.qualityStatus = 'Passed';
          order.status = 'Ready for Dispatch';
          order.dispatchStatus = 'Ready';
          order.timeline.push({
            stage: 'Exception Resolved',
            timestamp: new Date().toISOString(),
            actor: 'Exception Engine',
            status: 'Completed',
            details: `Exception ${exc.id} resolved. Replacement unit verified. Order released to Ready for Dispatch.`
          });
        }
      }
    }

    store.setState({
      exceptions: updatedExceptions,
      orders: updatedOrders,
      inventory: updatedInventory
    });

    return { success: true, exception: exc };
  }
}
