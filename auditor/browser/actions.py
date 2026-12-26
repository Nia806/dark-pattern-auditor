from playwright.sync_api import Error, Page


def execute_action(page: Page, action: str, element_id: str) -> dict:
    """Act on a control from the latest observation."""
    result = {"action": action, "element_id": element_id, "success": False}

    if action not in {"click", "check", "uncheck"}:
        return {**result, "error": f"Unsupported action: {action}"}

    try:
        handle = page.evaluate_handle(
            "(id) => window.__auditElements?.get(id) ?? null",
            element_id,
        )
        try:
            element = handle.as_element()
            if element is None or not element.evaluate("(el) => el.isConnected"):
                return {**result, "error": "Element missing. Observe the page again."}

            if action == "click":
                element.click(timeout=5000)
            elif action == "check":
                element.check(timeout=5000)
            else:
                element.uncheck(timeout=5000)

            return {**result, "success": True}
        finally:
            handle.dispose()
    except Error as exc:
        return {**result, "error": str(exc)}