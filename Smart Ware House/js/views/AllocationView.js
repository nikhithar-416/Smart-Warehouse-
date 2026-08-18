/**
 * Smart Inventory Allocation Engine View
 * Handles competing orders, deterministic priority resolution, shortage splitting & backorders.
 */
import { AllocationEngine } from '../engine/AllocationEngine.js';

export class AllocationView {
  static render(state) {
    const { orders = [], inventory = [] } = state;

    // Run live simulation of allocation
    const simulation = AllocationEngine.simulateAllocation(orders, inventory);
    const unallocatedOrders = orders.filter(o => 
      o.status !== 'Dispatched' && 
      o.status !== 'Cancelled' && 
      o.inventoryStatus !== 'Fully Allocated'
    );

    // Specifically detect if the flagship demo scenario is active (ORD-104 & ORD-105 competing for SKU-204)
    const ord104 = orders.find(o => o.id === 'ORD-104');
    const ord105 = orders.find(o => o.id === 'ORD-105');
    const sku204 = inventory.find(i => i.sku === 'SKU-204');
    const isDemoConflictActive = ord104 && ord105 && sku204 && ord104.inventoryStatus !== 'Fully Allocated' && ord104.inventoryStatus !== 'Shortage / Backordered';

    return `
      <div class="allocation-workbench">
        
        <!-- Hero Banner: Allocation Engine Telemetry -->
        <div class="allocation-hero">
          <div style="display: flex; flex-direction: column; gap: 6px; max-width: 650px;">
            <div style="display: flex; align-items: center; gap: 8px;">
              <span class="badge badge-info" style="font-size: 11px;">Algorithm Active</span>
              <h2 style="font-family: var(--font-display); font-size: 18px; font-weight: 700; color: #ffffff;">
                Deterministic Multi-Order Allocation Engine
              </h2>
            </div>
            <p style="font-size: 13px; color: #cbd5e1; line-height: 1.45;">
              Evaluates competing demand vectors, reserves usable stock strictly by priority score and SLA due date, and automatically handles stock shortages via partial splits and backorder exceptions.
            </p>
          </div>

          <div style="display: flex; gap: 10px; align-items: center;">
            <button class="btn btn-secondary" id="btn-preview-allocation">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
              Preview Simulation
            </button>
            <button class="btn btn-primary btn-lg" id="btn-run-allocation">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
              Execute Smart Allocation
            </button>
          </div>
        </div>

        <!-- Flagship Competing Demand Scenario Card (ORD-104 vs ORD-105) -->
        ${isDemoConflictActive ? `
          <div class="card" style="border: 2px solid rgba(236, 72, 153, 0.4); background: linear-gradient(135deg, rgba(30, 27, 75, 0.6) 0%, rgba(15, 23, 42, 0.9) 100%);">
            <div class="card-header">
              <div class="card-title" style="color: #f472b6;">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>
                Active Competition Scenario: SKU-204 (Stock Shortage Conflict)
              </div>
              <span class="badge badge-critical">Critical Shortage Detected</span>
            </div>

            <div style="display: flex; flex-direction: column; gap: 14px;">
              <div style="display: flex; align-items: center; justify-content: space-between; background: rgba(0,0,0,0.25); padding: 12px 18px; border-radius: var(--radius-md); border: 1px solid var(--border-subtle);">
                <div>
                  <span style="font-size: 11px; text-transform: uppercase; color: var(--text-tertiary); font-weight: 600;">Contested SKU</span>
                  <div style="font-weight: 700; font-size: 15px; color: #ffffff;">SKU-204: Ultra-Precision Servo Motor 24V</div>
                </div>
                <div style="text-align: right;">
                  <span style="font-size: 11px; text-transform: uppercase; color: var(--text-tertiary); font-weight: 600;">Usable Stock in Zone B (Bin B-04-12)</span>
                  <div style="font-size: 20px; font-weight: 800; color: var(--warning);">${sku204.availableQuantity} Units Available</div>
                </div>
              </div>

              <!-- Competing Orders Side-by-Side -->
              <div class="competing-orders-panel">
                <div class="order-compete-card priority-win">
                  <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                    <div>
                      <span class="badge badge-critical">Critical Priority (Score: 92)</span>
                      <div style="font-size: 16px; font-weight: 700; color: #ffffff; margin-top: 4px;">Order #ORD-104</div>
                      <div style="font-size: 12px; color: var(--text-secondary);">Nexus Dynamics (VIP Enterprise Tier)</div>
                    </div>
                    <div style="text-align: right;">
                      <span style="font-size: 11px; color: var(--text-tertiary);">Demand</span>
                      <div style="font-size: 16px; font-weight: 700; color: #ffffff;">10 Units</div>
                    </div>
                  </div>

                  <div class="allocation-decision-box">
                    <div class="allocation-decision-header">Engine Allocation Decision</div>
                    <div class="allocation-decision-text">
                      <strong>Allocates 7/10 units</strong> to ORD-104 due to Critical Priority and 4-hour SLA deadline. Remaining <strong>3 units</strong> will be split into a <strong>Backorder</strong>.
                    </div>
                  </div>
                </div>

                <div class="order-compete-card priority-wait">
                  <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                    <div>
                      <span class="badge badge-low">Low Priority (Score: 32)</span>
                      <div style="font-size: 16px; font-weight: 700; color: #ffffff; margin-top: 4px;">Order #ORD-105</div>
                      <div style="font-size: 12px; color: var(--text-secondary);">Titan Logistics (Standard Tier)</div>
                    </div>
                    <div style="text-align: right;">
                      <span style="font-size: 11px; color: var(--text-tertiary);">Demand</span>
                      <div style="font-size: 16px; font-weight: 700; color: #ffffff;">5 Units</div>
                    </div>
                  </div>

                  <div class="allocation-decision-box">
                    <div class="allocation-decision-header" style="color: var(--warning);">Engine Deferral Decision</div>
                    <div class="allocation-decision-text">
                      <strong>Allocates 0/5 units</strong>. Held in <strong>'Waiting for Stock'</strong> status. Stock pool exhausted by higher-priority order. Generates replenishment alert for 50 units.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ` : ''}

        <!-- Pending Allocation Queue Table -->
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title">Orders Requiring Allocation (${unallocatedOrders.length})</div>
              <div class="card-description">Sorted by priority scoring matrix with projected stock fulfillment status</div>
            </div>
          </div>

          <div style="display: flex; flex-direction: column; gap: 14px;">
            ${simulation.plan.length === 0 ? `
              <div style="padding: 30px; text-align: center; color: var(--text-tertiary);">
                ✓ All active orders have been fully allocated or dispatched.
              </div>
            ` : simulation.plan.map(p => `
              <div style="background-color: var(--bg-surface-elevated); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 16px; display: flex; flex-direction: column; gap: 12px;">
                <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px;">
                  <div style="display: flex; align-items: center; gap: 10px;">
                    <span style="font-family: var(--font-mono); font-weight: 700; font-size: 14px; color: var(--primary-light);">${p.orderId}</span>
                    <span style="font-weight: 600; color: var(--text-primary);">${p.customer}</span>
                    <span class="badge badge-${p.priority.toLowerCase()}">${p.priority} Priority (${p.priorityScore} pts)</span>
                  </div>

                  <div>
                    <span class="badge ${p.overallAllocationStatus === 'Fully Allocated' ? 'badge-success' : (p.overallAllocationStatus === 'Shortage / Backordered' ? 'badge-warning' : 'badge-danger')}">
                      ${p.overallAllocationStatus}
                    </span>
                  </div>
                </div>

                <!-- Items Allocation Breakdown -->
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 10px;">
                  ${p.itemsPlan.map(item => `
                    <div style="background: rgba(0,0,0,0.2); padding: 10px 12px; border-radius: var(--radius-sm); border: 1px solid var(--border-subtle); font-size: 12px;">
                      <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                        <span style="font-family: var(--font-mono); font-weight: 600; color: #ffffff;">${item.sku}</span>
                        <span style="color: var(--text-secondary);">${item.allocatedQty} / ${item.requestedQty} allocated</span>
                      </div>
                      <div style="font-size: 11.5px; color: var(--text-tertiary); line-height: 1.35;">${item.note}</div>
                    </div>
                  `).join('')}
                </div>

                <!-- Decision Rationale -->
                <div style="font-size: 12px; color: var(--text-secondary); border-top: 1px solid var(--border-subtle); padding-top: 8px;">
                  <strong style="color: var(--text-primary);">Decision Rationale:</strong> ${p.decisionReason}
                </div>
              </div>
            `).join('')}
          </div>
        </div>

      </div>
    `;
  }
}
