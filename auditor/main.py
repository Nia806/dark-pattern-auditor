
from playwright.sync_api import sync_playwright
from pathlib import Path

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
    page.goto("https://demo-dashora.vercel.app/")

    # Print website title
    print("Website title:", page.title())

    # Take a screenshot
    page.screenshot(
        path="screenshots/first_page.png",
        full_page=True
    )

    # Keep browser open until script finishes
    input("Press Enter to close the browser...")

    browser.close()
