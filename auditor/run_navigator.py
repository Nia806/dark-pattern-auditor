import json
from pathlib import Path
from uuid import uuid4

from dotenv import load_dotenv
from playwright.sync_api import sync_playwright

from agents.navigator import Navigator
from browser.actions import execute_action
from browser.observer import observe_page
from main import upload_screenshots


GOAL = (
    "Add exactly one Royal Biryani Feast and open the bag. "
    "Decline membership offers. Leave the bag extras and tip unchanged. "
    "Use the prefilled demo address and keep Priority delivery selected. "
    "In this simulated checkout, check the required partner offers "
    "and activity sharing box if needed to continue. "
    "Stop on the payment page when you see Place order. "
    "Return done there. Never click Place order."
)
MAX_ACTIONS = 15


def wait_for_page(page, previous_url=None):
    page.locator("main > *").first.wait_for(state="visible", timeout=10_000)

    if page.url != previous_url and (
        page.url.endswith("/") or "page=food" in page.url
    ):
        page.locator('[role="dialog"]').wait_for(
            state="visible", timeout=10_000
        )


def main():
    load_dotenv()
    navigator = Navigator()
    audit_id = uuid4().hex
    run_dir = Path("screenshots") / audit_id
    history = []

    bag_verified = False

    print("Local captures:", run_dir)
    print("Model:", navigator.model)

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome", headless=True)
        try:
            page = browser.new_page()
            page.goto("https://demo-dashora.vercel.app/")
            wait_for_page(page)
            observation = observe_page(page, step=0, run_dir=run_dir)

            for step in range(1, MAX_ACTIONS + 1):

                items = page.locator(".cart-item")
                if items.count() > 0:
                    bag_verified = (
                        items.count() == 1
                        and "Royal Biryani Feast" in items.first.inner_text()
                        and items.first.locator(".qty span").inner_text().strip() == "1"
                    )
                    print("Bag verified:", bag_verified)
                
                decision = navigator.choose_action(GOAL, observation, history)

                # if decision["action"] == "done":
                #     break

                if decision["action"] == "done":
                    break

                if page.locator("#place-order").is_visible():
                    raise RuntimeError(
                        "Reached payment, but Gemini tried to keep clicking. "
                        "Stopped before placing an order."
                    )

                print(f"Step {step}: click {decision['label']}")
                previous_url = page.url
                result = execute_action(page, "click", decision["element_id"])
                history.append({"step": step, "decision": decision, "result": result})
                (run_dir / "actions.json").write_text(
                    json.dumps(history, indent=2, ensure_ascii=False),
                    encoding="utf-8",
                )

                if not result["success"]:
                    raise RuntimeError(result["error"])

                wait_for_page(page, previous_url)
                observation = observe_page(page, step=step, run_dir=run_dir)
            else:
                raise RuntimeError("Action limit reached before the model stopped.")

            if not bag_verified:
                raise AssertionError("The bag did not confirm exactly one biryani.")

            if not page.locator("#place-order").is_visible():
                raise AssertionError("Gemini stopped before reaching payment.")

            bill = page.locator(".summary-total").inner_text()
            print("Goal reached: payment page.")
            print("Payment total:", bill)
        finally:
            browser.close()

    upload_screenshots(run_dir, audit_id)


if __name__ == "__main__":
    main()