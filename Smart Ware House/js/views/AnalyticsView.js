/**
 * Fulfillment & Stage Analytics View
 */
export class AnalyticsView {
  static render(state) {
    const { orders = [], inventory = [], exceptions = [] } = state;

    const total = orders.length;
    const completed = orders.filter(o => o.status === 'Dispatched').length;
    const onTime = orders.filter(o => o.status === 'Dispatched' && !o.isOverdue).length;
    const slaCompliance = completed > 0 ? Math.round((onTime / completed) * 100) : 96;

    const totalStock = inventory.reduce((sum, i) => sum + i.availableQuantity + i.reservedQuantity, 0);
    const reservedStock = inventory.reduce((sum, i) => sum + i.reservedQuantity, 0);
    const utilizationRate = totalStock > 0 ? Math.round((reservedStock / totalStock) * 100) : 24;

    return `
      <div style="display: flex; flex-direction: column; gap: 24px;">
        
        <!-- Key Performance Metrics Grid -->
        <div class="grid-kpi">
          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">On-Time SLA Rate</span>
              <div class="kpi-icon-wrap" style="color: var(--success);">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
              </div>
            </div>
            <div class="kpi-value" style="color: var(--success);">${slaCompliance}%</div>
            <div class="kpi-bottom"><span class="kpi-trend positive">↑ +2.4%</span> vs last week</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Avg Fulfillment Cycle</span>
              <div class="kpi-icon-wrap" style="color: var(--primary-light);">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
              </div>
            </div>
            <div class="kpi-value">42.5 <span style="font-size: 13px; font-weight: 500; color: var(--text-tertiary);">mins</span></div>
            <div class="kpi-bottom"><span class="kpi-trend positive">↓ -8.2 mins</span> optimization</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Inventory Utilization</span>
              <div class="kpi-icon-wrap" style="color: var(--accent-cyan);">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path></svg>
              </div>
            </div>
            <div class="kpi-value">${utilizationRate}%</div>
            <div class="kpi-bottom">Active reservation pool</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Exception Resolution Rate</span>
              <div class="kpi-icon-wrap" style="color: var(--warning);">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path></svg>
              </div>
            </div>
            <div class="kpi-value">91.3%</div>
            <div class="kpi-bottom">Auto-decision recovery</div>
          </div>
        </div>

        <!-- 4 Analytics Charts Grid -->
        <div class="grid-2">
          
          <!-- Chart 1: Stage Cycle Time Breakdown -->
          <div class="chart-card">
            <div class="chart-header">
              <div class="chart-title-wrap">
                <div class="card-title">Stage Cycle Times (Minutes per Order)</div>
                <div class="card-description">Target SLA vs Actual Average Duration</div>
              </div>
            </div>
            <div class="chart-canvas-wrap">
              <canvas id="chart-analytics-cycletimes"></canvas>
            </div>
          </div>

          <!-- Chart 2: Exception Root Causes Breakdown -->
          <div class="chart-card">
            <div class="chart-header">
              <div class="chart-title-wrap">
                <div class="card-title">Exception Frequency by Root Cause</div>
                <div class="card-description">Operational incidents breakdown</div>
              </div>
            </div>
            <div class="chart-canvas-wrap">
              <canvas id="chart-analytics-exceptions"></canvas>
            </div>
          </div>

          <!-- Chart 3: Stock Health Distribution -->
          <div class="chart-card">
            <div class="chart-header">
              <div class="chart-title-wrap">
                <div class="card-title">Inventory Health & Threshold Adherence</div>
                <div class="card-description">Live SKU catalog distribution</div>
              </div>
            </div>
            <div class="chart-canvas-wrap">
              <canvas id="chart-analytics-stockhealth"></canvas>
            </div>
          </div>

          <!-- Chart 4: Daily Order Throughput & SLA -->
          <div class="chart-card">
            <div class="chart-header">
              <div class="chart-title-wrap">
                <div class="card-title">Daily Fulfillment Velocity</div>
                <div class="card-description">7-day rolling order completions</div>
              </div>
            </div>
            <div class="chart-canvas-wrap">
              <canvas id="chart-analytics-velocity"></canvas>
            </div>
          </div>

        </div>

      </div>
    `;
  }

