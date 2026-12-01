/** Set on <html> while a modal dialog of the page is open (TourDialog): the page behind it is locked and still. */
const MODAL_OPEN_ATTR = 'data-modal-open';

/* Several dialogs can be open at once (the module panel and the tour inside it): <html> keeps the attribute while any
   of them holds the lock, so closing the inner one never unlocks the page under the outer one. */
const owners = new Set<object>();

export function lockModal(owner: object) {
  owners.add(owner);
  document.documentElement.setAttribute(MODAL_OPEN_ATTR, '');
}

export function unlockModal(owner: object) {
  owners.delete(owner);
  if (owners.size === 0) document.documentElement.removeAttribute(MODAL_OPEN_ATTR);
}
