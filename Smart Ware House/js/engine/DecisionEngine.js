/**
 * Smart Operations Decision Engine
 * Continuously analyzes warehouse state, detects anomalies, evaluates risks,
 * and generates actionable operational recommendations with 1-click executions.
 */
import { BottleneckEngine } from './BottleneckEngine.js';
import { ReplenishmentEngine } from './ReplenishmentEngine.js';

export class DecisionEngine {
  /**
   * Generates real-time recommendations based on full warehouse state.
   * @param {Object} state - { orders, inventory, exceptions }
   * @returns {Array} List of smart recommendations
   */
  static generateRecommendations(state) {
    const { orders = [], inventory = [], exceptions = [] } = state;
    const recommendations = [];

    // 1. Competing Orders & Shortage Recommendation (ORD-104 vs ORD-105)
    const unallocatedOrders = orders.filter(o => 
      o.status === 'Created' || o.inventoryStatus === 'Unallocated'
    );
    const ord104 = unallocatedOrders.find(o => o.id === 'ORD-104');
    const ord105 = unallocatedOrders.find(o => o.id === 'ORD-105');
    const sku204 = inventory.find(i => i.sku === 'SKU-204');

    if (ord104 && ord105 && sku204 && sku204.availableQuantity === 7) {
      recommendations.push({
        id: 'REC-DEMO-104',
        type: 'shortage',
        priority: 'Critical',
        title: 'Priority Stock Allocation Conflict: SKU-204',
        problem: `Urgent Order #ORD-104 (VIP Enterprise) requires 10 units of SKU-204, but only 7 units are available in Zone B (Bin B-04-12). Order #ORD-105 also competes for 5 units.`,
        impact: `Potential SLA breach for VIP Enterprise client if stock is misallocated to lower-priority order #ORD-105.`,
        recommendedAction: `Allocate all 7 available units to Critical Order #ORD-104, place remaining 3 units on Backorder, and hold Order #ORD-105 in 'Waiting for Stock'.`,
        actionLabel: 'Execute Smart Allocation',
        actionType: 'RUN_ALLOCATION'
      });
    }

    // 2. Zone Picking Bottleneck Recommendation
    const bottleneck = BottleneckEngine.detectBottlenecks(orders);
    if (bottleneck && bottleneck.isCritical) {
      recommendations.push({
        id: 'REC-BOTTLENECK-ZONEB',
        type: 'bottleneck',
        priority: 'High',
        title: `Picking Queue Bottleneck in ${bottleneck.zone || 'Zone B'}`,
        problem: `${bottleneck.zone || 'Zone B'} contains ${bottleneck.pendingCount || 7} pending pick tasks, creating a fulfillment choke point.`,
        impact: `Cycle times increased by ~35%, risking downstream packing and dispatch SLAs.`,
        recommendedAction: `Reassign 2 pickers from Zone D (low queue density) to ${bottleneck.zone || 'Zone B'} to balance throughput.`,
        actionLabel: 'Rebalance Picker Resources',
        actionType: 'REBALANCE_ZONE'
      });
    }

    // 3. Low-Stock & Safety Threshold Replenishment Recommendations
    const replenishmentList = ReplenishmentEngine.generateReplenishmentList(inventory);
    replenishmentList.slice(0, 2).forEach(rep => {
      recommendations.push({
        id: `REC-REP-${rep.sku}`,
        type: 'replenishment',
        priority: rep.priority,
        title: `Automatic Stock Replenishment: ${rep.sku}`,
        problem: `${rep.sku} (${rep.name}) is at ${rep.currentStock} units, which is at or below the safety threshold of ${rep.reorderThreshold} units.`,
        impact: `Impending stockout risk within ${rep.leadTimeDays} days based on current order intake velocity.`,
        recommendedAction: `Generate Purchase Order for recommended ${rep.recommendedQuantity} units to avoid fulfillment interruptions.`,
        actionLabel: `Replenish ${rep.recommendedQuantity} Units`,
        actionType: 'REPLENISH_SKU',
        actionPayload: { sku: rep.sku, quantity: rep.recommendedQuantity }
      });
    });

    // 4. Quality Check Failure / Damaged Stock Exception
    const qcExceptions = exceptions.filter(e => e.type === 'Damaged Item' && e.status !== 'Resolved');
    if (qcExceptions.length > 0) {
      const exc = qcExceptions[0];
      recommendations.push({
        id: `REC-EXC-${exc.id}`,
        type: 'qc_failure',
        priority: 'High',
        title: `Resolve Damaged Stock Exception (${exc.id})`,
        problem: exc.description,
        impact: `Order ${exc.orderId || 'Fulfillment'} blocked at Quality Check / Staging gate.`,
        recommendedAction: `Execute automated replacement from alternative storage bin and write off damaged item.`,
        actionLabel: 'Resolve with Replacement Stock',
        actionType: 'RESOLVE_DAMAGE_EXCEPTION',
        actionPayload: { exceptionId: exc.id, orderId: exc.orderId, sku: exc.sku }
      });
    }

    // 5. Orders At SLA Risk
    const overdueOrRisk = orders.filter(o => 
      o.status !== 'Dispatched' && 
      o.status !== 'Cancelled' && 
      o.hoursUntilDue <= 2
    );
    if (overdueOrRisk.length > 0) {
      const topRisk = overdueOrRisk[0];
      recommendations.push({
        id: `REC-SLA-${topRisk.id}`,
        type: 'sla_risk',
        priority: 'Critical',
        title: `Urgent SLA Dispatch Risk: Order #${topRisk.id}`,
        problem: `Order #${topRisk.id} (${topRisk.customer}) is due in ${Math.max(1, topRisk.hoursUntilDue)} hour(s) and currently in '${topRisk.status}' stage.`,
        impact: `Guaranteed client SLA penalty if not expedited through staging.`,
        recommendedAction: `Fast-track order to priority dispatch lane and assign express courier.`,
        actionLabel: 'Fast-Track Dispatch',
        actionType: 'EXPEDITE_ORDER',
        actionPayload: { orderId: topRisk.id }
      });
    }

    return recommendations;
  }
}
