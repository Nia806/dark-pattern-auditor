import json
import re
from datetime import datetime, timezone
from pathlib import Path

from playwright.sync_api import Page


def observe_page(page: Page, step: int, run_dir: Path) -> dict:
    """Capture one page observation and save its screenshot and details."""
    run_dir.mkdir(parents=True, exist_ok=True)
    screenshot_path = run_dir / f"{step:03d}.png"
    details_path = run_dir / f"{step:03d}.json"

    page_details = page.evaluate("""
        () => {
            const dialog = document.querySelector('[role="dialog"]');
            const scope = dialog || document;
            const controls = scope.querySelectorAll(
                'a[href], button, input, select, textarea, [role="button"]'
            );
            window.__auditElements = new Map();

            const elements = [];
            for (const control of controls) {
                if (!control.checkVisibility({ visibilityProperty: true })) {
                    continue;
                }

                const label = control.getAttribute('aria-label')
                    || control.labels?.[0]?.innerText
                    || control.innerText
                    || control.getAttribute('placeholder')
                    || '';

                const id = `e${elements.length + 1}`;
                window.__auditElements.set(id, control);

                elements.push({
                    id,
                    tag: control.tagName.toLowerCase(),
                    type: control.getAttribute('type'),
                    label: label.trim(),
                    disabled: control.matches(':disabled')
                        || control.getAttribute('aria-disabled') === 'true',
                    checked: control.matches('input[type="checkbox"], input[type="radio"]')
                        ? control.checked
                        : null
                });
            }

            return {
                popup_open: Boolean(dialog),
                url: location.href,
                title: document.title,
                visible_text: document.body.innerText,
                elements
            };
        }
    """)

    observation = {
        "step": step,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "screenshot": str(screenshot_path),
        "prices": re.findall(r"₹\s*[\d,]+(?:\.\d+)?", page_details["visible_text"]),
        **page_details,
    }

    page.screenshot(path=str(screenshot_path), full_page=True)
    details_path.write_text(
        json.dumps(observation, indent=2, ensure_ascii=False),
        encoding="utf-8",
    )
    return observation