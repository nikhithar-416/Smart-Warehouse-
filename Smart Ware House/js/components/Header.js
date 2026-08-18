/**
 * Top Header Navigation Component
 */
export class Header {
  static viewTitles = {
    dashboard: { title: 'Operations Command Center', subtitle: 'Real-time warehouse telemetry, smart recommendations & bottleneck surveillance' },
    inventory: { title: 'Inventory Management', subtitle: 'Live SKU balances, zone-bin tracking, health detection & automated replenishment' },
    orders: { title: 'Order Fulfillment Book', subtitle: 'Multi-factor priority scoring, customer SLAs & full lifecycle progression' },
    allocation: { title: 'Smart Allocation Engine', subtitle: 'Priority-aware inventory distribution, shortage resolution & backorder management' },
    picking: { title: 'Zone Picking Management', subtitle: 'Optimized wave routing, zone workload queues & discrepancy detection' },
    packing: { title: 'Packing Station', subtitle: 'Barcode verification, packaging type assignment & containerization' },
    quality: { title: 'Quality Check & Inspection', subtitle: 'Physical defect screening, quantity audit & automated exception triggering' },
    dispatch: { title: 'Dispatch & Carrier Manifest', subtitle: 'Carrier integration, gatekeeper compliance & SLA tracking' },
    exceptions: { title: 'Exception Resolution Center', subtitle: 'Detect -> Decide -> Resolve closed-loop problem resolution hub' },
    analytics: { title: 'Fulfillment & Stage Analytics', subtitle: 'Cycle times, zone throughput, SLA compliance & stockout frequency' }
  };

  static render(state) {
    const currentInfo = this.viewTitles[state.currentView] || this.viewTitles.dashboard;
    const activeExceptionsCount = state.exceptions.filter(e => e.status !== 'Resolved').length;

    return `
      <header class="app-header">
        <div class="header-left">
          <div class="view-heading">
            <h1 class="view-title">
              ${currentInfo.title}
              ${state.currentView === 'dashboard' ? '<span class="status-dot pulsing" title="Live Stream Active"></span>' : ''}
            </h1>
            <div class="view-subtitle">${currentInfo.subtitle}</div>
          </div>
        </div>

        <div class="header-center">
          <div class="header-search-bar">
            <svg class="header-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            <input type="text" id="global-search-input" class="header-search-input" placeholder="Search orders (ORD-104), SKUs (SKU-204), zones, bins or exceptions..." value="${state.searchQuery || ''}">
          </div>
        </div>

        <div class="header-right">
          <button class="btn btn-warning btn-sm" id="btn-open-demo-tour" title="Launch Demo Walkthrough">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
            Demo Scenarios
          </button>

          <button class="btn btn-outline btn-sm" id="btn-reset-data" title="Reset all inventory, orders and exceptions to baseline mock dataset">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"></path><path d="M21 3v5h-5"></path><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"></path><path d="M3 21v-5h5"></path></svg>
            Reset Data
          </button>

          <button class="btn btn-ghost btn-icon" id="btn-theme-toggle" title="Toggle Light / Dark Mode">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>
          </button>
        </div>
      </header>
    `;
  }
}
