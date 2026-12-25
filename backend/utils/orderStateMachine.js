const VALID_ORDER_TRANSITIONS = {
  pending: ['confirmed', 'preparing', 'ready', 'delivered', 'completed', 'cancelled'],
  confirmed: ['preparing', 'ready', 'delivered', 'completed', 'cancelled'],
  preparing: ['ready', 'delivered', 'completed', 'cancelled'],
  ready: ['delivered', 'completed', 'cancelled'],
  delivered: ['completed'],
  completed: [],
  cancelled: []
};

function canTransitionOrderStatus(fromStatus, toStatus) {
  if (!toStatus || fromStatus === toStatus) return true;
  const allowed = VALID_ORDER_TRANSITIONS[fromStatus];
  if (!allowed) return false;
  return allowed.includes(toStatus);
}

module.exports = {
  VALID_ORDER_TRANSITIONS,
  canTransitionOrderStatus
};