  static initCharts(state) {
    if (typeof Chart === 'undefined') return;

    // 1. Stage Cycle Times
    const ctx1 = document.getElementById('chart-analytics-cycletimes');
    if (ctx1) {
      new Chart(ctx1, {
        type: 'bar',
        data: {
          labels: ['Priority Scoring', 'Stock Allocation', 'Picking Wave', 'Packing Box', 'Quality Check', 'Dock Dispatch'],
          datasets: [
            {
              label: 'Actual (Mins)',
              data: [1.2, 3.4, 18.5, 12.0, 8.5, 6.0],
              backgroundColor: 'rgba(99, 102, 241, 0.7)',
              borderRadius: 4
            },
            {
              label: 'Target SLA (Mins)',
              data: [1.0, 2.0, 12.0, 10.0, 5.0, 5.0],
              backgroundColor: 'rgba(148, 163, 184, 0.3)',
              borderRadius: 4
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'top', labels: { color: '#94a3b8' } }
          },
          scales: {
            y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255, 255, 255, 0.05)' } },
            x: { ticks: { color: '#94a3b8' }, grid: { display: false } }
          }
        }
      });
    }

    // 2. Exceptions Breakdown
    const ctx2 = document.getElementById('chart-analytics-exceptions');
    if (ctx2) {
      new Chart(ctx2, {
        type: 'pie',
        data: {
          labels: ['Insufficient Inventory', 'Damaged in Staging', 'Picking Delay / Queue', 'QC Failure', 'Missing Bin Count'],
          datasets: [{
            data: [38, 24, 20, 12, 6],
            backgroundColor: [
              'rgba(239, 68, 68, 0.8)',
              'rgba(245, 158, 11, 0.8)',
              'rgba(59, 130, 246, 0.8)',
              'rgba(139, 92, 246, 0.8)',
              'rgba(148, 163, 184, 0.8)'
            ],
            borderColor: '#0f172a',
            borderWidth: 2
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'right', labels: { color: '#94a3b8', font: { size: 11 } } }
          }
        }
      });
    }

    // 3. Stock Health Distribution
    const ctx3 = document.getElementById('chart-analytics-stockhealth');
    if (ctx3) {
      const inv = state.inventory;
      const healthy = inv.filter(i => i.status === 'Healthy').length;
      const low = inv.filter(i => i.status === 'Low Stock').length;
      const out = inv.filter(i => i.status === 'Out of Stock').length;
      const damaged = inv.filter(i => i.damagedQuantity > 0).length;

      new Chart(ctx3, {
        type: 'doughnut',
        data: {
          labels: ['Healthy (> Threshold)', 'Low Stock (<= Threshold)', 'Critical Stockout (0 Units)', 'Quarantined / Damaged'],
          datasets: [{
            data: [healthy, low, out, damaged],
            backgroundColor: [
              'rgba(16, 185, 129, 0.8)',
              'rgba(245, 158, 11, 0.8)',
              'rgba(239, 68, 68, 0.8)',
              'rgba(244, 63, 94, 0.8)'
            ],
            borderColor: '#0f172a',
            borderWidth: 2
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'right', labels: { color: '#94a3b8', font: { size: 11 } } }
          }
        }
      });
    }

    // 4. Daily Velocity
    const ctx4 = document.getElementById('chart-analytics-velocity');
    if (ctx4) {
      new Chart(ctx4, {
        type: 'line',
        data: {
          labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Today'],
          datasets: [{
            label: 'Orders Dispatched',
            data: [18, 24, 29, 22, 35, 19, 28],
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            fill: true,
            tension: 0.3,
            borderWidth: 2.5
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255, 255, 255, 0.05)' } },
            x: { ticks: { color: '#94a3b8' }, grid: { display: false } }
          }
        }
      });
    }
  }
}
