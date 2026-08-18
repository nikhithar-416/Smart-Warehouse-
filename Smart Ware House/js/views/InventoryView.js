/**
 * Inventory Management View
 */
import { DataTable } from '../components/DataTable.js';
import { ReplenishmentEngine } from '../engine/ReplenishmentEngine.js';

export class InventoryView {
  static render(state) {
    const { inventory = [], searchQuery = '' } = state;

    // Filter logic
    let filtered = [...inventory];
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(i => 
        i.sku.toLowerCase().includes(q) || 
        i.name.toLowerCase().includes(q) || 
        i.category.toLowerCase().includes(q) || 
        i.bin.toLowerCase().includes(q) ||
        i.zone.toLowerCase().includes(q)
      );
    }

    const lowStockCount = inventory.filter(i => i.availableQuantity <= i.reorderThreshold && i.availableQuantity > 0).length;
    const outOfStockCount = inventory.filter(i => i.availableQuantity === 0).length;
    const damagedCount = inventory.filter(i => i.damagedQuantity > 0).length;

    const replenishmentList = ReplenishmentEngine.generateReplenishmentList(inventory);

    const columns = [
      {
        label: 'SKU & Product',
        sortable: true,
        key: 'sku',
        render: (row) => `
          <div style="display: flex; flex-direction: column; gap: 2px;">
            <span style="font-family: var(--font-mono); font-weight: 700; color: var(--primary-light);">${row.sku}</span>
            <span style="font-weight: 600; color: var(--text-primary); font-size: 13px;">${row.name}</span>
            <span style="font-size: 11px; color: var(--text-tertiary);">${row.category}</span>
          </div>
        `
      },
      {
        label: 'Location',
        sortable: true,
        key: 'zone',
        render: (row) => `
          <div style="display: flex; flex-direction: column; gap: 4px;">
            <span class="zone-tag ${row.zone.toLowerCase().replace(' ', '-')}">${row.zone}</span>
            <span style="font-family: var(--font-mono); font-size: 11.5px; color: var(--text-secondary);">Bin ${row.bin}</span>
          </div>
        `
      },
      {
        label: 'Available',
        sortable: true,
        key: 'availableQuantity',
        render: (row) => `
          <div style="display: flex; align-items: baseline; gap: 4px;">
            <span style="font-size: 15px; font-weight: 700; color: ${row.availableQuantity === 0 ? 'var(--danger)' : (row.availableQuantity <= row.reorderThreshold ? 'var(--warning)' : 'var(--text-primary)')};">
              ${row.availableQuantity}
            </span>
            <span style="font-size: 11px; color: var(--text-tertiary);">units</span>
          </div>
        `
      },
      {
        label: 'Reserved',
        sortable: true,
        key: 'reservedQuantity',
        render: (row) => `
          <span style="font-weight: 600; color: ${row.reservedQuantity > 0 ? 'var(--info)' : 'var(--text-tertiary)'};">
            ${row.reservedQuantity}
          </span>
        `
      },
      {
        label: 'Damaged',
        sortable: true,
        key: 'damagedQuantity',
        render: (row) => `
          <span style="font-weight: 700; color: ${row.damagedQuantity > 0 ? 'var(--danger)' : 'var(--text-tertiary)'};">
            ${row.damagedQuantity > 0 ? `⚠️ ${row.damagedQuantity}` : '0'}
          </span>
        `
      },
      {
        label: 'Reorder Point',
        render: (row) => `
          <div style="display: flex; flex-direction: column; font-size: 11.5px;">
            <span>Threshold: <strong>${row.reorderThreshold}</strong></span>
            <span style="color: var(--text-tertiary);">Rec: +${row.recommendedReorderQuantity}</span>
          </div>
        `
      },
      {
        label: 'Status',
        render: (row) => {
          let badgeClass = 'badge-healthy';
          if (row.status === 'Out of Stock') badgeClass = 'badge-danger';
          else if (row.status === 'Low Stock') badgeClass = 'badge-warning';
          else if (row.status === 'Damaged') badgeClass = 'badge-danger';
          return `<span class="badge ${badgeClass}"><span class="badge-dot"></span>${row.status}</span>`;
        }
      },
      {
        label: 'Actions',
        render: (row) => `
          <div style="display: flex; gap: 6px;">
            <button class="btn btn-outline btn-sm btn-sku-details" data-sku="${row.sku}" title="View Details & History">
              Details
            </button>
            <button class="btn btn-primary btn-sm btn-sku-replenish" data-sku="${row.sku}" title="Create Purchase Order">
              Replenish
            </button>
          </div>
        `
      }
    ];

