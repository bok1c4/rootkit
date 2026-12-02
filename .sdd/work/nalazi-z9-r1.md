1. (Important) agent.css missing the closing empty REFLEKSIJA comment.
2. (Important) Focus return: opener may be <body> or a dead/disabled element → fall back to #sudo-dugme; restore also when focus is on body (Escape while waiting).
3. (Important, confirmed in browser) At 900 px the open panel covered almost the whole page; panel ≤ ~400 px and content offset at every width; no horizontal scroll at 900.
4. (Controller) After login via the panel's „Prijavi se” the user must return to the page they were on; sudo continues exactly once.
5. (Minor) „Otvori korpu” in a create_order message only on success.
