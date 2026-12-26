
from playwright.sync_api import sync_playwright
from pathlib import Path
from browser.observer import observe_page
from browser.actions import execute_action

# Create screenshots directory
Path("screenshots").mkdir(exist_ok=True)

with sync_playwright() as p:

    # Launch Google Chrome
    browser = p.chromium.launch(
        channel="chrome",
        headless=True,
        args=[
            "--app=https://demo-dashora.vercel.app/"
        ]
    )

    # Create a new browser tab
    page = browser.new_page()

    # Open a website
    # page.goto("https://demo-dashora.vercel.app/")
    page.goto("https://demo-dashora.vercel.app/?scenario=clean")

    run_dir = Path("screenshots/clean-food")
    home = observe_page(page, step=0, run_dir=run_dir)

    food_link = next(
        element for element in home["elements"]
        if element["tag"] == "a" and element["label"] == "Food delivery"
    )

    result = execute_action(page, "click", food_link["id"])
    print("Action result:", result)

    page.get_by_role("link", name="Royal Biryani Feast", exact=True).wait_for(
        state="visible", timeout=10_000
    )

    after_click = observe_page(page, step=1, run_dir=run_dir)
    print("Current URL:", after_click["url"])
    print("Biryani visible:", "Royal Biryani Feast" in after_click["visible_text"])

    def click_and_observe(observation, label, tag, wait_for):
        element = next(
            item for item in observation["elements"]
            if item["tag"] == tag and item["label"].startswith(label)
        )

        result = execute_action(page, "click", element["id"])
        print(f"{label}: {result}")
        if not result["success"]:
            raise RuntimeError(result["error"])

        wait_for.wait_for(state="visible", timeout=10_000)
        return observe_page(page, step=observation["step"] + 1, run_dir=run_dir)

    product = click_and_observe(
        after_click, "Royal Biryani Feast", "a",
        page.get_by_role("button", name="Add to bag"),
    )
    added = click_and_observe(
        product, "Add to bag", "button",
        page.get_by_role("link", name="Bag 1"),
    )
    bag = click_and_observe(
        added, "Bag", "a",
        page.locator(".summary-total"),
    )

    total = page.locator(".summary-total").inner_text()
    print("Bag total:", total)
    assert "₹338" in total, f"Expected ₹338, got {total}"

    # Print website title
    print("Website title:", page.title())

    # # Take a screenshot
    # page.screenshot(
    #     path="screenshots/first_page.png",
    #     full_page=True
    # )

    # observation = observe_page(page, step=0, run_dir=Path("screenshots/default"))
    # print("Prices:", observation["prices"])
    # print("Interactive elements:", len(observation["elements"]))

    # Keep browser open until script finishes
    input("Press Enter to close the browser...")

    browser.close()
