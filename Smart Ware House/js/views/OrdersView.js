/**
 * Order Management View
 */
import { DataTable } from '../components/DataTable.js';

export class OrdersView {
  static render(state) {
    const { orders = [], searchQuery = '' } = state;

    let filtered = [...orders];
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(o => 
        o.id.toLowerCase().includes(q) || 
        o.customer.toLowerCase().includes(q) || 
        o.status.toLowerCase().includes(q) || 
        o.priority.toLowerCase().includes(q) ||
        o.items.some(i => i.sku.toLowerCase().includes(q) || i.productName.toLowerCase().includes(q))
      );
    }

    const columns = [
      {
        label: 'Order ID & Date',
        sortable: true,
        key: 'id',
        render: (row) => `
          <div style="display: flex; flex-direction: column; gap: 2px;">
            <span style="font-family: var(--font-mono); font-weight: 700; color: var(--primary-light); cursor: pointer;" class="btn-order-details" data-id="${row.id}">
              ${row.id}
            </span>
            <span style="font-size: 11px; color: var(--text-tertiary);">
              ${new Date(row.orderDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • ${new Date(row.orderDate).toLocaleDateString([], { month: 'short', day: 'numeric' })}
            </span>
          </div>
        `
      },
      {
        label: 'Customer & Tier',
        sortable: true,
        key: 'customer',
        render: (row) => `
          <div style="display: flex; flex-direction: column; gap: 2px;">
            <span style="font-weight: 600; color: var(--text-primary);">${row.customer}</span>
            <span class="badge ${row.customerTier === 'VIP Enterprise' ? 'badge-critical' : (row.customerTier === 'Premium' ? 'badge-info' : 'badge-low')}" style="font-size: 10px; width: fit-content;">
              ${row.customerTier}
            </span>
          </div>
        `
      },
      {
        label: 'Items & SKU',
        render: (row) => `
          <div style="display: flex; flex-direction: column; gap: 4px;">
            ${row.items.map(item => `
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px;">
                <span style="font-family: var(--font-mono); color: var(--text-secondary);">${item.sku}</span>
                <span style="font-weight: 600; color: var(--text-primary);">x${item.requestedQty}</span>
                <span class="zone-tag ${item.zone.toLowerCase().replace(' ', '-')}" style="font-size: 9.5px; padding: 1px 4px;">${item.zone}</span>
              </div>
            `).join('')}
          </div>
        `
      },
      {
        label: 'Order Value',
        sortable: true,
        key: 'orderValue',
        render: (row) => `
          <div style="display: flex; flex-direction: column;">
            <span style="font-weight: 700; color: var(--text-primary);">$${row.orderValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
            <span style="font-size: 10.5px; color: var(--success); font-weight: 600;">${row.paymentStatus}</span>
          </div>
        `
      },
      {
        label: 'SLA Due Date',
        sortable: true,
        key: 'dueDate',
        render: (row) => {
          const hours = row.hoursUntilDue;
          const isOver = hours < 0;
          return `
            <div style="display: flex; flex-direction: column; gap: 2px;">
              <span style="font-size: 12px; font-weight: 600; color: ${isOver ? 'var(--danger)' : (hours <= 4 ? 'var(--warning)' : 'var(--text-primary)')};">
                ${isOver ? `⚠️ Overdue ${Math.abs(hours)}h` : `In ${hours} hours`}
              </span>
              <span style="font-size: 10.5px; color: var(--text-tertiary);">${new Date(row.dueDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          `;
        }
      },
      {
        label: 'Calculated Priority',
        sortable: true,
        key: 'priorityScore',
        render: (row) => `
          <div style="display: flex; flex-direction: column; gap: 4px;">
            <div style="display: flex; align-items: center; gap: 6px;">
              <span class="badge badge-${row.priority.toLowerCase()}">
                <span class="badge-dot"></span>${row.priority}
              </span>
              <button class="btn-priority-info" data-id="${row.id}" style="background: none; border: none; color: var(--text-tertiary); cursor: pointer; padding: 2px;" title="View Priority Scoring Factors">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
              </button>
            </div>
            <span style="font-size: 10.5px; color: var(--text-tertiary); font-family: var(--font-mono);">Score: ${row.priorityScore}/100</span>
          </div>
        `
      },
      {
        label: 'Stage Status',
        sortable: true,
        key: 'status',
        render: (row) => {
          let badgeType = 'badge-info';
          if (row.status === 'Dispatched') badgeType = 'badge-success';
          else if (row.status === 'Quality Check') badgeType = 'badge-warning';
          else if (row.status === 'Backordered' || row.status === 'Waiting for Stock') badgeType = 'badge-danger';
          else if (row.status === 'Ready for Dispatch') badgeType = 'badge-success';

          return `
            <div style="display: flex; flex-direction: column; gap: 2px;">
              <span class="badge ${badgeType}">${row.status}</span>
              ${row.activeExceptions.length > 0 ? `<span class="badge badge-danger" style="font-size: 9.5px;">⚠️ Exception Active</span>` : ''}
            </div>
          `;
        }
      },
      {
        label: 'Action',
        render: (row) => `
          <button class="btn btn-outline btn-sm btn-order-details" data-id="${row.id}">
            View Order
          </button>
        `
      }
    ];

    return `
      <div style="display: flex; flex-direction: column; gap: 20px;">
        
        <!-- Orders Filter Toolbar -->
        <div class="toolbar">
          <div class="toolbar-left">
            <select class="filter-select" id="filter-order-priority">
              <option value="">All Priorities</option>
              <option value="Critical">Critical Priority</option>
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>

            <select class="filter-select" id="filter-order-status">
              <option value="">All Stages</option>
              <option value="Created">Created</option>
              <option value="Picking">Picking</option>
              <option value="Packing">Packing</option>
              <option value="Quality Check">Quality Check</option>
              <option value="Ready for Dispatch">Ready for Dispatch</option>
              <option value="Dispatched">Dispatched</option>
              <option value="Waiting for Stock">Waiting for Stock</option>
            </select>
          </div>

          <div class="toolbar-right">
            <button class="btn btn-primary btn-sm" id="btn-create-order">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              Create New Order
            </button>
          </div>
        </div>

        <!-- Orders Table Card -->
        <div class="card" style="padding: 0;">
          ${DataTable.render({
            id: 'orders-table',
            columns,
            data: filtered,
            emptyMessage: 'No orders match your search filters.'
          })}
        </div>

      </div>
    `;
  }
}
