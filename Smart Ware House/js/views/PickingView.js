/**
 * Zone Picking Management View
 */
export class PickingView {
  static render(state) {
    const { orders = [] } = state;

    // Filter orders currently in picking stage or having allocated items ready for picking
    const pickingOrders = orders.filter(o => 
      (o.status === 'Picking' || o.inventoryStatus === 'Fully Allocated' || o.inventoryStatus === 'Shortage / Backordered') &&
      o.status !== 'Dispatched' &&
      o.status !== 'Cancelled'
    );

    // Group picking tasks by Zone
    const tasksByZone = {
      'Zone A': [],
      'Zone B': [],
      'Zone C': [],
      'Zone D': []
    };

    pickingOrders.forEach(order => {
      order.items.forEach(item => {
        if (item.allocatedQty > 0) {
          const zoneKey = item.zone || 'Zone A';
          if (tasksByZone[zoneKey]) {
            tasksByZone[zoneKey].push({
              orderId: order.id,
              customer: order.customer,
              priority: order.priority,
              sku: item.sku,
              productName: item.productName,
              bin: item.bin,
              zone: zoneKey,
              allocatedQty: item.allocatedQty,
              pickedQty: item.pickedQty,
              isPicked: item.pickedQty >= item.allocatedQty,
              pickingStatus: order.pickingStatus
            });
          }
        }
      });
    });

    const zoneBCount = tasksByZone['Zone B'].length;
    const isZoneBBottleneck = zoneBCount >= 4;

    return `
      <div style="display: flex; flex-direction: column; gap: 20px;">
        
        <!-- Zone Workload Selector Bar -->
        <div class="zone-selector-bar">
          <div class="zone-tab active" data-filter-zone="all">
            <span style="font-weight: 700;">All Zones</span>
            <span class="badge badge-info">${Object.values(tasksByZone).flat().length} Tasks</span>
          </div>

          <div class="zone-tab" data-filter-zone="Zone A">
            <span class="zone-tag zone-a">Zone A</span>
            <span style="font-size: 12px; color: var(--text-secondary);">Electronics</span>
            <span class="badge badge-low">${tasksByZone['Zone A'].length}</span>
          </div>

          <div class="zone-tab ${isZoneBBottleneck ? 'bottleneck' : ''}" data-filter-zone="Zone B">
            <span class="zone-tag zone-b">Zone B</span>
            <span style="font-weight: 600; color: #ffffff;">Robotics & Sensors</span>
            <span class="badge ${isZoneBBottleneck ? 'badge-critical' : 'badge-low'}">
              ${zoneBCount} Tasks ${isZoneBBottleneck ? '⚠️ Peak' : ''}
            </span>
          </div>

          <div class="zone-tab" data-filter-zone="Zone C">
            <span class="zone-tag zone-c">Zone C</span>
            <span style="font-size: 12px; color: var(--text-secondary);">Motors & Hydraulics</span>
            <span class="badge badge-low">${tasksByZone['Zone C'].length}</span>
          </div>

          <div class="zone-tab" data-filter-zone="Zone D">
            <span class="zone-tag zone-d">Zone D</span>
            <span style="font-size: 12px; color: var(--text-secondary);">Cables & Accessories</span>
            <span class="badge badge-low">${tasksByZone['Zone D'].length}</span>
          </div>
        </div>

        <!-- Picking Orders Grid -->
        <div style="display: flex; flex-direction: column; gap: 16px;">
          ${pickingOrders.length === 0 ? `
            <div class="card" style="padding: 40px; text-align: center; color: var(--text-tertiary);">
              <div style="font-size: 32px; margin-bottom: 8px;">🛒</div>
              <div style="font-size: 15px; font-weight: 600; color: var(--text-secondary);">No Active Picking Tasks</div>
              <div style="font-size: 12px; margin-top: 4px;">Run inventory allocation to generate new picking pick-lists.</div>
            </div>
          ` : pickingOrders.map(order => `
            <div class="card" style="padding: 18px 20px;">
              <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--border-subtle); padding-bottom: 12px; margin-bottom: 14px; flex-wrap: wrap; gap: 8px;">
                <div style="display: flex; align-items: center; gap: 10px;">
                  <span style="font-family: var(--font-mono); font-weight: 800; font-size: 15px; color: var(--primary-light);">${order.id}</span>
                  <span style="font-weight: 600; color: var(--text-primary);">${order.customer}</span>
                  <span class="badge badge-${order.priority.toLowerCase()}">${order.priority} Priority</span>
                  <span class="badge badge-info">${order.packingStatus === 'Packed' ? 'Picked & Packed' : order.pickingStatus}</span>
                </div>

                <div style="display: flex; gap: 8px;">
                  <button class="btn btn-outline btn-sm btn-report-pick-issue" data-order-id="${order.id}">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path></svg>
                    Report Bin Issue
                  </button>

                  <button class="btn ${order.isFullyPicked ? 'btn-secondary' : 'btn-success'} btn-sm btn-complete-pick" 
                    data-order-id="${order.id}" 
                    ${order.isFullyPicked ? 'disabled' : ''}>
                    ${order.isFullyPicked ? '✓ Pick Complete' : 'Confirm All Picked'}
                  </button>
                </div>
              </div>

              <!-- Line Items Pick Table -->
              <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 12px;">
                ${order.items.filter(i => i.allocatedQty > 0).map(item => `
                  <div style="background-color: var(--bg-surface-elevated); border: 1px solid ${item.pickedQty >= item.allocatedQty ? 'rgba(16, 185, 129, 0.3)' : 'var(--border-subtle)'}; border-radius: var(--radius-md); padding: 12px; display: flex; flex-direction: column; gap: 8px;">
                    <div style="display: flex; align-items: flex-start; justify-content: space-between;">
                      <div>
                        <span class="bin-badge-large">${item.bin}</span>
                        <div style="font-family: var(--font-mono); font-weight: 700; color: #ffffff; margin-top: 4px; font-size: 13px;">${item.sku}</div>
                        <div style="font-size: 11.5px; color: var(--text-tertiary);">${item.productName}</div>
                      </div>
                      <span class="zone-tag ${item.zone.toLowerCase().replace(' ', '-')}">${item.zone}</span>
                    </div>

                    <div style="display: flex; align-items: center; justify-content: space-between; border-top: 1px solid var(--border-subtle); padding-top: 8px; margin-top: 4px;">
                      <span style="font-size: 12px; color: var(--text-secondary);">
                        Pick: <strong>${item.pickedQty} / ${item.allocatedQty}</strong> units
                      </span>

                      ${item.pickedQty < item.allocatedQty ? `
                        <button class="btn btn-primary btn-sm btn-pick-item" data-order-id="${order.id}" data-sku="${item.sku}" style="padding: 3px 10px; font-size: 11px;">
                          Scan / Pick Item
                        </button>
                      ` : `
                        <span style="color: var(--success); font-size: 12px; font-weight: 700;">✓ Picked</span>
                      `}
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>

      </div>
    `;
  }
}
