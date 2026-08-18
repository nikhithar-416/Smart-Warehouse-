/**
 * Sidebar Navigation Component
 */
export class Sidebar {
  static render(state) {
    const { currentView, orders = [], inventory = [], exceptions = [] } = state;

    // Badges calculation
    const unallocatedCount = orders.filter(o => o.status === 'Created' || o.inventoryStatus === 'Unallocated').length;
    const pickingCount = orders.filter(o => o.status === 'Picking' || o.pickingStatus === 'Pending' || o.pickingStatus === 'In Progress').length;
    const packingCount = orders.filter(o => o.status === 'Packing' || o.packingStatus === 'In Progress').length;
    const qcCount = orders.filter(o => o.status === 'Quality Check' || o.qualityStatus === 'Pending').length;
    const dispatchCount = orders.filter(o => o.status === 'Ready for Dispatch' || o.dispatchStatus === 'Ready').length;
    const openExceptionsCount = exceptions.filter(e => e.status !== 'Resolved').length;
    const lowStockCount = inventory.filter(i => i.availableQuantity <= i.reorderThreshold).length;

    const navItems = [
      {
        id: 'dashboard',
        label: 'Dashboard',
        icon: `<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="9"></rect><rect x="14" y="3" width="7" height="5"></rect><rect x="14" y="12" width="7" height="9"></rect><rect x="3" y="16" width="7" height="5"></rect></svg>`,
        badge: null
      },
      {
        id: 'inventory',
        label: 'Inventory',
        icon: `<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>`,
        badge: lowStockCount > 0 ? { text: lowStockCount, type: 'warning' } : null
      },
      {
        id: 'orders',
        label: 'Orders',
        icon: `<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>`,
        badge: { text: orders.length, type: 'info' }
      },
      {
        id: 'allocation',
        label: 'Allocation',
        icon: `<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><path d="m4.93 4.93 4.24 4.24"></path><path d="m14.83 9.17 4.24-4.24"></path><path d="m14.83 14.83 4.24 4.24"></path><path d="m9.17 14.83-4.24 4.24"></path><circle cx="12" cy="12" r="4"></circle></svg>`,
        badge: unallocatedCount > 0 ? { text: `${unallocatedCount} Pending`, type: 'warning' } : null
      },
      {
        id: 'picking',
        label: 'Picking',
        icon: `<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"></path><path d="M3 6h18"></path><path d="M16 10a4 4 0 0 1-8 0"></path></svg>`,
        badge: pickingCount > 0 ? { text: pickingCount, type: 'info' } : null
      },
      {
        id: 'packing',
        label: 'Packing',
        icon: `<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="21 8 21 21 3 21 3 8"></polyline><rect x="1" y="3" width="22" height="5"></rect><line x1="10" y1="12" x2="14" y2="12"></line></svg>`,
        badge: packingCount > 0 ? { text: packingCount, type: 'info' } : null
      },
      {
        id: 'quality',
        label: 'Quality Check',
        icon: `<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><polyline points="9 12 11 14 15 10"></polyline></svg>`,
        badge: qcCount > 0 ? { text: qcCount, type: 'warning' } : null
      },
      {
        id: 'dispatch',
        label: 'Dispatch',
        icon: `<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>`,
        badge: dispatchCount > 0 ? { text: dispatchCount, type: 'info' } : null
      },
      {
        id: 'exceptions',
        label: 'Exceptions',
        icon: `<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`,
        badge: openExceptionsCount > 0 ? { text: openExceptionsCount, type: 'danger' } : null
      },
      {
        id: 'analytics',
        label: 'Analytics',
        icon: `<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>`,
        badge: null
      }
    ];

    return `
      <aside class="app-sidebar">
        <div class="sidebar-header">
          <div class="brand-logo">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
          </div>
          <div class="brand-info">
            <div class="brand-title">AURA WMS</div>
            <div class="brand-subtitle">Smart Ops & AI Engine</div>
          </div>
        </div>

        <nav class="sidebar-nav">
          <div class="sidebar-section-title">Core Operations</div>
          ${navItems.map(item => `
            <a class="nav-item ${currentView === item.id ? 'active' : ''}" data-view="${item.id}">
              <div class="nav-item-left">
                ${item.icon}
                <span>${item.label}</span>
              </div>
              ${item.badge ? `<span class="nav-badge ${item.badge.type}">${item.badge.text}</span>` : ''}
            </a>
          `).join('')}
        </nav>

        <div class="sidebar-footer">
          <div class="system-status-indicator">
            <div class="status-dot pulsing"></div>
            <span>Decision Engine: <strong>Active</strong></span>
          </div>
          <div style="font-size: 11px; color: var(--text-tertiary);">
            Warehouse Hub: Zone A-D Live
          </div>
        </div>
      </aside>
    `;
  }
}
