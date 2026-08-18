/**
 * Smart Inventory Allocation Engine
 * Priority-aware stock allocation with shortage detection, backorder splitting,
 * over-allocation guards, and deterministic explainability.
 */
export class AllocationEngine {
  /**
   * Evaluates and simulates allocation plan for all unallocated/pending orders.
   * @param {Array} orders - Current orders list
   * @param {Array} inventory - Current inventory items
   * @returns {Object} { allocationPlan, shortageExceptions, replenishmentAlerts }
   */
  static simulateAllocation(orders, inventory) {
    // Clone inventory stock pools for simulation
    const stockPool = {};
    inventory.forEach(item => {
      stockPool[item.sku] = {
        sku: item.sku,
        name: item.name,
        available: item.availableQuantity, // Usable, undamaged stock
        reserved: item.reservedQuantity,
        damaged: item.damagedQuantity,
        reorderThreshold: item.reorderThreshold,
        recommendedReorder: item.recommendedReorderQuantity,
        allocatedTotal: 0
      };
    });

    // Filter unallocated orders (e.g. status === 'Created' or inventoryStatus === 'Unallocated' or 'Waiting for Stock')
    const candidateOrders = orders.filter(o => 
      o.status !== 'Dispatched' && 
      o.status !== 'Cancelled' && 
      o.inventoryStatus !== 'Fully Allocated'
    );

    // Sort candidate orders deterministically:
    // 1. Priority score descending (Critical > High > Medium > Low)
    // 2. Order date ascending (FIFO for tie-breaking)
    const sortedOrders = [...candidateOrders].sort((a, b) => {
      if (b.priorityScore !== a.priorityScore) {
        return b.priorityScore - a.priorityScore;
      }
      return new Date(a.orderDate).getTime() - new Date(b.orderDate).getTime();
    });

    const plan = [];
    const shortageExceptions = [];
    const replenishmentAlerts = [];

    sortedOrders.forEach(order => {
      const orderPlan = {
        orderId: order.id,
        customer: order.customer,
        customerTier: order.customerTier,
        priority: order.priority,
        priorityScore: order.priorityScore,
        itemsPlan: [],
        overallAllocationStatus: 'Fully Allocated',
        decisionReason: '',
        backorders: []
      };

      let hasShortage = false;
      let hasFullShortage = false;
      const decisionNotes = [];

      order.items.forEach(item => {
        const pool = stockPool[item.sku];
        const requested = item.requestedQty;
        const availableInPool = pool ? pool.available : 0;

        let allocated = 0;
        let backordered = 0;
        let itemStatus = 'Allocated';
        let note = '';

        if (!pool || availableInPool <= 0) {
          // Complete Stockout
          allocated = 0;
          backordered = requested;
          itemStatus = 'Waiting for Stock';
          hasShortage = true;
          hasFullShortage = true;
          note = `0 units available of ${item.sku}. ${requested} units queued for backorder.`;
        } else if (availableInPool >= requested) {
          // Full Allocation
          allocated = requested;
          pool.available -= requested;
          pool.allocatedTotal += requested;
          itemStatus = 'Fully Allocated';
          note = `Allocated ${allocated}/${requested} units from ${item.zone} (${item.bin}).`;
        } else {
          // Partial Allocation (Shortage Scenario, e.g. ORD-104 needing 10, only 7 available)
          allocated = availableInPool;
          backordered = requested - availableInPool;
          pool.available = 0; // pool exhausted
          pool.allocatedTotal += allocated;
          itemStatus = 'Partially Allocated';
          hasShortage = true;
          note = `Allocated ${allocated} available units (Priority: ${order.priority}). Shortage of ${backordered} units placed on Backorder.`;
        }

        orderPlan.itemsPlan.push({
          sku: item.sku,
          productName: item.productName,
          zone: item.zone,
          bin: item.bin,
          requestedQty: requested,
          availableBefore: availableInPool,
          allocatedQty: allocated,
          backorderedQty: backordered,
          status: itemStatus,
          note
        });

        if (backordered > 0) {
          orderPlan.backorders.push({
            sku: item.sku,
            quantity: backordered,
            reason: `Insufficient inventory at time of allocation (Priority ${order.priority})`
          });

          // Check if replenishment alert needed
          if (!replenishmentAlerts.some(r => r.sku === item.sku)) {
            replenishmentAlerts.push({
              sku: item.sku,
              name: item.productName,
              currentStock: pool ? pool.available : 0,
              reorderThreshold: pool ? pool.reorderThreshold : 10,
              recommendedQuantity: pool ? pool.recommendedReorder : 50,
              reason: `Unfulfilled order demand from ${order.id} (${backordered} backordered units).`
            });
          }
        }
      });

      if (hasFullShortage && orderPlan.itemsPlan.every(i => i.allocatedQty === 0)) {
        orderPlan.overallAllocationStatus = 'Waiting for Stock';
        orderPlan.decisionReason = `Held in 'Waiting for Stock' queue because higher-priority orders consumed available inventory or SKU is out of stock.`;
      } else if (hasShortage) {
        orderPlan.overallAllocationStatus = 'Shortage / Backordered';
        orderPlan.decisionReason = `${orderPlan.itemsPlan.map(i => `${i.allocatedQty} units allocated to ${order.id} due to ${order.priority} priority. Remaining ${i.backorderedQty} units backordered.`).join(' ')}`;
      } else {
        orderPlan.overallAllocationStatus = 'Fully Allocated';
        orderPlan.decisionReason = `All items successfully allocated according to priority ranking (${order.priority}, Score ${order.priorityScore}).`;
      }

      plan.push(orderPlan);
    });

    return {
      plan,
      shortageExceptions,
      replenishmentAlerts,
      simulatedStockPool: stockPool
    };
  }

