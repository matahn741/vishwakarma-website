# Manual QA checklist

## Login and sessions
- [ ] Verify correct staff, manager, and super admin credentials; reject customer accounts and wrong passwords with clear messages.
- [ ] Test remember me, access-token expiry, refresh-token rotation, logout revocation, and a revoked/expired session.
- [ ] On a supported device, enable fingerprint/Face ID after first login and confirm cancel/failure keeps orders locked.
- [ ] Confirm staff cannot update silver rates or confirm bank transfers; Manager can, Customer cannot use any mobile endpoint.

## Orders and operations
- [ ] Place a Razorpay test order and confirm one high-priority push arrives to every registered staff device and opens that order.
- [ ] Confirm the orders list shows all requested tabs, search matches order number and phone, and pull-to-refresh updates data.
- [ ] Verify detail shows correct address, call/WhatsApp/Maps links, items, weight, purity, size, price breakdown, payment method/status, and status timeline.
- [ ] Progress a paid order through Processing → Quality check → Packed → Shipped; require courier and AWB and verify audit/email/tracking.
- [ ] Test NEFT reference display, confirm and reject actions, duplicate submissions, and confirmation prompts.
- [ ] Update 999/925 rates and verify the last ten history records and admin audit log.
- [ ] Verify the dashboard counters, role-sensitive sales/stock values, and unread new-order badge.

## Offline, notifications, and languages
- [ ] Load order lists, disable network, confirm cached data and Offline banner remain visible, and confirm all writes are disabled.
- [ ] Reconnect and verify query refresh, then test timeout, wrong password, expired token, and server error messages.
- [ ] Test foreground/background/closed-app push delivery, tap navigation, sound/channel importance, and optional 10-minute reminder cancellation after orders are handled.
- [ ] Switch English/Hindi and verify all screen labels, errors, and status actions.
- [ ] Test Android small and large screens, accessibility font scaling, 44px+ actions, and iOS simulator layout.
