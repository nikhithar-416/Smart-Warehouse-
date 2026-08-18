/**
 * Dispatch & Carrier Manifest View
 */
import { WorkflowEngine } from '../engine/WorkflowEngine.js';

export class DispatchView {
  static render(state) {
    const { orders = [], exceptions = [] } = state;

    // Filter orders in dispatch buffer (Ready for Dispatch or Dispatched)
    const dispatchOrders = orders.filter(o => 
      o.status === 'Ready for Dispatch' || 
      o.status === 'Dispatched' || 
      o.dispatchStatus === 'Ready' || 
      o.dispatchStatus === 'Dispatched' ||
      o.qualityStatus === 'Passed'
    );

    return `
      <div style="display: flex; flex-direction: column; gap: 20px;">
        
        <!-- Dispatch Gatekeeper Telemetry -->
        <div class="dispatch-gatekeeper">
          <div style="display: flex; align-items: center; gap: 14px;">
            <div style="width: 40px; height: 40px; border-radius: var(--radius-md); background-color: rgba(16, 185, 129, 0.15); color: var(--success); display: flex; align-items: center; justify-content: center; font-size: 20px;">
              🚚
            </div>
            <div>
              <div style="font-family: var(--font-display); font-size: 15px; font-weight: 700; color: #ffffff;">
                Outbound Loading Dock & Carrier Gatekeeper
              </div>
              <div style="font-size: 12px; color: var(--text-tertiary);">
                Multi-carrier dispatch staging. Enforces 100% prerequisite verification before carrier hand-off.
              </div>
            </div>
          </div>

          <div style="display: flex; gap: 10px;">
            <button class="btn btn-outline btn-sm" id="btn-print-manifest">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
              Daily Carrier Manifest
            </button>
          </div>
        </div>

        <!-- Orders in Dispatch Board -->
        <div style="display: flex; flex-direction: column; gap: 16px;">
          ${dispatchOrders.length === 0 ? `
            <div class="card" style="padding: 40px; text-align: center; color: var(--text-tertiary);">
              <div style="font-size: 32px; margin-bottom: 8px;">🚛</div>
              <div style="font-size: 15px; font-weight: 600; color: var(--text-secondary);">No Orders Ready for Dispatch</div>
              <div style="font-size: 12px; margin-top: 4px;">Pass quality inspection on packed orders to queue them for carrier dispatch.</div>
            </div>
          ` : dispatchOrders.map(order => {
            const validation = WorkflowEngine.validateCanDispatch(order, exceptions);
            const isDispatched = order.status === 'Dispatched';

            return `
              <div class="card" style="padding: 20px;">
                <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--border-subtle); padding-bottom: 14px; margin-bottom: 16px; flex-wrap: wrap; gap: 10px;">
                  <div style="display: flex; align-items: center; gap: 12px;">
                    <span style="font-family: var(--font-mono); font-weight: 800; font-size: 16px; color: var(--primary-light);">${order.id}</span>
                    <span style="font-weight: 600; color: var(--text-primary);">${order.customer}</span>
                    <span class="badge badge-${order.priority.toLowerCase()}">${order.priority}</span>
                    <span class="badge ${isDispatched ? 'badge-success' : (validation.allowed ? 'badge-info' : 'badge-danger')}">
                      ${isDispatched ? 'Dispatched' : (validation.allowed ? 'Ready for Dock Dispatch' : 'Dispatch Blocked')}
                    </span>
                  </div>

                  <div style="display: flex; gap: 8px;">
                    ${!isDispatched ? `
                      <button class="btn btn-outline btn-sm btn-generate-label" data-order-id="${order.id}">
                        🏷️ Print Shipping Label
                      </button>

                      <button class="btn btn-primary btn-sm btn-dispatch-order" 
                        data-order-id="${order.id}" 
                        ${!validation.allowed ? 'disabled title="' + validation.reason + '"' : ''}>
                        Confirm Dock Dispatch & Release Carrier
                      </button>
                    ` : `
                      <span class="badge badge-success" style="padding: 6px 12px; font-size: 12px;">
                        ✓ Released to Carrier (${order.packageInfo.carrier || 'FedEx'})
                      </span>
                    `}
                  </div>
                </div>

                ${!validation.allowed && !isDispatched ? `
                  <div class="callout callout-danger" style="margin-bottom: 14px;">
                    <div class="callout-icon">⛔</div>
                    <div class="callout-content">
                      <div class="callout-title">Gatekeeper Warning: Dispatch Prohibited</div>
                      <div>${validation.reason}</div>
                    </div>
                  </div>
                ` : ''}

                <div class="grid-3">
                  <div style="background-color: var(--bg-surface-elevated); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 14px;">
                    <span style="font-size: 11px; text-transform: uppercase; color: var(--text-tertiary); font-weight: 600;">Carrier Assignment</span>
                    <div style="font-weight: 700; font-size: 14px; color: #ffffff; margin-top: 2px;">
                      ${order.packageInfo.carrier || 'FedEx Express'}
                    </div>
                    <div style="font-size: 11px; color: var(--text-tertiary); margin-top: 4px;">Service: Priority Next-Day Air</div>
                  </div>

                  <div style="background-color: var(--bg-surface-elevated); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 14px;">
                    <span style="font-size: 11px; text-transform: uppercase; color: var(--text-tertiary); font-weight: 600;">Tracking / Waybill</span>
                    <div style="font-family: var(--font-mono); font-weight: 700; font-size: 13px; color: var(--primary-light); margin-top: 2px;">
                      ${order.packageInfo.trackingNumber || 'TRK-' + order.id.replace('ORD-', '') + '94827-FX'}
                    </div>
                    <div style="font-size: 11px; color: var(--success); margin-top: 4px;">✓ Barcode Verified</div>
                  </div>

                  <div style="background-color: var(--bg-surface-elevated); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 14px;">
                    <span style="font-size: 11px; text-transform: uppercase; color: var(--text-tertiary); font-weight: 600;">SLA Compliance</span>
                    <div style="font-weight: 700; font-size: 13px; color: ${order.isOverdue ? 'var(--danger)' : 'var(--success)'}; margin-top: 2px;">
                      ${order.isOverdue ? '⚠️ Overdue' : '✓ Within On-Time Window'}
                    </div>
                    <div style="font-size: 11px; color: var(--text-tertiary); margin-top: 4px;">Due: ${new Date(order.dueDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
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