  /**
   * Commits the allocation plan to the store.
   * Updates Order statuses, sets reserved quantities on SKUs, creates backorders and exceptions.
   */
  static applyAllocation(plan, store) {
    const state = store.getState();
    const updatedOrders = [...state.orders];
    const updatedInventory = [...state.inventory];
    const newExceptions = [...state.exceptions];

    plan.forEach(orderPlan => {
      const orderIndex = updatedOrders.findIndex(o => o.id === orderPlan.orderId);
      if (orderIndex === -1) return;

      const order = updatedOrders[orderIndex];

      // Update Order Items
      orderPlan.itemsPlan.forEach(itemPlan => {
        const orderItem = order.items.find(i => i.sku === itemPlan.sku);
        if (orderItem) {
          orderItem.allocatedQty = itemPlan.allocatedQty;
        }

        // Update Inventory Item
        const invItem = updatedInventory.find(i => i.sku === itemPlan.sku);
        if (invItem && itemPlan.allocatedQty > 0) {
          // Never allow negative available stock
          const qtyToReserve = Math.min(invItem.availableQuantity, itemPlan.allocatedQty);
          invItem.availableQuantity = Math.max(0, invItem.availableQuantity - qtyToReserve);
          invItem.reservedQuantity = invItem.reservedQuantity + qtyToReserve;
          
          invItem.history.unshift({
            timestamp: new Date().toISOString(),
            action: 'Stock Allocation',
            change: `-${qtyToReserve} Avail / +${qtyToReserve} Rsv`,
            reason: `Allocated to Order ${order.id} (${order.priority})`
          });
        }
      });

      // Update Order Status
      order.inventoryStatus = orderPlan.overallAllocationStatus;
      order.backorders = orderPlan.backorders;

      if (orderPlan.overallAllocationStatus === 'Fully Allocated') {
        order.status = 'Picking';
        order.pickingStatus = 'Pending';
        order.timeline.push({
          stage: 'Inventory Allocated',
          timestamp: new Date().toISOString(),
          actor: 'Smart Allocation Engine',
          status: 'Completed',
          details: `All items allocated. Sent to Picking Queue.`
        });
      } else if (orderPlan.overallAllocationStatus === 'Shortage / Backordered') {
        // Partial allocation allows picking available portion
        const anyAllocated = order.items.some(i => i.allocatedQty > 0);
        if (anyAllocated) {
          order.status = 'Picking';
          order.pickingStatus = 'Pending';
        } else {
          order.status = 'Backordered';
        }

        order.timeline.push({
          stage: 'Inventory Allocation (Partial / Shortage)',
          timestamp: new Date().toISOString(),
          actor: 'Smart Allocation Engine',
          status: 'Exception',
          details: orderPlan.decisionReason
        });

        // Create Shortage Exception
        const excId = `EXC-SH-${order.id}`;
        if (!newExceptions.some(e => e.id === excId)) {
          newExceptions.unshift({
            id: excId,
            orderId: order.id,
            sku: orderPlan.backorders.map(b => b.sku).join(', '),
            type: 'Insufficient Inventory',
            severity: order.priority === 'Critical' ? 'Critical' : 'High',
            description: `Order ${order.id} (${order.customer}) experienced inventory shortage. ${orderPlan.backorders.map(b => `${b.quantity}x ${b.sku}`).join(', ')} backordered.`,
            detectedTime: new Date().toISOString(),
            status: 'Action Required',
            recommendedAction: 'Trigger expedited supplier replenishment PO and notify customer of partial fulfillment split.',
            decisionExplanation: orderPlan.decisionReason,
            resolutionOptions: [
              { id: 'po', label: 'Generate Replenishment PO (50 units)', action: 'GENERATE_PO' },
              { id: 'split', label: 'Split and Dispatch Available Units', action: 'SPLIT_ORDER' }
            ]
          });
        }
      } else if (orderPlan.overallAllocationStatus === 'Waiting for Stock') {
        order.status = 'Waiting for Stock';
        order.timeline.push({
          stage: 'Allocation Deferred',
          timestamp: new Date().toISOString(),
          actor: 'Smart Allocation Engine',
          status: 'Warning',
          details: orderPlan.decisionReason
        });
      }
    });

    store.setState({
      orders: updatedOrders,
      inventory: updatedInventory,
      exceptions: newExceptions
    });
  }
}
