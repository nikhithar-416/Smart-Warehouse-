/**
 * Reusable Data Table Component with Sorting, Search, and Filtering
 */
export class DataTable {
  static render(options) {
    const { columns, data, id = 'table', emptyMessage = 'No records found.' } = options;

    if (!data || data.length === 0) {
      return `
        <div class="table-container" style="padding: 40px; text-align: center; color: var(--text-tertiary);">
          <div style="font-size: 28px; margin-bottom: 8px;">📦</div>
          <div style="font-size: 14px; font-weight: 600; color: var(--text-secondary);">${emptyMessage}</div>
        </div>
      `;
    }

    let html = `
      <div class="table-container">
        <table class="data-table" id="${id}">
          <thead>
            <tr>
              ${columns.map(col => `
                <th class="${col.sortable ? 'sortable' : ''}" style="${col.width ? `width: ${col.width};` : ''}" data-key="${col.key || ''}">
                  ${col.label}
                </th>
              `).join('')}
            </tr>
          </thead>
          <tbody>
            ${data.map(row => `
              <tr data-id="${row.id || row.sku || ''}">
                ${columns.map(col => `
                  <td>${col.render ? col.render(row) : (row[col.key] !== undefined ? row[col.key] : '')}</td>
                `).join('')}
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;

    return html;
  }
}
