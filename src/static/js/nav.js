// The mobile menu is a popover, which works without this script. This only tidies two cases:
// tabbing past the last menu item, and widening the window to the desktop layout while it's open.
const menu = document.getElementById("site-menu");

if (menu?.hidePopover) {
  const close = () => menu.matches(":popover-open") && menu.hidePopover();

  menu.addEventListener("focusout", ({ relatedTarget }) => {
    if (relatedTarget && !menu.contains(relatedTarget) && !relatedTarget.closest("[popovertarget]")) close();
  });

  matchMedia("(min-width: 62rem)") // $desktop in styles.scss.addEventListener("change", (event) => event.matches && close());
}
