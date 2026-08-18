/**
 * Smart Order Prioritization Engine
 * Deterministic multi-factor scoring with clear explainability.
 */
export class PriorityEngine {
  /**
   * Calculates priority score, level, and transparent reason list for an order.
   * @param {Object} order
   * @returns {{ level: string, score: number, reasons: string[] }}
   */
  static calculatePriority(order) {
    let score = 0;
    const reasons = [];

    // 1. SLA Urgency / Due Date Analysis
    const now = Date.now();
    const dueDate = new Date(order.dueDate).getTime();
    const hoursRemaining = (dueDate - now) / 3600000;

    if (hoursRemaining < 0) {
      score += 45;
      reasons.push(`Order is overdue by ${Math.abs(Math.round(hoursRemaining))} hours (+45 pts)`);
    } else if (hoursRemaining <= 4) {
      score += 40;
      reasons.push(`Dispatch deadline is within ${Math.max(1, Math.round(hoursRemaining))} hours (+40 pts)`);
    } else if (hoursRemaining <= 8) {
      score += 30;
      reasons.push(`Dispatch deadline is within 8 hours (+30 pts)`);
    } else if (hoursRemaining <= 24) {
      score += 20;
      reasons.push(`Standard SLA Due within 24 hours (+20 pts)`);
    } else {
      score += 5;
      reasons.push(`Extended SLA window (> 24 hours) (+5 pts)`);
    }

    // 2. Customer Tier Factor
    if (order.customerTier === 'VIP Enterprise') {
      score += 25;
      reasons.push(`VIP Enterprise Customer Tier (+25 pts)`);
    } else if (order.customerTier === 'Premium') {
      score += 15;
      reasons.push(`Premium Customer Tier (+15 pts)`);
    } else {
      score += 5;
      reasons.push(`Standard Customer Tier (+5 pts)`);
    }

    // 3. Order Value Factor
    const val = Number(order.orderValue || 0);
    if (val >= 4000) {
      score += 15;
      reasons.push(`High Value Tier: $${val.toLocaleString()} (+15 pts)`);
    } else if (val >= 1000) {
      score += 10;
      reasons.push(`Medium Value Tier: $${val.toLocaleString()} (+10 pts)`);
    } else {
      score += 5;
      reasons.push(`Standard Value Tier: $${val.toLocaleString()} (+5 pts)`);
    }

    // 4. Delay / Exception Factor
    if (order.activeExceptions && order.activeExceptions.length > 0) {
      score += 15;
      reasons.push(`Active operational exception requires priority resolution (+15 pts)`);
    }

    // Determine Level
    let level = 'Low';
    if (score >= 80) {
      level = 'Critical';
    } else if (score >= 60) {
      level = 'High';
    } else if (score >= 40) {
      level = 'Medium';
    } else {
      level = 'Low';
    }

    return {
      level,
      score: Math.min(100, score),
      reasons
    };
  }
}
