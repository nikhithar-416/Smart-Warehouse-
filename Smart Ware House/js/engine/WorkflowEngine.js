/**
 * Warehouse Workflow Validation Engine
 * Enforces strict operational guardrails and prevents invalid state transitions.
 */
export class WorkflowEngine {
  /**
   * Validates whether an order can transition to the Picking stage.
   */
  static validateCanPick(order) {
    if (order.status === 'Dispatched') {
      return { allowed: false, reason: 'Order is already dispatched and finalized.' };
    }
    if (order.status === 'Cancelled') {
      return { allowed: false, reason: 'Cannot pick items for a cancelled order.' };
    }
    const totalAllocated = order.items.reduce((sum, i) => sum + (i.allocatedQty || 0), 0);
    if (totalAllocated === 0) {
      return { 
        allowed: false, 
        reason: 'Order has 0 units allocated. Please run Smart Allocation before picking.' 
      };
    }
    return { allowed: true };
  }

  /**
   * Validates whether an order can transition to Packing.
   */
  static validateCanPack(order) {
    if (order.status === 'Dispatched') {
      return { allowed: false, reason: 'Order is already dispatched.' };
    }
    if (order.status === 'Cancelled') {
      return { allowed: false, reason: 'Order has been cancelled.' };
    }

    const unpickedItems = order.items.filter(i => (i.allocatedQty || 0) > (i.pickedQty || 0));
    if (unpickedItems.length > 0) {
      return {
        allowed: false,
        reason: `Cannot pack order before picking is completed. ${unpickedItems.map(i => `${i.sku} (${i.pickedQty}/${i.allocatedQty} picked)`).join(', ')} still pending.`,
        blockerStage: 'Picking'
      };
    }

    return { allowed: true };
  }

  /**
   * Validates whether an order can transition to Quality Check.
   */
  static validateCanQualityCheck(order) {
    if (order.status === 'Dispatched') {
      return { allowed: false, reason: 'Order is already dispatched.' };
    }

    if (order.packingStatus !== 'Packed') {
      return {
        allowed: false,
        reason: 'Cannot perform Quality Check before order has been packed at the packing station.',
        blockerStage: 'Packing'
      };
    }

    return { allowed: true };
  }

  /**
   * Validates whether an order can be dispatched.
   */
  static validateCanDispatch(order, exceptions = []) {
    if (order.status === 'Dispatched') {
      return { allowed: false, reason: 'Order has already been dispatched.' };
    }

    // 1. Picking check
    const unpicked = order.items.filter(i => (i.allocatedQty || 0) > (i.pickedQty || 0));
    if (unpicked.length > 0) {
      return {
        allowed: false,
        reason: 'Dispatch blocked: One or more allocated items have not been picked.',
        blockerStage: 'Picking'
      };
    }

    // 2. Packing check
    if (order.packingStatus !== 'Packed') {
      return {
        allowed: false,
        reason: 'Dispatch blocked: Package packing is incomplete.',
        blockerStage: 'Packing'
      };
    }

    // 3. Quality check
    if (order.qualityStatus !== 'Passed') {
      return {
        allowed: false,
        reason: `Dispatch blocked: Quality Check has not passed (Current status: '${order.qualityStatus}').`,
        blockerStage: 'Quality Check'
      };
    }

    // 4. Critical Exceptions check
    const orderExceptions = exceptions.filter(e => e.orderId === order.id && e.status !== 'Resolved');
    if (orderExceptions.length > 0) {
      return {
        allowed: false,
        reason: `Dispatch blocked: Order has ${orderExceptions.length} active unresolved exception(s) (${orderExceptions.map(e => e.id).join(', ')}).`,
        blockerStage: 'Exceptions'
      };
    }

    return { allowed: true };
  }

  /**
   * Validates inventory adjustment to prevent negative stock or illegal states.
   */
  static validateInventoryAdjustment(item, changeQty, type = 'available') {
    const current = Number(item[type === 'damaged' ? 'damagedQuantity' : (type === 'reserved' ? 'reservedQuantity' : 'availableQuantity')] || 0);
    const newQty = current + Number(changeQty);

    if (newQty < 0) {
      return {
        allowed: false,
        reason: `Adjustment would result in negative inventory (${newQty}). Stock values cannot be less than 0.`
      };
    }

    return { allowed: true, newQty };
  }
}
