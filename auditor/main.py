import os
from dotenv import load_dotenv
from supabase import ClientOptions, create_client
from playwright.sync_api import sync_playwright

# 1. Load Supabase credentials
load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    raise ValueError("Missing Supabase credentials in .env file")

# 2. Connect to Supabase
supabase = create_client(
    SUPABASE_URL,
    SUPABASE_KEY,
    options=ClientOptions(storage_client_timeout=120),
)

BUCKET = "audit-screenshots"


# 3. Function to capture and upload screenshots
def upload_screenshot(page, audit_id, filename):

    # Capture screenshot directly into memory
    screenshot_bytes = page.screenshot(
        full_page=True,
        type="png"
    )

    # Define storage location
    storage_path = f"{audit_id}/{filename}.png"

    # Upload to Supabase Storage
    response = supabase.storage.from_(BUCKET).upload(
        path=storage_path,
        file=screenshot_bytes,
        file_options={
            "content-type": "image/png",
            "upsert": "false"
        }
    )

    print("Screenshot uploaded successfully!")
    print("Storage path:", storage_path)

    return storage_path


# 4. Launch Playwright
from pathlib import Path
from browser.observer import observe_page
from browser.actions import execute_action

# Create screenshots directory
Path("screenshots").mkdir(exist_ok=True)

with sync_playwright() as p:

    browser = p.chromium.launch(
        channel="chrome",
        headless=True
    )

    try:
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

        page.goto(url, wait_until="networkidle")

        print("Website title:", page.title())

    # # Take a screenshot
    # page.screenshot(
    #     path="screenshots/first_page.png",
    #     full_page=True
    # )

    # observation = observe_page(page, step=0, run_dir=Path("screenshots/default"))
    # print("Prices:", observation["prices"])
    # print("Interactive elements:", len(observation["elements"]))

    finally:
        browser.close()
