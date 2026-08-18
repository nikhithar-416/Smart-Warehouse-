/**
 * Packing Station View
 */
import { WorkflowEngine } from '../engine/WorkflowEngine.js';

export class PackingView {
  static render(state) {
    const { orders = [] } = state;

    // Filter orders ready for packing or currently packing
    const packableOrders = orders.filter(o => 
      o.status !== 'Dispatched' && 
      o.status !== 'Cancelled' && 
      (o.status === 'Packing' || o.pickingStatus === 'Picked' || o.packingStatus === 'In Progress')
    );

    return `
      <div style="display: flex; flex-direction: column; gap: 20px;">
        
        <div class="card" style="background: linear-gradient(135deg, rgba(79, 70, 229, 0.08) 0%, rgba(15, 23, 42, 0.9) 100%);">
          <div class="card-header">
            <div>
              <div class="card-title">Packing Station Terminal #01</div>
              <div class="card-description">Verify picked contents against order bill of materials, apply protective packaging, and prepare for Quality Inspection.</div>
            </div>
            <span class="badge badge-info">${packableOrders.length} Orders in Packing Buffer</span>
          </div>
        </div>

        <!-- Packing Orders Grid -->
        <div style="display: flex; flex-direction: column; gap: 16px;">
          ${packableOrders.length === 0 ? `
            <div class="card" style="padding: 40px; text-align: center; color: var(--text-tertiary);">
              <div style="font-size: 32px; margin-bottom: 8px;">📦</div>
              <div style="font-size: 15px; font-weight: 600; color: var(--text-secondary);">No Orders at Packing Station</div>
              <div style="font-size: 12px; margin-top: 4px;">Complete picking tasks in the Picking module to send orders to packing.</div>
            </div>
          ` : packableOrders.map(order => {
            const validation = WorkflowEngine.validateCanPack(order);

            return `
              <div class="card" style="padding: 20px;">
                <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--border-subtle); padding-bottom: 14px; margin-bottom: 16px; flex-wrap: wrap; gap: 10px;">
                  <div style="display: flex; align-items: center; gap: 12px;">
                    <span style="font-family: var(--font-mono); font-weight: 800; font-size: 16px; color: var(--primary-light);">${order.id}</span>
                    <span style="font-weight: 600; color: var(--text-primary); font-size: 14px;">${order.customer}</span>
                    <span class="badge badge-${order.priority.toLowerCase()}">${order.priority}</span>
                    <span class="badge ${order.packingStatus === 'Packed' ? 'badge-success' : 'badge-warning'}">
                      ${order.packingStatus === 'Packed' ? 'Packed (Ready for QC)' : `Packing: ${order.packingStatus}`}
                    </span>
                  </div>

                  <div style="display: flex; gap: 8px;">
                    <button class="btn btn-outline btn-sm btn-report-pack-issue" data-order-id="${order.id}">
                      Report Packing Defect
                    </button>

                    ${order.packingStatus !== 'Packed' ? `
                      <button class="btn btn-primary btn-sm btn-complete-pack" 
                        data-order-id="${order.id}" 
                        ${!validation.allowed ? 'disabled title="' + validation.reason + '"' : ''}>
                        Complete Packing & Seal Box
                      </button>
                    ` : `
                      <span style="color: var(--success); font-weight: 700; font-size: 13px; display: flex; align-items: center; gap: 4px;">
                        ✓ Box Sealed & Weighted
                      </span>
                    `}
                  </div>
                </div>

                ${!validation.allowed ? `
                  <div class="callout callout-warning" style="margin-bottom: 14px;">
                    <div class="callout-icon">⚠️</div>
                    <div class="callout-content">
                      <div class="callout-title">Packing Blocked</div>
                      <div>${validation.reason}</div>
                    </div>
                  </div>
                ` : ''}

                <div class="packing-station">
                  <!-- Items Verification List -->
                  <div style="display: flex; flex-direction: column; gap: 10px;">
                    <div style="font-size: 12px; font-weight: 700; text-transform: uppercase; color: var(--text-tertiary);">
                      Line Items to Containerize (${order.items.length})
                    </div>

                    ${order.items.filter(i => i.allocatedQty > 0).map(item => `
                      <div style="background-color: var(--bg-surface-elevated); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 12px 16px; display: flex; align-items: center; justify-content: space-between;">
                        <div style="display: flex; align-items: center; gap: 12px;">
                          <div style="width: 28px; height: 28px; border-radius: 50%; background-color: rgba(16, 185, 129, 0.15); color: var(--success); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 12px;">
                            ✓
                          </div>
                          <div>
                            <div style="font-family: var(--font-mono); font-weight: 700; color: #ffffff;">${item.sku}</div>
                            <div style="font-size: 12px; color: var(--text-secondary);">${item.productName}</div>
                          </div>
                        </div>

                        <div style="text-align: right;">
                          <div style="font-weight: 700; font-size: 14px; color: var(--text-primary);">x${item.pickedQty} units</div>
                          <div style="font-size: 11px; color: var(--text-tertiary);">Bin ${item.bin}</div>
                        </div>
                      </div>
                    `).join('')}
                  </div>

                  <!-- Container Packaging Box Selection -->
                  <div style="background-color: var(--bg-surface-elevated); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 16px; display: flex; flex-direction: column; gap: 12px;">
                    <div style="font-size: 12px; font-weight: 700; text-transform: uppercase; color: var(--text-tertiary);">
                      Container Spec
                    </div>

                    <div class="form-group">
                      <label class="form-label">Packaging Type</label>
                      <select class="form-control" style="font-size: 12.5px;">
                        <option selected>Standard Carton (Medium) - 40x30x25cm</option>
                        <option>Standard Carton (Small) - 25x20x15cm</option>
                        <option>Heavy-Duty Reinforced Box - 60x50x40cm</option>
                        <option>Pallet Crate (Freight)</option>
                      </select>
                    </div>

                    <div style="display: flex; justify-content: space-between; background: rgba(0,0,0,0.2); padding: 10px 12px; border-radius: var(--radius-sm); font-size: 12px;">
                      <span style="color: var(--text-tertiary);">Verified Weight</span>
                      <strong style="color: #ffffff;">${order.packageInfo.weightKg || '4.2'} kg (Nominal)</strong>
                    </div>

                    <div style="display: flex; justify-content: space-between; background: rgba(0,0,0,0.2); padding: 10px 12px; border-radius: var(--radius-sm); font-size: 12px;">
                      <span style="color: var(--text-tertiary);">Next Pipeline Gate</span>
                      <strong style="color: var(--warning);">Quality Check Inspection</strong>
                    </div>
                  </div>
                </div>
              </div>
            `;
          })}
        </div>

      </div>
    `;
  }
}
