/**
 * Smart Recommendation Data Model
 */
export class Recommendation {
  constructor(data) {
    this.id = data.id || `REC-${Math.floor(100 + Math.random() * 900)}`;
    this.type = data.type; // 'shortage' | 'replenishment' | 'bottleneck' | 'sla_risk' | 'qc_failure'
    this.title = data.title;
    this.problem = data.problem;
    this.impact = data.impact;
    this.recommendedAction = data.recommendedAction;
    this.priority = data.priority || 'Medium'; // 'Critical' | 'High' | 'Medium' | 'Low'
    this.actionLabel = data.actionLabel || 'Apply Resolution';
    this.actionPayload = data.actionPayload || {};
  }
}
