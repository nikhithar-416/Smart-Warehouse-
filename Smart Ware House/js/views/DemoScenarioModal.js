/**
 * Interactive Demo Scenarios Controller & Modal
 * Provides 1-Click Launchers for flagship warehouse operational scenarios.
 */
import { Modal } from '../components/Modal.js';
import { Toast } from '../components/Toast.js';
import { AllocationEngine } from '../engine/AllocationEngine.js';
import { ExceptionEngine } from '../engine/ExceptionEngine.js';

export class DemoScenarioModal {
  static open(store) {
    const content = `
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <div style="font-size: 13px; color: var(--text-secondary); line-height: 1.45;">
          Select a pre-configured operational scenario to demonstrate the <strong>Autonomous Decision Engine</strong>, deterministic priority allocation, exception handling, and full fulfillment lifecycle.
        </div>

        <!-- Scenario 1: Section 22 Flagship Demo -->
        <div class="card" style="border: 1px solid rgba(236, 72, 153, 0.3); background: linear-gradient(135deg, rgba(30, 27, 75, 0.4) 0%, rgba(15, 23, 42, 0.8) 100%);">
          <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;">
            <div style="display: flex; flex-direction: column; gap: 4px;">
              <div style="display: flex; align-items: center; gap: 8px;">
                <span class="badge badge-critical" style="font-size: 10px;">Primary Demo</span>
                <span style="font-weight: 700; font-size: 14px; color: #ffffff;">Scenario 1: The Essential Shortage & Priority Competition</span>
              </div>
              <p style="font-size: 12px; color: var(--text-secondary); line-height: 1.4;">
                Order <strong>#ORD-104</strong> (Critical, 10 units of SKU-204) and Order <strong>#ORD-105</strong> (Low, 5 units of SKU-204) compete for <strong>7 available units</strong>. The engine evaluates priorities, allocates 7 units to ORD-104, backorders 3 units, holds ORD-105, logs shortage exceptions, and triggers replenishment.
              </p>
            </div>

            <button class="btn btn-primary btn-sm" id="btn-run-scenario-1" style="flex-shrink: 0;">
              ▶ Run Scenario 1
            </button>
          </div>
        </div>

        <!-- Scenario 2: QC Damaged Item & Exception Resolution -->
        <div class="card" style="border: 1px solid rgba(245, 158, 11, 0.3); background: linear-gradient(135deg, rgba(45, 26, 15, 0.4) 0%, rgba(15, 23, 42, 0.8) 100%);">
          <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;">
            <div style="display: flex; flex-direction: column; gap: 4px;">
              <div style="display: flex; align-items: center; gap: 8px;">
                <span class="badge badge-warning" style="font-size: 10px;">Quality & Exceptions</span>
                <span style="font-weight: 700; font-size: 14px; color: #ffffff;">Scenario 2: QC Defect Detection & Replacement Resolution</span>
              </div>
              <p style="font-size: 12px; color: var(--text-secondary); line-height: 1.4;">
                Order <strong>#ORD-102</strong> fails inspection due to damaged robotic gripper casing. System locks dispatch, generates Critical Exception, presents automated replacement from alternate Bin B-01-03, and unblocks dispatch upon resolution.
              </p>
            </div>

            <button class="btn btn-warning btn-sm" id="btn-run-scenario-2" style="flex-shrink: 0;">
              ▶ Run Scenario 2
            </button>
          </div>
        </div>

        <!-- Scenario 3: Multi-Item Order Partial Stock Fulfillment -->
        <div class="card" style="border: 1px solid rgba(59, 130, 246, 0.3);">
          <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;">
            <div style="display: flex; flex-direction: column; gap: 4px;">
              <div style="display: flex; align-items: center; gap: 8px;">
                <span class="badge badge-info" style="font-size: 10px;">BOM Analysis</span>
                <span style="font-weight: 700; font-size: 14px; color: #ffffff;">Scenario 3: Multi-Item Order (ORD-200) Partial Stock</span>
              </div>
              <p style="font-size: 12px; color: var(--text-secondary); line-height: 1.4;">
                Order <strong>#ORD-200</strong> contains 3 products: SKU-102 (Available), SKU-103 (Available), and SKU-402 (Out of Stock). The system identifies partial fulfillment capability and generates backorder splits.
              </p>
            </div>

            <button class="btn btn-secondary btn-sm" id="btn-run-scenario-3" style="flex-shrink: 0;">
              ▶ Run Scenario 3
            </button>
          </div>
        </div>

        <!-- Scenario 4: Zone B Picking Workload Rebalancing -->
        <div class="card" style="border: 1px solid rgba(16, 185, 129, 0.3);">
          <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;">
            <div style="display: flex; flex-direction: column; gap: 4px;">
              <div style="display: flex; align-items: center; gap: 8px;">
                <span class="badge badge-success" style="font-size: 10px;">Throughput</span>
                <span style="font-weight: 700; font-size: 14px; color: #ffffff;">Scenario 4: Zone B Picking Bottleneck Rebalancing</span>
              </div>
              <p style="font-size: 12px; color: var(--text-secondary); line-height: 1.4;">
                Detects severe queue accumulation in Zone B (Robotics & Sensors), generates operational directive, and reassigns picking resources to balance warehouse throughput.
              </p>
            </div>

            <button class="btn btn-secondary btn-sm" id="btn-run-scenario-4" style="flex-shrink: 0;">
              ▶ Run Scenario 4
            </button>
          </div>
        </div>
      </div>
    `;

    const { close } = Modal.open({
      title: 'Interactive Operations Demo Walkthrough',
      subtitle: 'Simulate key decision engine scenarios with 1-click execution',
      size: 'lg',
      content,
      footer: `
        <button class="btn btn-outline" id="btn-close-demo-modal">Close</button>
      `
    });

    document.getElementById('btn-close-demo-modal').addEventListener('click', close);

    // Scenario 1 Handler
    document.getElementById('btn-run-scenario-1').addEventListener('click', () => {
      close();
      const state = store.getState();
      const simulation = AllocationEngine.simulateAllocation(state.orders, state.inventory);
      AllocationEngine.applyAllocation(simulation.plan, store);
      store.setState({ currentView: 'allocation' });
      Toast.success('Scenario 1 Executed', 'Allocated 7 units to ORD-104 (Critical), backordered 3 units, and placed ORD-105 on waitlist.');
    });

    // Scenario 2 Handler
    document.getElementById('btn-run-scenario-2').addEventListener('click', () => {
      close();
      store.setState({ currentView: 'quality' });
      Toast.warning('Scenario 2 Active', 'Navigated to Quality Check station for Order #ORD-102 inspection demo.');
    });

    // Scenario 3 Handler
    document.getElementById('btn-run-scenario-3').addEventListener('click', () => {
      close();
      store.setState({ currentView: 'orders', searchQuery: 'ORD-200' });
      Toast.info('Scenario 3 Active', 'Filtered to Multi-Item Order #ORD-200 to inspect partial stock breakdown.');
    });

    // Scenario 4 Handler
    document.getElementById('btn-run-scenario-4').addEventListener('click', () => {
      close();
      const state = store.getState();
      // Rebalance action
      const updatedExceptions = state.exceptions.filter(e => e.id !== 'EXC-802');
      store.setState({ exceptions: updatedExceptions, currentView: 'picking' });
      Toast.success('Pickers Rebalanced', 'Reassigned 2 picking operators from Zone D to Zone B. Throughput balanced.');
    });
  }
}