    return `
      <div style="display: flex; flex-direction: column; gap: 20px;">
        
        <!-- Inventory Summary KPIs -->
        <div class="grid-kpi">
          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Total SKUs</span>
              <div class="kpi-icon-wrap" style="color: var(--primary-light);">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path></svg>
              </div>
            </div>
            <div class="kpi-value">${inventory.length}</div>
            <div class="kpi-bottom"><span class="kpi-trend positive">100%</span> cataloged</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Low Stock Alerts</span>
              <div class="kpi-icon-wrap" style="color: var(--warning);">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path></svg>
              </div>
            </div>
            <div class="kpi-value" style="color: var(--warning);">${lowStockCount}</div>
            <div class="kpi-bottom">Reorder threshold breached</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Critical Stockouts</span>
              <div class="kpi-icon-wrap" style="color: var(--danger);">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line></svg>
              </div>
            </div>
            <div class="kpi-value" style="color: var(--danger);">${outOfStockCount}</div>
            <div class="kpi-bottom">0 usable inventory</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Quarantined / Damaged</span>
              <div class="kpi-icon-wrap" style="color: var(--critical);">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"></path></svg>
              </div>
            </div>
            <div class="kpi-value">${damagedCount} <span style="font-size: 13px; font-weight: 500; color: var(--text-tertiary);">SKUs</span></div>
            <div class="kpi-bottom">Non-allocatable buffer</div>
          </div>
        </div>

        <!-- Filter Toolbar -->
        <div class="toolbar">
          <div class="toolbar-left">
            <select class="filter-select" id="filter-inv-category">
              <option value="">All Categories</option>
              <option value="Electronics">Electronics</option>
              <option value="Robotics">Robotics</option>
              <option value="Sensors">Sensors</option>
              <option value="Motors & Hydraulics">Motors & Hydraulics</option>
              <option value="Cables & Accessories">Cables & Accessories</option>
            </select>

            <select class="filter-select" id="filter-inv-zone">
              <option value="">All Zones</option>
              <option value="Zone A">Zone A (Electronics)</option>
              <option value="Zone B">Zone B (Robotics / Sensors)</option>
              <option value="Zone C">Zone C (Motors)</option>
              <option value="Zone D">Zone D (Accessories)</option>
            </select>

            <select class="filter-select" id="filter-inv-status">
              <option value="">All Statuses</option>
              <option value="Healthy">Healthy</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
              <option value="Damaged">Damaged</option>
            </select>
          </div>

          <div class="toolbar-right">
            <button class="btn btn-secondary btn-sm" id="btn-open-replenishment-modal">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"></path></svg>
              Bulk Replenishment POs (${replenishmentList.length})
            </button>
            <button class="btn btn-primary btn-sm" id="btn-adjust-stock">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
              Manual Stock Adjustment
            </button>
          </div>
        </div>

        <!-- Inventory Data Table -->
        <div class="card" style="padding: 0;">
          ${DataTable.render({
            id: 'inventory-table',
            columns,
            data: filtered,
            emptyMessage: 'No inventory items match your search filters.'
          })}
        </div>

      </div>
    `;
  }
}
