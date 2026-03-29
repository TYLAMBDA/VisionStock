export const OPEN_NOTIFICATIONS_EVENT = 'open-notifications';

export const openNotifications = () => {
  window.dispatchEvent(new CustomEvent(OPEN_NOTIFICATIONS_EVENT));
};
