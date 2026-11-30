// Custom site scripts that were added in Divi's theme options / page code modules
// on the original site, ported from jQuery to native JavaScript.
import { fadeIn, fadeOut, slideUp } from './anim';

const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

// "Request An Appointment" buttons open the footer popup form (#kbs-appointment-form).
export function initAppointmentPopup() {
  const popup = document.getElementById('kbs-appointment-form');
  $$('.kbs-popup-box > .et_pb_column').forEach((col) => {
    if (!col.querySelector(':scope > .close')) {
      const close = document.createElement('div');
      close.className = 'close';
      col.appendChild(close);
    }
  });
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('.kbs_tag_form');
    if (trigger) {
      e.preventDefault();
      e.stopPropagation();
      if (popup) fadeIn(popup);
      return;
    }
    const close = e.target.closest('.kbs-popup-box .close');
    if (close) {
      fadeOut(close.closest('.kbs-popup-box'));
      return;
    }
    // Clicks outside the popup's form column close it. The date/time picker is
    // appended to <body>, so clicks inside it are treated as part of the form.
    if (!e.target.closest('.kbs-popup-box .et_pb_column') && !e.target.closest('.xdsoft_datetimepicker')) {
      $$('.kbs-popup-box').forEach((p) => fadeOut(p));
    }
  }, true);

  // Clicking anywhere outside the open mobile menu closes it (custom theme script).
  document.addEventListener('click', (e) => {
    if (e.target.closest('#mobile_menu1')) return;
    if (e.target.closest('.et_pb_menu_0_tb_header .mobile_menu_bar')) return;
    const nav = document.querySelector('#mobile_menu1')?.parentElement;
    if (nav && nav.classList.contains('opened')) {
      nav.classList.remove('opened');
      nav.classList.add('closed');
      slideUp(document.getElementById('mobile_menu1'), 500);
    }
  });
}

// Sub-menu toggles (".open-sub") added to the header mobile menu one second after load.
export function initMobileSubmenus() {
  setTimeout(() => {
    $$('#mobile_menu1 li.menu-item-has-children').forEach((li) => {
      if (li.querySelector(':scope > .open-sub')) return;
      const s = document.createElement('span');
      s.className = 'open-sub';
      li.insertBefore(s, li.firstChild);
    });
  }, 1000);
  document.addEventListener('click', (e) => {
    const s = e.target.closest('.open-sub');
    if (!s) return;
    e.preventDefault();
    s.parentElement.classList.toggle('open');
  });
}

// Home/contact "locations" accordion switches the visible Google map.
export function initLocationMaps() {
  const map = { 10: 'albuquerque', 11: 'bernalillo', 12: 'chaparral' };
  Object.entries(map).forEach(([n, id]) => {
    $$(`#kbs-locations-acc .et_pb_accordion_item_${n}`).forEach((item) => {
      item.addEventListener('click', () => {
        $$('.kbs-map.active').forEach((m) => m.classList.remove('active'));
        $$(`#${id}.kbs-map`).forEach((m) => m.classList.add('active'));
      });
    });
  });
}

// Home page: services carousel pagination bullets show service names ("tabs").
export function initServiceBulletLabels() {
  if (!document.body.classList.contains('home')) return;
  const labels = ['Teeth Whitening', 'Dental Implants', 'Pediatric Dentistry', 'Dental Veneers', 'General Dentistry', 'Sedation Dentistry'];
  $$('.swiper-pagination-bullets .swiper-pagination-bullet').forEach((b, i) => {
    if (labels[i]) b.textContent = labels[i];
  });
}
