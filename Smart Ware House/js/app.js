/**
 * Smart Warehouse Operations Platform - Main Application Bootstrap & Controller
 */
import { store } from './store/store.js';
import { Header } from './components/Header.js';
import { Sidebar } from './components/Sidebar.js';
import { Toast } from './components/Toast.js';
import { Modal } from './components/Modal.js';
import { Timeline } from './components/Timeline.js';
import { PriorityEngine } from './engine/PriorityEngine.js';
import { AllocationEngine } from './engine/AllocationEngine.js';
import { ExceptionEngine } from './engine/ExceptionEngine.js';
import { WorkflowEngine } from './engine/WorkflowEngine.js';
import { ReplenishmentEngine } from './engine/ReplenishmentEngine.js';

// Views
import { DashboardView } from './views/DashboardView.js';
import { InventoryView } from './views/InventoryView.js';
import { OrdersView } from './views/OrdersView.js';
import { AllocationView } from './views/AllocationView.js';
import { PickingView } from './views/PickingView.js';
import { PackingView } from './views/PackingView.js';
import { QualityCheckView } from './views/QualityCheckView.js';
import { DispatchView } from './views/DispatchView.js';
import { ExceptionsView } from './views/ExceptionsView.js';
import { AnalyticsView } from './views/AnalyticsView.js';
import { DemoScenarioModal } from './views/DemoScenarioModal.js';

class App {
  constructor() {
    this.appContainer = document.getElementById('app');
    this.currentZoneFilter = 'all';
    this.init();
  }

