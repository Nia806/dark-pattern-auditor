import os
from pathlib import Path
from uuid import uuid4

from dotenv import load_dotenv
from playwright.sync_api import sync_playwright
from supabase import ClientOptions, create_client

from browser.actions import execute_action
from browser.observer import observe_page

BUCKET = "audit-screenshots"


def upload_screenshots(run_dir: Path, audit_id: str) -> None:
    load_dotenv()
    url = os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_KEY")
    if not url or not key:
        raise ValueError(f"Missing Supabase credentials. Local captures saved in {run_dir}")

    client = create_client(url, key, options=ClientOptions(storage_client_timeout=120))
    bucket = client.storage.from_(BUCKET)
    for screenshot in sorted(run_dir.glob("*.png")):
        path = f"{audit_id}/{screenshot.name}"
        bucket.upload(
            path=path,
            file=screenshot.read_bytes(),
            file_options={"content-type": "image/png", "upsert": "false"},
        )
        print("Uploaded:", path)


def run_clean_journey(page, run_dir: Path) -> None:
    page.goto("https://demo-dashora.vercel.app/?scenario=clean")
    page.get_by_role("link", name="Food delivery", exact=True).wait_for(timeout=10_000)
    print("Website title:", page.title())
    observation = observe_page(page, step=0, run_dir=run_dir)

    def click_and_observe(label, tag, expected):
        nonlocal observation
        element = next(
            (item for item in observation["elements"]
             if item["tag"] == tag and item["label"].startswith(label)),
            None,
        )
        if element is None:
            raise RuntimeError(f"Missing {label} at step {observation['step']}")

        result = execute_action(page, "click", element["id"])
        print(f"{label}: {result}")
        if not result["success"]:
            raise RuntimeError(result["error"])

        expected.wait_for(state="visible", timeout=10_000)
        observation = observe_page(page, step=observation["step"] + 1, run_dir=run_dir)

    click_and_observe(
        "Food delivery", "a",
        page.get_by_role("link", name="Royal Biryani Feast", exact=True),
    )
    click_and_observe(
        "Royal Biryani Feast", "a",
        page.get_by_role("button", name="Add to bag"),
    )
    click_and_observe(
        "Add to bag", "button",
        page.get_by_role("link", name="Bag 1", exact=True),
    )
    click_and_observe("Bag", "a", page.locator(".summary-total"))

    total = page.locator(".summary-total").inner_text()
    print("Bag total:", total)
    if "₹338" not in total:
        raise AssertionError(f"Expected ₹338, got {total}")


def main():
    audit_id = uuid4().hex
    run_dir = Path("screenshots") / audit_id
    print("Local captures:", run_dir)
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome", headless=True)
        try:
            run_clean_journey(browser.new_page(), run_dir)
        finally:
            browser.close()

    upload_screenshots(run_dir, audit_id)


if __name__ == "__main__":
    main()
