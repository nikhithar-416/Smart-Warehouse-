/**
 * Modal & Drawer Manager Component
 */
export class Modal {
  static open(options) {
    const { title, subtitle = '', content, size = '', footer = '', onClose } = options;

    let backdrop = document.getElementById('global-modal-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'global-modal-backdrop';
      backdrop.className = 'modal-backdrop';
      document.body.appendChild(backdrop);
    }

    backdrop.innerHTML = `
      <div class="modal ${size ? `modal-${size}` : ''}">
        <div class="modal-header">
          <div class="modal-title-wrap">
            <div class="modal-title">${title}</div>
            ${subtitle ? `<div class="modal-subtitle">${subtitle}</div>` : ''}
          </div>
          <button class="modal-close-btn" id="modal-close-action" title="Close">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
        <div class="modal-body" id="modal-content-slot"></div>
        ${footer ? `<div class="modal-footer">${footer}</div>` : ''}
      </div>
    `;

    const slot = backdrop.querySelector('#modal-content-slot');
    if (typeof content === 'string') {
      slot.innerHTML = content;
    } else if (content instanceof HTMLElement) {
      slot.appendChild(content);
    }

    const close = () => {
      backdrop.classList.remove('active');
      setTimeout(() => {
        backdrop.innerHTML = '';
        if (onClose) onClose();
      }, 200);
    };

    backdrop.querySelector('#modal-close-action').addEventListener('click', close);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) close();
    });

    requestAnimationFrame(() => {
      backdrop.classList.add('active');
    });

    return { backdrop, close };
  }

  static close() {
    const backdrop = document.getElementById('global-modal-backdrop');
    if (backdrop) {
      backdrop.classList.remove('active');
      setTimeout(() => { backdrop.innerHTML = ''; }, 200);
    }
  }
}