  init() {
    Toast.init();
    
    // Subscribe to state changes
    store.subscribe((state) => {
      this.renderApp(state);
    });

    // Initial render
    this.renderApp(store.getState());

    // Setup global keyboard shortcuts (e.g. Esc closes modal, / focuses search)
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        Modal.close();
      }
      if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        e.preventDefault();
        const search = document.getElementById('global-search-input');
        if (search) search.focus();
      }
    });

    console.log('AURA WMS Smart Operations Platform Initialized.');
  }

  renderApp(state) {
    document.documentElement.setAttribute('data-theme', state.theme || 'dark');

    let viewHtml = '';
    switch (state.currentView) {
      case 'dashboard':
        viewHtml = DashboardView.render(state);
        break;
      case 'inventory':
        viewHtml = InventoryView.render(state);
        break;
      case 'orders':
        viewHtml = OrdersView.render(state);
        break;
      case 'allocation':
        viewHtml = AllocationView.render(state);
        break;
      case 'picking':
        viewHtml = PickingView.render(state);
        break;
      case 'packing':
        viewHtml = PackingView.render(state);
        break;
      case 'quality':
        viewHtml = QualityCheckView.render(state);
        break;
      case 'dispatch':
        viewHtml = DispatchView.render(state);
        break;
      case 'exceptions':
        viewHtml = ExceptionsView.render(state);
        break;
      case 'analytics':
        viewHtml = AnalyticsView.render(state);
        break;
      default:
        viewHtml = DashboardView.render(state);
    }

    this.appContainer.innerHTML = `
      ${Sidebar.render(state)}
      <main class="app-main">
        ${Header.render(state)}
        <div class="content-container" id="view-content-root">
          ${viewHtml}
        </div>
      </main>
      <div id="toast-container"></div>
    `;

    // Initialize View-Specific Charts
    if (state.currentView === 'dashboard') {
      DashboardView.initCharts(state);
    } else if (state.currentView === 'analytics') {
      AnalyticsView.initCharts(state);
    }

    // Attach Event Handlers
    this.attachEventListeners(state);
  }

  attachEventListeners(state) {
    // Navigation Clicks
    document.querySelectorAll('.nav-item').forEach(el => {
      el.addEventListener('click', (e) => {
        const viewId = el.getAttribute('data-view');
        if (viewId) {
          store.setState({ currentView: viewId, searchQuery: '' });
        }
      });
    });

    // Dashboard KPI Quick Nav
    document.querySelectorAll('.kpi-card[data-nav]').forEach(el => {
      el.addEventListener('click', () => {
        const nav = el.getAttribute('data-nav');
        if (nav) store.setState({ currentView: nav });
      });
    });

    // Global Search
    const searchInput = document.getElementById('global-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        store.setState({ searchQuery: e.target.value });
      });
    }

    // Demo Scenarios Button
    const btnDemo = document.getElementById('btn-open-demo-tour');
    if (btnDemo) {
      btnDemo.addEventListener('click', () => {
        DemoScenarioModal.open(store);
      });
    }

    // Reset Data Button
    const btnReset = document.getElementById('btn-reset-data');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        if (confirm('Reset all inventory stock, orders, and exceptions back to baseline realistic mock dataset?')) {
          store.resetToDefault();
          Toast.success('Data Reset', 'All warehouse systems restored to baseline mock dataset.');
        }
      });
    }

    // Theme Toggle
    const btnTheme = document.getElementById('btn-theme-toggle');
    if (btnTheme) {
      btnTheme.addEventListener('click', () => {
        const newTheme = state.theme === 'light' ? 'dark' : 'light';
        store.setState({ theme: newTheme });
      });
    }

    // ==========================================
    // RECOMMENDATION ACTIONS (DASHBOARD)
    // ==========================================
    document.querySelectorAll('.btn-execute-rec').forEach(btn => {
      btn.addEventListener('click', () => {
        const actionType = btn.getAttribute('data-action-type');
        const payloadStr = btn.getAttribute('data-payload');
        const payload = payloadStr ? JSON.parse(payloadStr) : {};

        this.handleRecommendationAction(actionType, payload);
      });
    });

    const btnBottleneckResolve = document.getElementById('btn-dashboard-resolve-bottleneck');
    if (btnBottleneckResolve) {
      btnBottleneckResolve.addEventListener('click', () => {
        this.handleRecommendationAction('REBALANCE_ZONE', {});
      });
    }

    // ==========================================
    // ALLOCATION ACTIONS
    // ==========================================
    const btnRunAlloc = document.getElementById('btn-run-allocation');
    if (btnRunAlloc) {
      btnRunAlloc.addEventListener('click', () => {
        const simulation = AllocationEngine.simulateAllocation(state.orders, state.inventory);
        AllocationEngine.applyAllocation(simulation.plan, store);
        Toast.success('Smart Allocation Executed', 'Allocated available stock according to deterministic priority matrix.');
      });
    }

    const btnPreviewAlloc = document.getElementById('btn-preview-allocation');
    if (btnPreviewAlloc) {
      btnPreviewAlloc.addEventListener('click', () => {
        this.openAllocationPreviewModal(state);
      });
    }

    // ==========================================
    // ORDER ACTIONS & DETAILS
    // ==========================================
    document.querySelectorAll('.btn-order-details').forEach(btn => {
      btn.addEventListener('click', () => {
        const orderId = btn.getAttribute('data-id');
        this.openOrderDetailsModal(orderId);
      });
    });

    document.querySelectorAll('.btn-priority-info').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const orderId = btn.getAttribute('data-id');
        this.openPriorityExplanationModal(orderId);
      });
    });

    const btnCreateOrder = document.getElementById('btn-create-order');
    if (btnCreateOrder) {
      btnCreateOrder.addEventListener('click', () => {
        this.openCreateOrderModal();
      });
    }

    // ==========================================
    // INVENTORY ACTIONS & SKU DRAWER
    // ==========================================
    document.querySelectorAll('.btn-sku-details').forEach(btn => {
      btn.addEventListener('click', () => {
        const sku = btn.getAttribute('data-sku');
        this.openSkuDetailsModal(sku);
      });
    });

    document.querySelectorAll('.btn-sku-replenish').forEach(btn => {
      btn.addEventListener('click', () => {
        const sku = btn.getAttribute('data-sku');
        this.openReplenishmentModal(sku);
      });
    });

    const btnOpenBulkRep = document.getElementById('btn-open-replenishment-modal');
    if (btnOpenBulkRep) {
      btnOpenBulkRep.addEventListener('click', () => {
        this.openBulkReplenishmentModal();
      });
    }

    const btnAdjustStock = document.getElementById('btn-adjust-stock');
    if (btnAdjustStock) {
      btnAdjustStock.addEventListener('click', () => {
        this.openStockAdjustmentModal();
      });
    }

    // ==========================================
    // PICKING ACTIONS
    // ==========================================
    document.querySelectorAll('.btn-pick-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const orderId = btn.getAttribute('data-order-id');
        const sku = btn.getAttribute('data-sku');
        this.pickSingleItem(orderId, sku);
      });
    });

    document.querySelectorAll('.btn-complete-pick').forEach(btn => {
      btn.addEventListener('click', () => {
        const orderId = btn.getAttribute('data-order-id');
        this.completeOrderPicking(orderId);
      });
    });

    document.querySelectorAll('.btn-report-pick-issue').forEach(btn => {
      btn.addEventListener('click', () => {
        const orderId = btn.getAttribute('data-order-id');
        this.openReportIssueModal(orderId, 'Picking');
      });
    });

    document.querySelectorAll('.zone-tab[data-filter-zone]').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.zone-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        this.currentZoneFilter = tab.getAttribute('data-filter-zone');
      });
    });

    // ==========================================
    // PACKING ACTIONS
    // ==========================================
    document.querySelectorAll('.btn-complete-pack').forEach(btn => {
      btn.addEventListener('click', () => {
        const orderId = btn.getAttribute('data-order-id');
        this.completeOrderPacking(orderId);
      });
    });

    document.querySelectorAll('.btn-report-pack-issue').forEach(btn => {
      btn.addEventListener('click', () => {
        const orderId = btn.getAttribute('data-order-id');
        this.openReportIssueModal(orderId, 'Packing');
      });
    });

    // ==========================================
    // QUALITY CHECK ACTIONS
    // ==========================================
    document.querySelectorAll('.btn-qc-pass').forEach(btn => {
      btn.addEventListener('click', () => {
        const orderId = btn.getAttribute('data-order-id');
        this.passQualityCheck(orderId);
      });
    });

    document.querySelectorAll('.btn-qc-fail-modal').forEach(btn => {
      btn.addEventListener('click', () => {
        const orderId = btn.getAttribute('data-order-id');
        this.openQualityFailModal(orderId);
      });
    });

    // ==========================================
    // DISPATCH ACTIONS
    // ==========================================
    document.querySelectorAll('.btn-dispatch-order').forEach(btn => {
      btn.addEventListener('click', () => {
        const orderId = btn.getAttribute('data-order-id');
        this.dispatchOrder(orderId);
      });
    });

    document.querySelectorAll('.btn-generate-label').forEach(btn => {
      btn.addEventListener('click', () => {
        const orderId = btn.getAttribute('data-order-id');
        this.openShippingLabelModal(orderId);
      });
    });

    const btnPrintManifest = document.getElementById('btn-print-manifest');
    if (btnPrintManifest) {
      btnPrintManifest.addEventListener('click', () => {
        this.openCarrierManifestModal();
      });
    }

    // ==========================================
    // EXCEPTION RESOLUTION ACTIONS
    // ==========================================
    document.querySelectorAll('.btn-resolve-exception').forEach(btn => {
      btn.addEventListener('click', () => {
        const excId = btn.getAttribute('data-id');
        this.openResolveExceptionModal(excId);
      });
    });

    const btnCreateManualExc = document.getElementById('btn-create-manual-exception');
    if (btnCreateManualExc) {
      btnCreateManualExc.addEventListener('click', () => {
        this.openCreateManualExceptionModal();
      });
    }
  }

  // ==========================================
  // OPERATIONAL ACTION METHODS
  // ==========================================

  handleRecommendationAction(actionType, payload) {
    const state = store.getState();

    switch (actionType) {
      case 'RUN_ALLOCATION': {
        const simulation = AllocationEngine.simulateAllocation(state.orders, state.inventory);
        AllocationEngine.applyAllocation(simulation.plan, store);
        store.setState({ currentView: 'allocation' });
        Toast.success('Allocation Executed', 'Allocated 7 units to ORD-104 (Critical), 3 backordered. ORD-105 on waitlist.');
        break;
      }

      case 'REBALANCE_ZONE': {
        const updatedExceptions = state.exceptions.filter(e => e.id !== 'EXC-802');
        store.setState({ exceptions: updatedExceptions, currentView: 'picking' });
        Toast.success('Pickers Rebalanced', 'Reassigned 2 picking operators from Zone D to Zone B. Throughput balanced.');
        break;
      }

      case 'REPLENISH_SKU': {
        const sku = payload.sku;
        const qty = payload.quantity || 50;
        const updatedInventory = [...state.inventory];
        const item = updatedInventory.find(i => i.sku === sku);
        if (item) {
          item.availableQuantity += qty;
          item.history.unshift({
            timestamp: new Date().toISOString(),
            action: 'Supplier Inbound PO',
            change: `+${qty} Available`,
            reason: `Automated replenishment order completed`
          });
          store.setState({ inventory: updatedInventory });
          Toast.success('Stock Replenished', `Inbounded ${qty} units of ${sku} (${item.name}) into ${item.bin}.`);
        }
        break;
      }

      case 'RESOLVE_DAMAGE_EXCEPTION': {
        ExceptionEngine.resolveException(payload.exceptionId, 'REPLACE_STOCK', 'Allocated replacement from alternate bin location.', store);
        Toast.success('Exception Resolved', 'Replacement unit allocated. QC passed and order released.');
        break;
      }

      case 'EXPEDITE_ORDER': {
        const updatedOrders = [...state.orders];
        const order = updatedOrders.find(o => o.id === payload.orderId);
        if (order) {
          order.packageInfo.carrier = 'FedEx Priority Overnight (Expedited)';
          order.priority = 'Critical';
          order.timeline.push({
            stage: 'Carrier SLA Expedited',
            timestamp: new Date().toISOString(),
            actor: 'Decision Engine',
            status: 'Completed',
            details: 'Order priority escalated to Express Lane for immediate dispatch.'
          });
          store.setState({ orders: updatedOrders, currentView: 'dispatch' });
          Toast.warning('Order Fast-Tracked', `Order #${order.id} transferred to priority dispatch lane.`);
        }
        break;
      }
    }
  }

  pickSingleItem(orderId, sku) {
    const state = store.getState();
    const updatedOrders = [...state.orders];
    const order = updatedOrders.find(o => o.id === orderId);
    if (!order) return;

    const item = order.items.find(i => i.sku === sku);
    if (item && item.pickedQty < item.allocatedQty) {
      item.pickedQty = item.allocatedQty;
      order.pickingStatus = order.items.every(i => i.pickedQty >= i.allocatedQty) ? 'Picked' : 'In Progress';
      
      order.timeline.push({
        stage: 'Item Picked',
        timestamp: new Date().toISOString(),
        actor: 'Zone Picker #12',
        status: 'Completed',
        details: `Picked ${item.allocatedQty} units of ${sku} from ${item.bin}.`
      });

      if (order.items.every(i => i.pickedQty >= i.allocatedQty)) {
        order.status = 'Packing';
        order.packingStatus = 'Pending';
      }

      store.setState({ orders: updatedOrders });
      Toast.success('Item Picked', `Scanned and confirmed ${item.allocatedQty}x ${sku} from Bin ${item.bin}.`);
    }
  }

  completeOrderPicking(orderId) {
    const state = store.getState();
    const updatedOrders = [...state.orders];
    const order = updatedOrders.find(o => o.id === orderId);
    if (!order) return;

    order.items.forEach(item => {
      if (item.allocatedQty > 0) item.pickedQty = item.allocatedQty;
    });
    order.pickingStatus = 'Picked';
    order.status = 'Packing';
    order.packingStatus = 'Pending';

    order.timeline.push({
      stage: 'Picking Completed',
      timestamp: new Date().toISOString(),
      actor: 'Zone Wave Picking Team',
      status: 'Completed',
      details: 'All items picked and routed to Packing Station #01.'
    });

    store.setState({ orders: updatedOrders });
    Toast.success('Picking Completed', `Order #${order.id} picking finished. Sent to Packing Station.`);
  }

  completeOrderPacking(orderId) {
    const state = store.getState();
    const updatedOrders = [...state.orders];
    const order = updatedOrders.find(o => o.id === orderId);
    if (!order) return;

    const validation = WorkflowEngine.validateCanPack(order);
    if (!validation.allowed) {
      Toast.error('Packing Blocked', validation.reason);
      return;
    }

    order.items.forEach(item => {
      item.packedQty = item.pickedQty;
    });
    order.packingStatus = 'Packed';
    order.status = 'Quality Check';
    order.qualityStatus = 'Pending';

    order.timeline.push({
      stage: 'Packing Completed',
      timestamp: new Date().toISOString(),
      actor: 'Packer Terminal #01',
      status: 'Completed',
      details: `Sealed in ${order.packageInfo.boxType || 'Standard Carton'} (${order.packageInfo.weightKg || '4.2'} kg). Routed to Quality Check.`
    });

    store.setState({ orders: updatedOrders });
    Toast.success('Packing Completed', `Order #${order.id} containerized and sent to Quality Check.`);
  }

  passQualityCheck(orderId) {
    const state = store.getState();
    const updatedOrders = [...state.orders];
    const order = updatedOrders.find(o => o.id === orderId);
    if (!order) return;

    const validation = WorkflowEngine.validateCanQualityCheck(order);
    if (!validation.allowed) {
      Toast.error('Quality Check Blocked', validation.reason);
      return;
    }

    order.qualityStatus = 'Passed';
    order.status = 'Ready for Dispatch';
    order.dispatchStatus = 'Ready';

    order.timeline.push({
      stage: 'Quality Check Passed',
      timestamp: new Date().toISOString(),
      actor: 'QA Specialist #04',
      status: 'Completed',
      details: 'All inspection criteria verified (casing integrity, barcode scan, quantity audit). Order cleared for dispatch.'
    });

    store.setState({ orders: updatedOrders });
    Toast.success('QC Inspection Passed', `Order #${order.id} approved and queued for dock dispatch.`);
  }

  dispatchOrder(orderId) {
    const state = store.getState();
    const updatedOrders = [...state.orders];
    const updatedInventory = [...state.inventory];
    const order = updatedOrders.find(o => o.id === orderId);
    if (!order) return;

    const validation = WorkflowEngine.validateCanDispatch(order, state.exceptions);
    if (!validation.allowed) {
      Toast.error('Dispatch Blocked', validation.reason);
      return;
    }

    // Finalize stock deduction (deduct from reservedQuantity)
    order.items.forEach(item => {
      const invItem = updatedInventory.find(i => i.sku === item.sku);
      if (invItem && item.allocatedQty > 0) {
        invItem.reservedQuantity = Math.max(0, invItem.reservedQuantity - item.allocatedQty);
        invItem.history.unshift({
          timestamp: new Date().toISOString(),
          action: 'Order Dispatched',
          change: `-${item.allocatedQty} Reserved`,
          reason: `Order ${order.id} handed off to carrier ${order.packageInfo.carrier}`
        });
      }
    });

    order.status = 'Dispatched';
    order.dispatchStatus = 'Dispatched';
    order.timeline.push({
      stage: 'Dispatched',
      timestamp: new Date().toISOString(),
      actor: 'Dock Logistics Lead',
      status: 'Completed',
      details: `Released to ${order.packageInfo.carrier}. Tracking Number: ${order.packageInfo.trackingNumber || 'TRK-' + order.id.replace('ORD-', '') + '94827-FX'}.`
    });

    store.setState({
      orders: updatedOrders,
      inventory: updatedInventory
    });

    Toast.success('Order Dispatched', `Order #${order.id} officially dispatched via ${order.packageInfo.carrier}. Stock updated.`);
  }

  // ==========================================
  // MODAL DIALOGS
  // ==========================================

  openOrderDetailsModal(orderId) {
    const state = store.getState();
    const order = state.orders.find(o => o.id === orderId);
    if (!order) return;

    const stepperHtml = Timeline.renderHorizontalStepper(order);
    const eventLogHtml = Timeline.renderEventLog(order.timeline);

    const content = `
      <div style="display: flex; flex-direction: column; gap: 18px;">
        
        <!-- Live Fulfillment Stepper -->
        <div>
          <div style="font-size: 11px; text-transform: uppercase; font-weight: 700; color: var(--text-tertiary); margin-bottom: 4px;">
            Fulfillment Lifecycle Progress
          </div>
          ${stepperHtml}
        </div>

        <!-- Order Key Attributes Grid -->
        <div class="detail-grid">
          <div class="detail-item">
            <span class="detail-label">Customer Name</span>
            <span class="detail-value">${order.customer}</span>
          </div>

          <div class="detail-item">
            <span class="detail-label">Customer Tier</span>
            <span class="detail-value">
              <span class="badge ${order.customerTier === 'VIP Enterprise' ? 'badge-critical' : 'badge-info'}">${order.customerTier}</span>
            </span>
          </div>

          <div class="detail-item">
            <span class="detail-label">Calculated Priority</span>
            <span class="detail-value">
              <span class="badge badge-${order.priority.toLowerCase()}">${order.priority} (${order.priorityScore}/100)</span>
            </span>
          </div>

          <div class="detail-item">
            <span class="detail-label">SLA Due Window</span>
            <span class="detail-value" style="color: ${order.isOverdue ? 'var(--danger)' : 'var(--text-primary)'};">
              ${new Date(order.dueDate).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
              (${order.hoursUntilDue}h remaining)
            </span>
          </div>

          <div class="detail-item">
            <span class="detail-label">Order Total Value</span>
            <span class="detail-value">$${order.orderValue.toLocaleString(undefined, { minimumFractionDigits: 2 })} (${order.paymentStatus})</span>
          </div>

          <div class="detail-item">
            <span class="detail-label">Carrier & Packaging</span>
            <span class="detail-value">${order.packageInfo.carrier || 'FedEx Express'} • ${order.packageInfo.boxType || 'Medium Box'}</span>
          </div>
        </div>

        <!-- Items Bill of Materials Table -->
        <div>
          <div style="font-size: 12px; font-weight: 700; text-transform: uppercase; color: var(--text-tertiary); margin-bottom: 8px;">
            Line Items & Stock Allocation
          </div>
          <div class="table-container">
            <table class="data-table">
              <thead>
                <tr>
                  <th>SKU & Product</th>
                  <th>Location</th>
                  <th>Req</th>
                  <th>Alloc</th>
                  <th>Pick</th>
                  <th>Pack</th>
                </tr>
              </thead>
              <tbody>
                ${order.items.map(item => `
                  <tr>
                    <td>
                      <div style="font-family: var(--font-mono); font-weight: 700; color: var(--primary-light);">${item.sku}</div>
                      <div style="font-size: 11px; color: var(--text-tertiary);">${item.productName}</div>
                    </td>
                    <td><span class="zone-tag ${item.zone.toLowerCase().replace(' ', '-')}">${item.zone}</span> Bin ${item.bin}</td>
                    <td><strong>${item.requestedQty}</strong></td>
                    <td style="color: ${item.allocatedQty < item.requestedQty ? 'var(--warning)' : 'var(--success)'}; font-weight: 700;">${item.allocatedQty}</td>
                    <td>${item.pickedQty}</td>
                    <td>${item.packedQty}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Timeline Event Log -->
        <div>
          <div style="font-size: 12px; font-weight: 700; text-transform: uppercase; color: var(--text-tertiary); margin-bottom: 12px;">
            Audit & Decision Event Log
          </div>
          ${eventLogHtml}
        </div>

      </div>
    `;

    const { close } = Modal.open({
      title: `Order Details: #${order.id}`,
      subtitle: `Lifecycle telemetry for ${order.customer}`,
      size: 'lg',
      content,
      footer: `
        <button class="btn btn-primary" id="btn-close-order-modal">Close</button>
      `
    });

    document.getElementById('btn-close-order-modal').addEventListener('click', close);
  }

  openPriorityExplanationModal(orderId) {
    const state = store.getState();
    const order = state.orders.find(o => o.id === orderId);
    if (!order) return;

    const prio = PriorityEngine.calculatePriority(order);

    const content = `
      <div style="display: flex; flex-direction: column; gap: 14px;">
        <div style="display: flex; align-items: center; justify-content: space-between; background: rgba(0,0,0,0.25); padding: 14px 18px; border-radius: var(--radius-md); border: 1px solid var(--border-subtle);">
          <div>
            <div style="font-size: 11px; text-transform: uppercase; color: var(--text-tertiary); font-weight: 600;">Deterministic Priority Result</div>
            <div style="font-size: 20px; font-weight: 800; color: #ffffff; margin-top: 2px;">
              <span class="badge badge-${prio.level.toLowerCase()}" style="font-size: 14px; padding: 4px 12px;">${prio.level} Priority</span>
            </div>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 11px; text-transform: uppercase; color: var(--text-tertiary); font-weight: 600;">Composite Score</div>
            <div style="font-size: 22px; font-weight: 800; color: var(--primary-light);">${prio.score} / 100</div>
          </div>
        </div>

        <div style="font-size: 13px; font-weight: 700; color: var(--text-primary);">
          Algorithmic Factor Breakdown:
        </div>

        <div style="display: flex; flex-direction: column; gap: 8px;">
          ${prio.reasons.map(r => `
            <div style="display: flex; align-items: center; gap: 10px; background-color: var(--bg-surface-elevated); padding: 10px 14px; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); font-size: 12.5px;">
              <span style="color: var(--success); font-weight: 700;">✓</span>
              <span style="color: var(--text-secondary);">${r}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    const { close } = Modal.open({
      title: `Priority Scoring Breakdown: #${order.id}`,
      subtitle: 'Deterministic point calculation explaining order ranking',
      size: 'md',
      content,
      footer: `<button class="btn btn-primary" id="btn-close-prio-modal">Got it</button>`
    });

    document.getElementById('btn-close-prio-modal').addEventListener('click', close);
  }

  openAllocationPreviewModal(state) {
    const simulation = AllocationEngine.simulateAllocation(state.orders, state.inventory);

    const content = `
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <div style="font-size: 13px; color: var(--text-secondary);">
          Review the projected allocation plan before committing stock reservations:
        </div>

        <div style="display: flex; flex-direction: column; gap: 12px; max-height: 480px; overflow-y: auto;">
          ${simulation.plan.map(p => `
            <div style="background-color: var(--bg-surface-elevated); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 14px; display: flex; flex-direction: column; gap: 8px;">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <div>
                  <strong style="font-family: var(--font-mono); color: var(--primary-light);">${p.orderId}</strong>
                  <span style="color: var(--text-secondary); font-size: 12.5px; margin-left: 6px;">${p.customer}</span>
                </div>
                <span class="badge ${p.overallAllocationStatus === 'Fully Allocated' ? 'badge-success' : 'badge-warning'}">${p.overallAllocationStatus}</span>
              </div>
              <div style="font-size: 12px; color: var(--text-tertiary);">${p.decisionReason}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    const { close } = Modal.open({
      title: 'Allocation Simulation Preview',
      subtitle: `${simulation.plan.length} Orders analyzed for stock reservation`,
      size: 'lg',
      content,
      footer: `
        <button class="btn btn-outline" id="btn-cancel-preview">Cancel</button>
        <button class="btn btn-primary" id="btn-confirm-alloc-preview">Confirm & Apply Allocation</button>
      `
    });

    document.getElementById('btn-cancel-preview').addEventListener('click', close);
    document.getElementById('btn-confirm-alloc-preview').addEventListener('click', () => {
      close();
      AllocationEngine.applyAllocation(simulation.plan, store);
      Toast.success('Allocation Applied', 'Stock reservations finalized.');
    });
  }

  openSkuDetailsModal(skuCode) {
    const state = store.getState();
    const item = state.inventory.find(i => i.sku === skuCode);
    if (!item) return;

    const content = `
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <div class="detail-grid">
          <div class="detail-item">
            <span class="detail-label">Product Name</span>
            <span class="detail-value">${item.name}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Category</span>
            <span class="detail-value">${item.category}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Warehouse Bin Location</span>
            <span class="detail-value"><span class="zone-tag ${item.zone.toLowerCase().replace(' ', '-')}">${item.zone}</span> Bin ${item.bin}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Stock Status</span>
            <span class="detail-value"><span class="badge ${item.status === 'Healthy' ? 'badge-healthy' : (item.status === 'Low Stock' ? 'badge-warning' : 'badge-danger')}">${item.status}</span></span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Stock Quantities</span>
            <span class="detail-value">${item.availableQuantity} Avail / ${item.reservedQuantity} Rsv / ${item.damagedQuantity} Damaged</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Unit Price & Lead Time</span>
            <span class="detail-value">$${item.unitPrice.toFixed(2)} • ${item.leadTimeDays} Days Lead</span>
          </div>
        </div>

        <div class="callout ${item.isReplenishmentRecommended ? 'callout-warning' : 'callout-info'}">
          <div class="callout-icon">${item.isReplenishmentRecommended ? '⚠️' : 'ℹ️'}</div>
          <div class="callout-content">
            <div class="callout-title">${item.isReplenishmentRecommended ? 'Replenishment Recommended' : 'Stock Nominal'}</div>
            <div>${item.replenishmentReason}</div>
          </div>
        </div>

        <div>
          <div style="font-size: 12px; font-weight: 700; text-transform: uppercase; color: var(--text-tertiary); margin-bottom: 8px;">
            Inventory Ledger Movement History
          </div>
          <div style="display: flex; flex-direction: column; gap: 6px; max-height: 200px; overflow-y: auto;">
            ${(item.history || []).map(h => `
              <div style="background-color: var(--bg-surface-elevated); padding: 8px 12px; border-radius: var(--radius-sm); border: 1px solid var(--border-subtle); display: flex; justify-content: space-between; font-size: 12px;">
                <div>
                  <strong>${h.action}</strong>
                  <span style="color: var(--text-tertiary); font-size: 11px; margin-left: 6px;">${h.reason}</span>
                </div>
                <div style="font-family: var(--font-mono); font-weight: 700; color: var(--primary-light);">${h.change}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    const { close } = Modal.open({
      title: `SKU Telemetry: ${item.sku}`,
      subtitle: item.name,
      size: 'lg',
      content,
      footer: `<button class="btn btn-primary" id="btn-close-sku-modal">Close</button>`
    });

    document.getElementById('btn-close-sku-modal').addEventListener('click', close);
  }

  openReplenishmentModal(skuCode) {
    const state = store.getState();
    const item = state.inventory.find(i => i.sku === skuCode);
    if (!item) return;

    const content = `
      <div style="display: flex; flex-direction: column; gap: 14px;">
        <p style="font-size: 13px; color: var(--text-secondary);">
          Create automated Purchase Order for <strong>${item.sku}</strong> (${item.name}).
        </p>

        <div class="form-group">
          <label class="form-label">Replenishment Quantity (Units)</label>
          <input type="number" id="input-replenish-qty" class="form-control" value="${item.recommendedReorderQuantity}" min="1">
        </div>

        <div class="form-group">
          <label class="form-label">Destination Bin Location</label>
          <input type="text" class="form-control" value="${item.zone} - Bin ${item.bin}" readonly>
        </div>

        <div style="background: rgba(0,0,0,0.2); padding: 12px; border-radius: var(--radius-md); font-size: 12px; display: flex; justify-content: space-between;">
          <span style="color: var(--text-tertiary);">Estimated Inbound Time:</span>
          <strong style="color: var(--primary-light);">${item.leadTimeDays} Business Days</strong>
        </div>
      </div>
    `;

    const { close } = Modal.open({
      title: `Inbound Purchase Order: ${item.sku}`,
      subtitle: 'Supplier replenishment workflow',
      size: 'md',
      content,
      footer: `
        <button class="btn btn-outline" id="btn-cancel-po">Cancel</button>
        <button class="btn btn-success" id="btn-confirm-po">Generate & Inbound Stock</button>
      `
    });

    document.getElementById('btn-cancel-po').addEventListener('click', close);
    document.getElementById('btn-confirm-po').addEventListener('click', () => {
      const qty = Number(document.getElementById('input-replenish-qty').value || 50);
      close();

      const updatedInventory = [...state.inventory];
      const invItem = updatedInventory.find(i => i.sku === skuCode);
      if (invItem) {
        invItem.availableQuantity += qty;
        invItem.history.unshift({
          timestamp: new Date().toISOString(),
          action: 'Manual Replenishment Inbound',
          change: `+${qty} Available`,
          reason: 'Supplier purchase order received and slotted'
        });

        store.setState({ inventory: updatedInventory });
        Toast.success('Stock Inbounded', `Added ${qty} units to ${invItem.sku}. Health updated.`);
      }
    });
  }

  openBulkReplenishmentModal() {
    const state = store.getState();
    const list = ReplenishmentEngine.generateReplenishmentList(state.inventory);

    const content = `
      <div style="display: flex; flex-direction: column; gap: 14px;">
        <div style="font-size: 13px; color: var(--text-secondary);">
          The Replenishment Engine identified <strong>${list.length} SKUs</strong> at or below safety reorder thresholds:
        </div>

        <div style="display: flex; flex-direction: column; gap: 10px; max-height: 400px; overflow-y: auto;">
          ${list.map(r => `
            <div style="background-color: var(--bg-surface-elevated); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 12px 16px; display: flex; justify-content: space-between; align-items: center;">
              <div>
                <div style="display: flex; align-items: center; gap: 8px;">
                  <strong style="font-family: var(--font-mono); color: #ffffff;">${r.sku}</strong>
                  <span class="badge badge-${r.priority.toLowerCase()}">${r.priority}</span>
                </div>
                <div style="font-size: 11.5px; color: var(--text-secondary); margin-top: 2px;">${r.name}</div>
                <div style="font-size: 11px; color: var(--text-tertiary);">${r.reason}</div>
              </div>

              <div style="text-align: right;">
                <div style="font-size: 14px; font-weight: 700; color: var(--success);">+${r.recommendedQuantity} units</div>
                <div style="font-size: 11px; color: var(--text-tertiary);">~$${r.totalCost.toFixed(2)}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    const { close } = Modal.open({
      title: 'Bulk Supplier Replenishment Recommendation',
      subtitle: `${list.length} Items requiring replenishment`,
      size: 'lg',
      content,
      footer: `
        <button class="btn btn-outline" id="btn-cancel-bulk-po">Cancel</button>
        <button class="btn btn-success" id="btn-confirm-bulk-po">Order All Recommended Stock (${list.length} SKUs)</button>
      `
    });

    document.getElementById('btn-cancel-bulk-po').addEventListener('click', close);
    document.getElementById('btn-confirm-bulk-po').addEventListener('click', () => {
      close();
      const updatedInventory = [...state.inventory];
      list.forEach(r => {
        const item = updatedInventory.find(i => i.sku === r.sku);
        if (item) {
          item.availableQuantity += r.recommendedQuantity;
          item.history.unshift({
            timestamp: new Date().toISOString(),
            action: 'Bulk Automated PO',
            change: `+${r.recommendedQuantity} Avail`,
            reason: 'Replenishment Engine PO batch executed'
          });
        }
      });
      store.setState({ inventory: updatedInventory });
      Toast.success('Bulk Replenishment Inbounded', `Successfully inbounded stock for ${list.length} SKUs.`);
    });
  }

  openStockAdjustmentModal() {
    const state = store.getState();

    const content = `
      <div style="display: flex; flex-direction: column; gap: 14px;">
        <div class="form-group">
          <label class="form-label">Select SKU</label>
          <select id="adj-sku-select" class="form-control">
            ${state.inventory.map(i => `<option value="${i.sku}">${i.sku} - ${i.name} (Avail: ${i.availableQuantity})</option>`).join('')}
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">Adjustment Type</label>
          <select id="adj-type-select" class="form-control">
            <option value="available">Available Usable Stock</option>
            <option value="damaged">Damaged / Quarantine Stock</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">Quantity Change (+ or -)</label>
          <input type="number" id="adj-qty-input" class="form-control" placeholder="e.g. +10 or -2">
          <span class="form-hint">Enforces strict prevention of negative inventory balances.</span>
        </div>

        <div class="form-group">
          <label class="form-label">Reason for Adjustment</label>
          <input type="text" id="adj-reason-input" class="form-control" placeholder="e.g. Physical cycle count variance, found damaged in bin">
        </div>
      </div>
    `;

    const { close } = Modal.open({
      title: 'Manual Inventory Adjustment',
      subtitle: 'Guardrail-enforced stock correction ledger',
      size: 'md',
      content,
      footer: `
        <button class="btn btn-outline" id="btn-cancel-adj">Cancel</button>
        <button class="btn btn-primary" id="btn-save-adj">Commit Adjustment</button>
      `
    });

    document.getElementById('btn-cancel-adj').addEventListener('click', close);
    document.getElementById('btn-save-adj').addEventListener('click', () => {
      const sku = document.getElementById('adj-sku-select').value;
      const type = document.getElementById('adj-type-select').value;
      const change = Number(document.getElementById('adj-qty-input').value || 0);
      const reason = document.getElementById('adj-reason-input').value || 'Manual operator adjustment';

      const updatedInventory = [...state.inventory];
      const item = updatedInventory.find(i => i.sku === sku);
      if (!item) return;

      const validation = WorkflowEngine.validateInventoryAdjustment(item, change, type);
      if (!validation.allowed) {
        Toast.error('Illegal Adjustment Blocked', validation.reason);
        return;
      }

      if (type === 'damaged') {
        item.damagedQuantity = validation.newQty;
      } else {
        item.availableQuantity = validation.newQty;
      }

      item.history.unshift({
        timestamp: new Date().toISOString(),
        action: 'Manual Adjustment',
        change: `${change >= 0 ? '+' : ''}${change} ${type}`,
        reason
      });

      close();
      store.setState({ inventory: updatedInventory });
      Toast.success('Stock Adjusted', `Updated ${item.sku} ${type} quantity to ${validation.newQty}.`);
    });
  }

  openCreateOrderModal() {
    const state = store.getState();

    const content = `
      <div style="display: flex; flex-direction: column; gap: 14px;">
        <div class="form-group">
          <label class="form-label">Customer Name</label>
          <input type="text" id="new-order-customer" class="form-control" placeholder="e.g. Apex Robotics Inc.">
        </div>

        <div class="form-group">
          <label class="form-label">Customer Tier</label>
          <select id="new-order-tier" class="form-control">
            <option value="Standard">Standard Tier</option>
            <option value="Premium">Premium Tier</option>
            <option value="VIP Enterprise">VIP Enterprise Tier (+25 Priority pts)</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">Required Delivery Window (Hours)</label>
          <select id="new-order-sla" class="form-control">
            <option value="4">Urgent Express: 4 Hours (+40 Priority pts)</option>
            <option value="8">Same-Day: 8 Hours (+30 Priority pts)</option>
            <option value="24" selected>Standard: 24 Hours (+20 Priority pts)</option>
            <option value="48">Extended: 48 Hours (+5 Priority pts)</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">Select Primary Product & Quantity</label>
          <div style="display: flex; gap: 8px;">
            <select id="new-order-sku" class="form-control" style="flex: 2;">
              ${state.inventory.map(i => `<option value="${i.sku}">${i.sku} - ${i.name} (Avail: ${i.availableQuantity})</option>`).join('')}
            </select>
            <input type="number" id="new-order-qty" class="form-control" value="2" min="1" style="flex: 1;">
          </div>
        </div>
      </div>
    `;

    const { close } = Modal.open({
      title: 'Create & Ingest New Order',
      subtitle: 'Triggers automatic priority calculation engine upon creation',
      size: 'md',
      content,
      footer: `
        <button class="btn btn-outline" id="btn-cancel-new-order">Cancel</button>
        <button class="btn btn-primary" id="btn-confirm-new-order">Create & Prioritize Order</button>
      `
    });

    document.getElementById('btn-cancel-new-order').addEventListener('click', close);
    document.getElementById('btn-confirm-new-order').addEventListener('click', () => {
      const customer = document.getElementById('new-order-customer').value || 'Acme Industrial Solutions';
      const tier = document.getElementById('new-order-tier').value;
      const slaHours = Number(document.getElementById('new-order-sla').value);
      const sku = document.getElementById('new-order-sku').value;
      const qty = Number(document.getElementById('new-order-qty').value || 1);

      const invItem = state.inventory.find(i => i.sku === sku);
      const orderId = `ORD-${Math.floor(201 + Math.random() * 500)}`;

      const newOrderData = {
        id: orderId,
        customer,
        customerTier: tier,
        orderDate: new Date().toISOString(),
        dueDate: new Date(Date.now() + slaHours * 3600000).toISOString(),
        orderValue: (invItem ? invItem.unitPrice : 50) * qty,
        paymentStatus: 'Paid',
        status: 'Created',
        inventoryStatus: 'Unallocated',
        items: [
          {
            sku,
            productName: invItem ? invItem.name : sku,
            requestedQty: qty,
            allocatedQty: 0,
            pickedQty: 0,
            packedQty: 0,
            unitPrice: invItem ? invItem.unitPrice : 50,
            zone: invItem ? invItem.zone : 'Zone A',
            bin: invItem ? invItem.bin : 'A-01-01'
          }
        ]
      };

      const prio = PriorityEngine.calculatePriority(newOrderData);
      newOrderData.priority = prio.level;
      newOrderData.priorityScore = prio.score;
      newOrderData.priorityReasons = prio.reasons;

      close();
      const updatedOrders = [newOrderData, ...state.orders];
      store.setState({ orders: updatedOrders, currentView: 'orders' });
      Toast.success('Order Created', `Order #${orderId} prioritized as ${prio.level} (Score: ${prio.score}).`);
    });
  }

  openReportIssueModal(orderId, stage) {
    const content = `
      <div style="display: flex; flex-direction: column; gap: 14px;">
        <div class="form-group">
          <label class="form-label">Issue Type</label>
          <select id="issue-type-select" class="form-control">
            <option value="Damaged Item">Damaged Item in Bin / Storage</option>
            <option value="Missing Item">Missing Item in Staging</option>
            <option value="Stock Mismatch">Bin Quantity Mismatch</option>
            <option value="Picking Delay">Picking Queue Choke Point</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">Severity Level</label>
          <select id="issue-severity-select" class="form-control">
            <option value="High">High Severity (Halts Fulfillment)</option>
            <option value="Critical">Critical Severity</option>
            <option value="Medium">Medium Severity</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">Detailed Operational Notes</label>
          <textarea id="issue-notes-input" class="form-control" placeholder="Describe physical defect or discrepancy..."></textarea>
        </div>
      </div>
    `;

    const { close } = Modal.open({
      title: `Log ${stage} Operational Issue: #${orderId}`,
      subtitle: 'Exception -> Decision -> Resolution workflow',
      size: 'md',
      content,
      footer: `
        <button class="btn btn-outline" id="btn-cancel-issue">Cancel</button>
        <button class="btn btn-danger" id="btn-submit-issue">Create Exception & Trigger Resolution</button>
      `
    });

    document.getElementById('btn-cancel-issue').addEventListener('click', close);
    document.getElementById('btn-submit-issue').addEventListener('click', () => {
      const type = document.getElementById('issue-type-select').value;
      const severity = document.getElementById('issue-severity-select').value;
      const notes = document.getElementById('issue-notes-input').value || `Issue reported during ${stage} stage for order ${orderId}`;

      const state = store.getState();
      const exc = ExceptionEngine.createException({
        orderId,
        type,
        severity,
        description: notes
      });

      const updatedOrders = [...state.orders];
      const order = updatedOrders.find(o => o.id === orderId);
      if (order) {
        order.activeExceptions.push(exc.id);
        if (stage === 'Picking') order.pickingStatus = 'Exception';
      }

      close();
      store.setState({
        exceptions: [exc, ...state.exceptions],
        orders: updatedOrders,
        currentView: 'exceptions'
      });

      Toast.error('Exception Logged', `Created ${exc.id} (${type}). Routed to Exception Resolution Center.`);
    });
  }

  openQualityFailModal(orderId) {
    const content = `
      <div style="display: flex; flex-direction: column; gap: 14px;">
        <div class="callout callout-danger">
          <div class="callout-icon">⛔</div>
          <div class="callout-content">
            <div class="callout-title">Quality Gate Failure Protocol</div>
            <div>Flagging a quality defect immediately locks dispatch for Order #${orderId} and initiates automated root cause recovery.</div>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Failure Classification</label>
          <select id="qc-fail-reason" class="form-control">
            <option value="Damaged Item">Damaged Physical Unit (Housing / Connector Cracking)</option>
            <option value="Missing Item">Missing Component from Package</option>
            <option value="Quantity Mismatch">Quantity Mismatch vs Packing Slip</option>
            <option value="Quality Check Failure">Failed Cosmetic / Electrical Screening</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">Inspector Notes</label>
          <textarea id="qc-fail-notes" class="form-control" placeholder="Specify observed discrepancy or defect..."></textarea>
        </div>
      </div>
    `;

    const { close } = Modal.open({
      title: `Quality Inspection Failure: #${orderId}`,
      subtitle: 'Halts outbound dispatch and logs critical exception',
      size: 'md',
      content,
      footer: `
        <button class="btn btn-outline" id="btn-cancel-qc-fail">Cancel</button>
        <button class="btn btn-danger" id="btn-confirm-qc-fail">Confirm Defect & Lock Dispatch</button>
      `
    });

    document.getElementById('btn-cancel-qc-fail').addEventListener('click', close);
    document.getElementById('btn-confirm-qc-fail').addEventListener('click', () => {
      const type = document.getElementById('qc-fail-reason').value;
      const notes = document.getElementById('qc-fail-notes').value || '1 unit observed with physical damage during QA inspection.';

      const state = store.getState();
      const updatedOrders = [...state.orders];
      const order = updatedOrders.find(o => o.id === orderId);
      if (!order) return;

      order.qualityStatus = 'Damaged';
      order.status = 'Quality Check';
      
      const exc = ExceptionEngine.createException({
        orderId,
        type,
        severity: 'Critical',
        description: `Quality Check Failed for Order #${orderId}: ${notes}`,
        recommendedAction: 'Deduct damaged stock and allocate replacement unit from alternate bin.'
      });

      order.activeExceptions.push(exc.id);
      order.timeline.push({
        stage: 'Quality Check Failed',
        timestamp: new Date().toISOString(),
        actor: 'QA Station #01',
        status: 'Exception',
        details: `Defect logged: ${type}. Dispatch locked until replacement resolved.`
      });

      close();
      store.setState({
        orders: updatedOrders,
        exceptions: [exc, ...state.exceptions],
        currentView: 'exceptions'
      });

      Toast.error('QC Defect Logged', `Order #${orderId} marked failed. Exception ${exc.id} created.`);
    });
  }

  openShippingLabelModal(orderId) {
    const state = store.getState();
    const order = state.orders.find(o => o.id === orderId);
    if (!order) return;

    const trackingNum = order.packageInfo.trackingNumber || 'TRK-' + order.id.replace('ORD-', '') + '94827-FX';

    const content = `
      <div style="background: #ffffff; color: #0f172a; padding: 24px; border-radius: var(--radius-md); font-family: var(--font-sans); display: flex; flex-direction: column; gap: 16px; border: 2px dashed #94a3b8;">
        <div style="display: flex; justify-content: space-between; border-bottom: 2px solid #0f172a; padding-bottom: 8px;">
          <div>
            <div style="font-size: 20px; font-weight: 800; letter-spacing: -0.03em;">${order.packageInfo.carrier || 'FedEx Express'}</div>
            <div style="font-size: 11px; text-transform: uppercase; font-weight: 600;">Priority Next-Day Logistics</div>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 16px; font-weight: 800;">STANDARD OVERNIGHT</div>
            <div style="font-size: 12px;">WEIGHT: ${order.packageInfo.weightKg || '4.2'} KG</div>
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; font-size: 12px;">
          <div>
            <span style="font-size: 10px; font-weight: 700; color: #64748b;">SHIP FROM:</span>
            <div style="font-weight: 700;">AURA SMART WAREHOUSE HUB</div>
            <div>Facility Zone 04, Dock 12</div>
          </div>
          <div>
            <span style="font-size: 10px; font-weight: 700; color: #64748b;">SHIP TO:</span>
            <div style="font-weight: 700;">${order.customer}</div>
            <div>Order Reference: #${order.id}</div>
          </div>
        </div>

        <div style="text-align: center; padding: 16px 0; border-top: 1px solid #cbd5e1; border-bottom: 1px solid #cbd5e1;">
          <div style="font-family: var(--font-mono); font-size: 22px; letter-spacing: 0.15em; font-weight: 800;">|||| | |||||| || |||||||| | ||||</div>
          <div style="font-family: var(--font-mono); font-size: 14px; font-weight: 700; margin-top: 4px;">${trackingNum}</div>
        </div>
      </div>
    `;

    const { close } = Modal.open({
      title: `Carrier Shipping Label: #${order.id}`,
      subtitle: `${order.packageInfo.carrier || 'FedEx'} Label Preview`,
      size: 'md',
      content,
      footer: `
        <button class="btn btn-outline" id="btn-close-label">Close</button>
        <button class="btn btn-primary" id="btn-print-label" onclick="window.print()">🖨️ Print Label</button>
      `
    });

    document.getElementById('btn-close-label').addEventListener('click', close);
  }

  openCarrierManifestModal() {
    const state = store.getState();
    const dispatched = state.orders.filter(o => o.status === 'Dispatched');

    const content = `
      <div style="display: flex; flex-direction: column; gap: 14px;">
        <div style="font-size: 13px; color: var(--text-secondary);">
          Daily carrier hand-off summary for <strong>${new Date().toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' })}</strong>:
        </div>

        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Carrier</th>
                <th>Tracking Waybill</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${dispatched.length === 0 ? `
                <tr><td colspan="5" style="text-align: center; color: var(--text-tertiary);">No orders dispatched today yet.</td></tr>
              ` : dispatched.map(o => `
                <tr>
                  <td style="font-family: var(--font-mono); font-weight: 700; color: var(--primary-light);">${o.id}</td>
                  <td>${o.customer}</td>
                  <td>${o.packageInfo.carrier || 'FedEx Express'}</td>
                  <td style="font-family: var(--font-mono); font-size: 11px;">${o.packageInfo.trackingNumber || 'TRK-984210488-FX'}</td>
                  <td><span class="badge badge-success">Dispatched</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    const { close } = Modal.open({
      title: 'Daily Outbound Carrier Manifest',
      subtitle: `${dispatched.length} Dispatched Shipments Handed Off`,
      size: 'lg',
      content,
      footer: `<button class="btn btn-primary" id="btn-close-manifest">Close</button>`
    });

    document.getElementById('btn-close-manifest').addEventListener('click', close);
  }

  openResolveExceptionModal(excId) {
    const state = store.getState();
    const exc = state.exceptions.find(e => e.id === excId);
    if (!exc) return;

    const content = `
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <div class="detail-grid">
          <div class="detail-item">
            <span class="detail-label">Exception ID & Type</span>
            <span class="detail-value">${exc.id} • ${exc.type}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Severity Level</span>
            <span class="detail-value"><span class="badge badge-${exc.severity.toLowerCase()}">${exc.severity}</span></span>
          </div>
          <div class="detail-item" style="grid-column: span 2;">
            <span class="detail-label">Problem Description</span>
            <span class="detail-value" style="font-size: 13px; font-weight: 500; color: var(--text-secondary);">${exc.description}</span>
          </div>
        </div>

        <div class="callout callout-warning">
          <div class="callout-icon">💡</div>
          <div class="callout-content">
            <div class="callout-title">Decision Engine Recommendation</div>
            <div>${exc.recommendedAction}</div>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Select Resolution Pathway</label>
          <div style="display: flex; flex-direction: column; gap: 8px;">
            ${exc.resolutionOptions.map((opt, idx) => `
              <label style="display: flex; align-items: center; gap: 10px; background-color: var(--bg-surface-elevated); padding: 10px 14px; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); cursor: pointer;">
                <input type="radio" name="res-option" value="${opt.action}" ${idx === 0 ? 'checked' : ''}>
                <span style="font-size: 13px; font-weight: 600; color: #ffffff;">${opt.label}</span>
              </label>
            `).join('')}
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Supervisor Resolution Notes</label>
          <input type="text" id="input-exc-notes" class="form-control" placeholder="e.g. Replacement stock verified and slotted from reserve buffer.">
        </div>
      </div>
    `;

    const { close } = Modal.open({
      title: `Resolve Exception: ${exc.id}`,
      subtitle: `Exception -> Decision -> Resolution workflow`,
      size: 'md',
      content,
      footer: `
        <button class="btn btn-outline" id="btn-cancel-res">Cancel</button>
        <button class="btn btn-success" id="btn-confirm-res">Apply Resolution & Clear Exception</button>
      `
    });

    document.getElementById('btn-cancel-res').addEventListener('click', close);
    document.getElementById('btn-confirm-res').addEventListener('click', () => {
      const selectedOption = document.querySelector('input[name="res-option"]:checked')?.value || 'MANUAL_RELEASE';
      const notes = document.getElementById('input-exc-notes').value || 'Automated resolution applied.';

      close();
      const res = ExceptionEngine.resolveException(excId, selectedOption, notes, store);
      if (res.success) {
        Toast.success('Exception Resolved', `Exception ${excId} closed and operational workflow restored.`);
      } else {
        Toast.error('Resolution Error', res.error);
      }
    });
  }

  openCreateManualExceptionModal() {
    const content = `
      <div style="display: flex; flex-direction: column; gap: 14px;">
        <div class="form-group">
          <label class="form-label">Exception Category</label>
          <select id="man-exc-type" class="form-control">
            <option value="Insufficient Inventory">Insufficient Inventory</option>
            <option value="Missing Item">Missing Item</option>
            <option value="Damaged Item">Damaged Item</option>
            <option value="Stock Mismatch">Stock Mismatch</option>
            <option value="Picking Delay">Picking Delay</option>
            <option value="Packing Delay">Packing Delay</option>
            <option value="Quality Check Failure">Quality Check Failure</option>
            <option value="Dispatch Delay">Dispatch Delay</option>
            <option value="Quantity Mismatch">Quantity Mismatch</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">Severity Level</label>
          <select id="man-exc-sev" class="form-control">
            <option value="Critical">Critical Severity</option>
            <option value="High" selected>High Severity</option>
            <option value="Medium">Medium Severity</option>
            <option value="Low">Low Severity</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">Incident Description</label>
          <textarea id="man-exc-desc" class="form-control" placeholder="Describe detected discrepancy or incident..."></textarea>
        </div>
      </div>
    `;

    const { close } = Modal.open({
      title: 'Log New Warehouse Exception',
      subtitle: 'Exception -> Decision -> Resolution workflow',
      size: 'md',
      content,
      footer: `
        <button class="btn btn-outline" id="btn-cancel-man-exc">Cancel</button>
        <button class="btn btn-danger" id="btn-save-man-exc">Log Exception</button>
      `
    });

    document.getElementById('btn-cancel-man-exc').addEventListener('click', close);
    document.getElementById('btn-save-man-exc').addEventListener('click', () => {
      const type = document.getElementById('man-exc-type').value;
      const severity = document.getElementById('man-exc-sev').value;
      const description = document.getElementById('man-exc-desc').value || `Manual incident logged for ${type}`;

      close();
      const exc = ExceptionEngine.createException({ type, severity, description });
      const state = store.getState();
      store.setState({ exceptions: [exc, ...state.exceptions] });
      Toast.error('Exception Created', `Logged exception ${exc.id} (${type}).`);
    });
  }
}

// Bootstrap application on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  new App();
});
