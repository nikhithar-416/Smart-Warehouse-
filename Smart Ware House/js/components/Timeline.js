/**
 * Order Fulfillment Timeline Visualizer Component
 */
export class Timeline {
  static renderHorizontalStepper(order) {
    const stages = [
      { id: 'created', label: 'Order Created', key: 'Created' },
      { id: 'priority', label: 'Priority Calculated', key: 'Priority Calculated' },
      { id: 'allocated', label: 'Stock Allocated', key: 'Stock Allocated' },
      { id: 'picking', label: 'Picking', key: 'Picking' },
      { id: 'packing', label: 'Packing', key: 'Packing' },
      { id: 'qc', label: 'Quality Check', key: 'Quality Check' },
      { id: 'dispatch', label: 'Dispatch', key: 'Dispatched' }
    ];

    const stageOrder = ['Created', 'Priority Calculated', 'Stock Allocated', 'Picking', 'Packing', 'Quality Check', 'Ready for Dispatch', 'Dispatched'];
    
    // Determine current index
    let currentIdx = stageOrder.indexOf(order.status);
    if (order.status === 'Ready for Dispatch') currentIdx = 5; // right at QC completed
    if (currentIdx === -1) currentIdx = 0;

    let html = `<div class="stepper-horizontal">`;

    stages.forEach((st, idx) => {
      let statusClass = '';
      let circleContent = idx + 1;

      if (idx < currentIdx || order.status === 'Dispatched') {
        statusClass = 'completed';
        circleContent = '✓';
      } else if (idx === currentIdx) {
        statusClass = 'current';
        if (order.qualityStatus === 'Failed' || order.qualityStatus === 'Damaged' || order.pickingStatus === 'Exception') {
          statusClass = 'failed';
          circleContent = '!';
        }
      }

      html += `
        <div class="stepper-step ${statusClass}">
          <div class="step-circle">${circleContent}</div>
          <div class="step-label">${st.label}</div>
        </div>
      `;
    });

    html += `</div>`;
    return html;
  }

  static renderEventLog(events = []) {
    if (!events || events.length === 0) {
      return `<div style="color: var(--text-tertiary); font-size: 12px; padding: 10px;">No timeline events recorded.</div>`;
    }

    let html = `<div style="display: flex; flex-direction: column; gap: 12px; border-left: 2px solid var(--border-subtle); margin-left: 12px; padding-left: 16px;">`;

    events.forEach(evt => {
      const timeStr = new Date(evt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const dateStr = new Date(evt.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' });

      html += `
        <div style="display: flex; flex-direction: column; gap: 2px; position: relative;">
          <div style="position: absolute; left: -22px; top: 4px; width: 10px; height: 10px; border-radius: 50%; background-color: var(--primary-light); border: 2px solid var(--bg-surface);"></div>
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;">
            <div style="font-size: 13px; font-weight: 700; color: var(--text-primary);">${evt.stage}</div>
            <div style="font-size: 11px; color: var(--text-tertiary);">${dateStr} ${timeStr}</div>
          </div>
          <div style="font-size: 12px; color: var(--text-secondary); line-height: 1.4;">${evt.details || ''}</div>
          ${evt.actor ? `<div style="font-size: 11px; color: var(--text-tertiary);">By: <span style="color: var(--primary-light);">${evt.actor}</span></div>` : ''}
        </div>
      `;
    });

    html += `</div>`;
    return html;
  }
}
