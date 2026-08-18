/**
 * Exception Resolution Center View
 * Implements the core principle: Exception -> Decision -> Resolution
 */
export class ExceptionsView {
  static render(state) {
    const { exceptions = [] } = state;

    const openList = exceptions.filter(e => e.status === 'Open' || e.status === 'Action Required');
    const investigatingList = exceptions.filter(e => e.status === 'Investigating');
    const resolvedList = exceptions.filter(e => e.status === 'Resolved');

    return `
      <div style="display: flex; flex-direction: column; gap: 20px;">
        
        <!-- Header Banner -->
        <div class="card" style="background: linear-gradient(135deg, rgba(239, 68, 68, 0.08) 0%, rgba(15, 23, 42, 0.9) 100%);">
          <div class="card-header">
            <div>
              <div class="card-title">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color: var(--danger);"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                Autonomous Exception Resolution Hub
              </div>
              <div class="card-description">
                Exception → Decision → Resolution. Algorithmic root-cause diagnostics with one-click operational recovery pathways.
              </div>
            </div>

            <button class="btn btn-primary btn-sm" id="btn-create-manual-exception">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              Log New Exception
            </button>
          </div>
        </div>

        <!-- Exception Kanban / Pipeline View -->
        <div class="exception-kanban">
          
          <!-- Column 1: Action Required / Open -->
          <div class="kanban-col">
            <div class="kanban-col-header">
              <div style="display: flex; align-items: center; gap: 8px;">
                <span class="status-dot" style="background-color: var(--danger);"></span>
                <span>Action Required (${openList.length})</span>
              </div>
              <span class="badge badge-critical" style="font-size: 10px;">High Priority</span>
            </div>

            <div class="kanban-col-body">
              ${openList.length === 0 ? `
                <div style="padding: 24px; text-align: center; color: var(--text-tertiary); font-size: 12px;">
                  ✓ No unhandled exceptions requiring immediate action.
                </div>
              ` : openList.map(exc => `
                <div class="exception-card severity-${exc.severity.toLowerCase()}" data-id="${exc.id}">
                  <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                    <span style="font-family: var(--font-mono); font-weight: 700; font-size: 12px; color: var(--primary-light);">${exc.id}</span>
                    <span class="badge badge-${exc.severity.toLowerCase()}">${exc.severity}</span>
                  </div>

                  <div style="font-weight: 700; font-size: 13.5px; color: #ffffff;">${exc.type}</div>
                  <div style="font-size: 12px; color: var(--text-secondary); line-height: 1.35;">${exc.description}</div>

                  ${exc.orderId ? `
                    <div style="font-size: 11px; color: var(--text-tertiary);">
                      Linked Order: <strong style="color: var(--primary-light);">${exc.orderId}</strong>
                    </div>
                  ` : ''}

                  <!-- Recommended Action Box -->
                  <div style="background: rgba(0,0,0,0.25); border-left: 2px solid var(--warning); padding: 8px 10px; border-radius: var(--radius-xs); font-size: 11.5px; color: #fde68a;">
                    <strong>Decision Action:</strong> ${exc.recommendedAction}
                  </div>

                  <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--border-subtle); padding-top: 8px; margin-top: 4px;">
                    <span style="font-size: 10.5px; color: var(--text-tertiary);">${new Date(exc.detectedTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    <button class="btn btn-primary btn-sm btn-resolve-exception" data-id="${exc.id}" style="padding: 4px 10px; font-size: 11px;">
                      Resolve Issue
                    </button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Column 2: Under Investigation -->
          <div class="kanban-col">
            <div class="kanban-col-header">
              <div style="display: flex; align-items: center; gap: 8px;">
                <span class="status-dot" style="background-color: var(--warning);"></span>
                <span>Investigating (${investigatingList.length})</span>
              </div>
            </div>

            <div class="kanban-col-body">
              ${investigatingList.length === 0 ? `
                <div style="padding: 24px; text-align: center; color: var(--text-tertiary); font-size: 12px;">
                  No exceptions currently in investigation stage.
                </div>
              ` : investigatingList.map(exc => `
                <div class="exception-card severity-${exc.severity.toLowerCase()}" data-id="${exc.id}">
                  <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                    <span style="font-family: var(--font-mono); font-weight: 700; font-size: 12px; color: var(--primary-light);">${exc.id}</span>
                    <span class="badge badge-warning">Investigating</span>
                  </div>

                  <div style="font-weight: 700; font-size: 13.5px; color: #ffffff;">${exc.type}</div>
                  <div style="font-size: 12px; color: var(--text-secondary); line-height: 1.35;">${exc.description}</div>

                  <div style="display: flex; justify-content: flex-end; border-top: 1px solid var(--border-subtle); padding-top: 8px; margin-top: 4px;">
                    <button class="btn btn-secondary btn-sm btn-resolve-exception" data-id="${exc.id}" style="padding: 4px 10px; font-size: 11px;">
                      Apply Resolution
                    </button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Column 3: Resolved & Logged -->
          <div class="kanban-col">
            <div class="kanban-col-header">
              <div style="display: flex; align-items: center; gap: 8px;">
                <span class="status-dot" style="background-color: var(--success);"></span>
                <span>Resolved (${resolvedList.length})</span>
              </div>
            </div>

            <div class="kanban-col-body">
              ${resolvedList.length === 0 ? `
                <div style="padding: 24px; text-align: center; color: var(--text-tertiary); font-size: 12px;">
                  No historical resolved exceptions.
                </div>
              ` : resolvedList.map(exc => `
                <div class="exception-card" style="opacity: 0.85; border-left: 3px solid var(--success);" data-id="${exc.id}">
                  <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                    <span style="font-family: var(--font-mono); font-weight: 700; font-size: 12px; color: var(--text-tertiary);">${exc.id}</span>
                    <span class="badge badge-success">✓ Resolved</span>
                  </div>

                  <div style="font-weight: 600; font-size: 13px; color: var(--text-secondary);">${exc.type}</div>
                  <div style="font-size: 11.5px; color: var(--text-tertiary); line-height: 1.35;">${exc.resolution || exc.description}</div>

                  <div style="font-size: 10.5px; color: var(--text-tertiary); margin-top: 4px;">
                    Resolved: ${exc.resolvedTime ? new Date(exc.resolvedTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'System Action'}
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

        </div>

      </div>
    `;
  }
}
