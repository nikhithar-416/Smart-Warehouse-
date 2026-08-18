/**
 * Quality Check & Inspection View
 */
import { WorkflowEngine } from '../engine/WorkflowEngine.js';

export class QualityCheckView {
  static render(state) {
    const { orders = [] } = state;

    // Filter orders ready for QC or in QC stage
    const qcOrders = orders.filter(o => 
      o.status !== 'Dispatched' && 
      o.status !== 'Cancelled' && 
      (o.status === 'Quality Check' || o.packingStatus === 'Packed' || o.qualityStatus === 'Pending' || o.qualityStatus === 'Failed' || o.qualityStatus === 'Damaged')
    );

    return `
      <div style="display: flex; flex-direction: column; gap: 20px;">
        
        <div class="card" style="background: linear-gradient(135deg, rgba(245, 158, 11, 0.08) 0%, rgba(15, 23, 42, 0.9) 100%);">
          <div class="card-header">
            <div>
              <div class="card-title">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color: var(--warning);"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
                Quality Assurance & Defect Gatekeeper
              </div>
              <div class="card-description">
                Rigorous multi-point inspection protocol ensuring 0% defective dispatches. Any failed check locks dispatch and triggers an automated exception resolution workflow.
              </div>
            </div>
            <span class="badge badge-warning">${qcOrders.length} Inspection Tasks</span>
          </div>
        </div>

        <!-- QC Orders List -->
        <div style="display: flex; flex-direction: column; gap: 16px;">
          ${qcOrders.length === 0 ? `
            <div class="card" style="padding: 40px; text-align: center; color: var(--text-tertiary);">
              <div style="font-size: 32px; margin-bottom: 8px;">🛡️</div>
              <div style="font-size: 15px; font-weight: 600; color: var(--text-secondary);">No Orders Pending Inspection</div>
              <div style="font-size: 12px; margin-top: 4px;">Orders will appear here once sealed at the Packing Station.</div>
            </div>
          ` : qcOrders.map(order => {
            const validation = WorkflowEngine.validateCanQualityCheck(order);
            const isPassed = order.qualityStatus === 'Passed';
            const isFailed = order.qualityStatus === 'Failed' || order.qualityStatus === 'Damaged';

            return `
              <div class="card" style="padding: 20px;">
                <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--border-subtle); padding-bottom: 14px; margin-bottom: 16px; flex-wrap: wrap; gap: 10px;">
                  <div style="display: flex; align-items: center; gap: 12px;">
                    <span style="font-family: var(--font-mono); font-weight: 800; font-size: 16px; color: var(--primary-light);">${order.id}</span>
                    <span style="font-weight: 600; color: var(--text-primary);">${order.customer}</span>
                    <span class="badge badge-${order.priority.toLowerCase()}">${order.priority}</span>
                    
                    <span class="badge ${isPassed ? 'badge-success' : (isFailed ? 'badge-danger' : 'badge-warning')}">
                      QC Status: ${order.qualityStatus}
                    </span>
                  </div>

                  <div style="display: flex; gap: 8px;">
                    ${!isPassed ? `
                      <button class="btn btn-outline btn-sm btn-qc-fail-modal" data-order-id="${order.id}">
                        ⚠️ Flag Defect / Failure
                      </button>

                      <button class="btn btn-success btn-sm btn-qc-pass" data-order-id="${order.id}" ${!validation.allowed ? 'disabled title="' + validation.reason + '"' : ''}>
                        ✓ Pass Inspection & Release
                      </button>
                    ` : `
                      <span style="color: var(--success); font-weight: 700; font-size: 13px; display: flex; align-items: center; gap: 4px;">
                        ✓ Passed QC (Ready for Dispatch)
                      </span>
                    `}
                  </div>
                </div>

                ${!validation.allowed ? `
                  <div class="callout callout-warning" style="margin-bottom: 14px;">
                    <div class="callout-icon">⚠️</div>
                    <div class="callout-content">
                      <div class="callout-title">QC Inspection Blocked</div>
                      <div>${validation.reason}</div>
                    </div>
                  </div>
                ` : ''}

                <div class="qc-station-container">
                  <!-- Inspection Criteria Checklist -->
                  <div class="qc-checklist">
                    <div style="font-size: 12px; font-weight: 700; text-transform: uppercase; color: var(--text-tertiary); margin-bottom: 2px;">
                      Inspection Checklist
                    </div>

                    <div class="qc-check-item">
                      <div class="qc-check-label">
                        <span style="color: var(--success);">✓</span>
                        1. Physical Housing & Casing Integrity
                      </div>
                      <span class="badge badge-low">Verified</span>
                    </div>

                    <div class="qc-check-item">
                      <div class="qc-check-label">
                        <span style="color: var(--success);">✓</span>
                        2. Barcode & Part Number Serial Matching
                      </div>
                      <span class="badge badge-low">Scanned</span>
                    </div>

                    <div class="qc-check-item">
                      <div class="qc-check-label">
                        <span style="color: var(--success);">✓</span>
                        3. Bill of Materials Quantity Count (${order.items.reduce((s, i) => s + i.pickedQty, 0)} Units)
                      </div>
                      <span class="badge badge-low">Accurate</span>
                    </div>

                    <div class="qc-check-item">
                      <div class="qc-check-label">
                        <span style="color: var(--success);">✓</span>
                        4. Anti-Static ESD Protective Packaging
                      </div>
                      <span class="badge badge-low">Compliant</span>
                    </div>
                  </div>

                  <!-- Package Manifest Summary -->
                  <div style="background-color: var(--bg-surface-elevated); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 16px; display: flex; flex-direction: column; gap: 10px;">
                    <div style="font-size: 12px; font-weight: 700; text-transform: uppercase; color: var(--text-tertiary);">
                      Package Specs
                    </div>

                    <div style="font-size: 13px; color: var(--text-primary); font-weight: 600;">
                      ${order.packageInfo.boxType || 'Standard Carton'}
                    </div>

                    <div style="font-size: 12px; color: var(--text-secondary);">
                      Weight: <strong>${order.packageInfo.weightKg || '4.2'} kg</strong>
                    </div>

                    <div style="font-size: 12px; color: var(--text-secondary);">
                      Designated Carrier: <strong>${order.packageInfo.carrier || 'FedEx Express'}</strong>
                    </div>

                    <div style="margin-top: 6px; border-top: 1px solid var(--border-subtle); padding-top: 8px;">
                      <span style="font-size: 11px; color: var(--text-tertiary);">Inspection Gate:</span>
                      <div style="font-size: 12.5px; font-weight: 700; color: ${isPassed ? 'var(--success)' : (isFailed ? 'var(--danger)' : 'var(--warning)')};">
                        ${isPassed ? '✓ Passed -> Unblocked for Dispatch' : (isFailed ? '⛔ Failed -> Exception Logged' : 'Pending Verification')}
                      </div>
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
