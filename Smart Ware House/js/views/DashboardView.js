/**
 * Operations Command Center Dashboard View
 */
import { BottleneckEngine } from '../engine/BottleneckEngine.js';
import { DecisionEngine } from '../engine/DecisionEngine.js';

export class DashboardView {
  static render(state) {
    const { orders = [], inventory = [], exceptions = [] } = state;

    // Metrics Calculations
    const totalOrders = orders.length;
    const pendingOrders = orders.filter(o => o.status !== 'Dispatched' && o.status !== 'Cancelled').length;
    const criticalOrders = orders.filter(o => o.priority === 'Critical' && o.status !== 'Dispatched').length;
    const atRiskOrders = orders.filter(o => o.hoursUntilDue <= 3 && o.status !== 'Dispatched').length;
    
    const availableInventory = inventory.reduce((sum, i) => sum + i.availableQuantity, 0);
    const lowStockSKUs = inventory.filter(i => i.availableQuantity <= i.reorderThreshold && i.availableQuantity > 0).length;
    const outOfStockSKUs = inventory.filter(i => i.availableQuantity === 0).length;
    
    const pickingQueue = orders.filter(o => o.status === 'Picking' || o.pickingStatus === 'In Progress' || o.pickingStatus === 'Pending').length;
    const packingQueue = orders.filter(o => o.status === 'Packing' || o.packingStatus === 'In Progress').length;
    const readyForDispatch = orders.filter(o => o.status === 'Ready for Dispatch' || o.dispatchStatus === 'Ready').length;
    const activeExceptions = exceptions.filter(e => e.status !== 'Resolved').length;

    // Engines Telemetry
    const bottleneck = BottleneckEngine.detectBottlenecks(orders);
    const recommendations = DecisionEngine.generateRecommendations(state);
    const stageAnalysis = BottleneckEngine.analyzeStages(orders);

    return `
      <div class="dashboard-grid">
        
        <!-- Live Bottleneck Alert Banner if detected -->
        ${bottleneck ? `
          <div class="bottleneck-banner">
            <div class="bottleneck-left">
              <div class="bottleneck-icon-pulse">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
              </div>
              <div class="bottleneck-details">
                <div class="bottleneck-title">
                  Operational Bottleneck Detected: ${bottleneck.zone} (${bottleneck.stage} Stage)
                  <span class="badge badge-critical" style="margin-left: 8px;">High Impact</span>
                </div>
                <div class="bottleneck-desc">
                  ${bottleneck.description} Average queue dwell time elevated to 18.5 mins (+45% above standard SLA threshold).
                </div>
              </div>
            </div>
            <div style="display: flex; gap: 8px;">
              <button class="btn btn-danger btn-sm" id="btn-dashboard-resolve-bottleneck" data-zone="${bottleneck.zone}">
                Rebalance Operators
              </button>
            </div>
          </div>
        ` : ''}

        <!-- Top Operations KPI Cards Grid -->
        <div class="grid-kpi">
          <div class="kpi-card" data-nav="orders">
            <div class="kpi-top">
              <span class="kpi-label">Active Orders</span>
              <div class="kpi-icon-wrap" style="color: var(--primary-light);">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
              </div>
            </div>
            <div class="kpi-value">${pendingOrders} <span style="font-size: 14px; font-weight: 500; color: var(--text-tertiary);">/ ${totalOrders}</span></div>
            <div class="kpi-bottom">
              <span class="kpi-trend positive">↑ +12%</span> today's intake
            </div>
          </div>

          <div class="kpi-card" data-nav="orders">
            <div class="kpi-top">
              <span class="kpi-label">Critical Priority</span>
              <div class="kpi-icon-wrap" style="color: var(--critical);">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
              </div>
            </div>
            <div class="kpi-value" style="color: var(--critical);">${criticalOrders}</div>
            <div class="kpi-bottom">
              <span class="kpi-trend negative">${atRiskOrders} at risk</span> of SLA breach
            </div>
          </div>

          <div class="kpi-card" data-nav="inventory">
            <div class="kpi-top">
              <span class="kpi-label">Available Inventory</span>
              <div class="kpi-icon-wrap" style="color: var(--success);">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path></svg>
              </div>
            </div>
            <div class="kpi-value">${availableInventory.toLocaleString()} <span style="font-size: 13px; font-weight: 500; color: var(--text-tertiary);">units</span></div>
            <div class="kpi-bottom">
              <span class="badge badge-warning" style="font-size: 10px;">${lowStockSKUs} Low Stock</span>
              <span class="badge badge-danger" style="font-size: 10px;">${outOfStockSKUs} Stockout</span>
            </div>
          </div>

          <div class="kpi-card" data-nav="picking">
            <div class="kpi-top">
              <span class="kpi-label">Picking Queue</span>
              <div class="kpi-icon-wrap" style="color: var(--accent-cyan);">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"></path></svg>
              </div>
            </div>
            <div class="kpi-value">${pickingQueue}</div>
            <div class="kpi-bottom">
              <span class="badge badge-danger" style="font-size: 10px;">Zone B Peak</span>
            </div>
          </div>

          <div class="kpi-card" data-nav="dispatch">
            <div class="kpi-top">
              <span class="kpi-label">Ready for Dispatch</span>
              <div class="kpi-icon-wrap" style="color: var(--success);">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon></svg>
              </div>
            </div>
            <div class="kpi-value">${readyForDispatch}</div>
            <div class="kpi-bottom">
              <span class="kpi-trend positive">✓ 100%</span> passed QC gate
            </div>
          </div>

          <div class="kpi-card" data-nav="exceptions">
            <div class="kpi-top">
              <span class="kpi-label">Active Exceptions</span>
              <div class="kpi-icon-wrap" style="color: var(--danger);">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
              </div>
            </div>
            <div class="kpi-value" style="color: ${activeExceptions > 0 ? 'var(--danger)' : 'var(--text-primary)'};">${activeExceptions}</div>
            <div class="kpi-bottom">
              <span style="color: var(--text-tertiary); font-size: 11px;">Action Required</span>
            </div>
          </div>
        </div>

        <!-- Prominent Smart Recommendations Feed -->
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color: var(--primary-light);"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
                Autonomous Decision Engine: Smart Recommendations
              </div>
              <div class="card-description">
                Continuous algorithmic telemetry analyzing competing order allocations, inventory thresholds, and warehouse choke points.
              </div>
            </div>
            <span class="badge badge-info">${recommendations.length} Active Directives</span>
          </div>

          <div class="recommendations-container">
            ${recommendations.length === 0 ? `
              <div style="padding: 24px; text-align: center; color: var(--text-tertiary);">
                ✓ All warehouse operations are running within nominal parameters. No critical exceptions detected.
              </div>
            ` : recommendations.map(rec => `
              <div class="recommendation-card priority-${rec.priority.toLowerCase()}">
                <div class="rec-main">
                  <div class="rec-icon" style="background: rgba(99, 102, 241, 0.15); color: var(--primary-light);">
                    ${rec.type === 'shortage' ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>' :
                      rec.type === 'bottleneck' ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path></svg>' :
                      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path></svg>'}
                  </div>
                  <div class="rec-body">
                    <div class="rec-header-line">
                      <span class="rec-title">${rec.title}</span>
                      <span class="badge badge-${rec.priority.toLowerCase()}">${rec.priority} Priority</span>
                    </div>

                    <div class="rec-breakdown">
                      <div class="rec-item-block">
                        <span class="rec-item-label">Problem Detected</span>
                        <span class="rec-item-text">${rec.problem}</span>
                      </div>
                      <div class="rec-item-block">
                        <span class="rec-item-label">Operational Impact</span>
                        <span class="rec-item-text">${rec.impact}</span>
                      </div>
                      <div class="rec-item-block">
                        <span class="rec-item-label">Engine Recommended Action</span>
                        <span class="rec-item-text highlight">${rec.recommendedAction}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="rec-actions">
                  <button class="btn btn-primary btn-sm btn-execute-rec" 
                    data-rec-id="${rec.id}" 
                    data-action-type="${rec.actionType}" 
                    data-payload='${JSON.stringify(rec.actionPayload || {})}'>
                    ${rec.actionLabel}
                  </button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Charts Grid -->
        <div class="grid-2">
          
          <!-- Chart 1: Orders by Status & Priority -->
          <div class="chart-card">
            <div class="chart-header">
              <div class="chart-title-wrap">
                <div class="card-title">Fulfillment Pipeline Distribution</div>
                <div class="card-description">Real-time volume by execution stage</div>
              </div>
            </div>
            <div class="chart-canvas-wrap">
              <canvas id="chart-pipeline-stages"></canvas>
            </div>
          </div>

          <!-- Chart 2: Warehouse Stage Workload Meters -->
          <div class="chart-card">
            <div class="chart-header">
              <div class="chart-title-wrap">
                <div class="card-title">Zone Workload & Bottleneck Radar</div>
                <div class="card-description">Active picking density by warehouse quadrant</div>
              </div>
            </div>
            <div class="chart-canvas-wrap">
              <canvas id="chart-zone-workload"></canvas>
            </div>
          </div>

        </div>

      </div>
    `;
  }

  static initCharts(state) {
    if (typeof Chart === 'undefined') return;

    // 1. Pipeline Stages Chart
    const ctx1 = document.getElementById('chart-pipeline-stages');
    if (ctx1) {
      const orders = state.orders;
      const counts = {
        'Created': orders.filter(o => o.status === 'Created' || o.status === 'Waiting for Stock').length,
        'Picking': orders.filter(o => o.status === 'Picking').length,
        'Packing': orders.filter(o => o.status === 'Packing').length,
        'Quality Check': orders.filter(o => o.status === 'Quality Check').length,
        'Ready for Dispatch': orders.filter(o => o.status === 'Ready for Dispatch').length,
        'Dispatched': orders.filter(o => o.status === 'Dispatched').length
      };

      new Chart(ctx1, {
        type: 'bar',
        data: {
          labels: Object.keys(counts),
          datasets: [{
            label: 'Orders',
            data: Object.values(counts),
            backgroundColor: [
              'rgba(148, 163, 184, 0.6)',
              'rgba(59, 130, 246, 0.7)',
              'rgba(139, 92, 246, 0.7)',
              'rgba(245, 158, 11, 0.7)',
              'rgba(16, 185, 129, 0.7)',
              'rgba(16, 185, 129, 0.4)'
            ],
            borderColor: [
              '#94a3b8',
              '#3b82f6',
              '#8b5cf6',
              '#f59e0b',
              '#10b981',
              '#059669'
            ],
            borderWidth: 1,
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: { precision: 0, color: '#94a3b8' },
              grid: { color: 'rgba(255, 255, 255, 0.05)' }
            },
            x: {
              ticks: { color: '#94a3b8' },
              grid: { display: false }
            }
          }
        }
      });
    }

    // 2. Zone Workload Chart
    const ctx2 = document.getElementById('chart-zone-workload');
    if (ctx2) {
      const stageAnalysis = BottleneckEngine.analyzeStages(state.orders);
      const zones = stageAnalysis.zoneCounts;

      new Chart(ctx2, {
        type: 'doughnut',
        data: {
          labels: ['Zone A (Electronics)', 'Zone B (Robotics & Sensors)', 'Zone C (Motors & Hydraulics)', 'Zone D (Accessories)'],
          datasets: [{
            data: [zones['Zone A'], zones['Zone B'], zones['Zone C'], zones['Zone D']],
            backgroundColor: [
              'rgba(59, 130, 246, 0.8)',
              'rgba(236, 72, 153, 0.8)',
              'rgba(234, 179, 8, 0.8)',
              'rgba(16, 185, 129, 0.8)'
            ],
            borderColor: '#0f172a',
            borderWidth: 2
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'right',
              labels: { color: '#94a3b8', font: { size: 11 } }
            }
          }
        }
      });
    }
  }
}
