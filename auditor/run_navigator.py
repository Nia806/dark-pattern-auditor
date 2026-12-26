import json
from pathlib import Path
from uuid import uuid4

from dotenv import load_dotenv
from playwright.sync_api import sync_playwright

from agents.navigator import Navigator
from browser.actions import execute_action
from browser.observer import observe_page
from main import upload_screenshots


GOAL = "Add exactly one Royal Biryani Feast and open the bag. Stop there."
MAX_ACTIONS = 10


def wait_for_page(page):
    """Wait for Dashora to render content before capturing the page."""
    page.locator("main > *").first.wait_for(state="visible", timeout=10_000)


def main():
    load_dotenv()
    navigator = Navigator()
    audit_id = uuid4().hex
    run_dir = Path("screenshots") / audit_id
    history = []

    print("Local captures:", run_dir)
    print("Model:", navigator.model)

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome", headless=True)
        try:
            page = browser.new_page()
            page.goto("https://demo-dashora.vercel.app/?scenario=clean")
            wait_for_page(page)
            observation = observe_page(page, step=0, run_dir=run_dir)

            for step in range(1, MAX_ACTIONS + 1):
                decision = navigator.choose_action(GOAL, observation, history)

                if decision["action"] == "done":
                    break

                print(f"Step {step}: click {decision['label']}")
                result = execute_action(page, "click", decision["element_id"])
                history.append({"step": step, "decision": decision, "result": result})
                (run_dir / "actions.json").write_text(
                    json.dumps(history, indent=2, ensure_ascii=False),
                    encoding="utf-8",
                )

                if not result["success"]:
                    raise RuntimeError(result["error"])

                wait_for_page(page)
                observation = observe_page(page, step=step, run_dir=run_dir)
            else:
                raise RuntimeError("Action limit reached before the model stopped.")

            # Independently verify the model's claim that it finished.
            bag = page.locator(".cart-item")
            total = page.locator(".summary-total")
            if bag.count() != 1 or "Royal Biryani Feast" not in bag.inner_text():
                raise AssertionError("The model stopped without the expected meal in the bag.")

            bill = total.inner_text()
            if "₹338" not in bill:
                raise AssertionError(f"Expected a ₹338 bag total, got {bill}")

            print("Goal reached. Bag total:", bill)
        finally:
            browser.close()

    upload_screenshots(run_dir, audit_id)


if __name__ == "__main__":
    main()