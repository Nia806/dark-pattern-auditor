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
with sync_playwright() as p:

    browser = p.chromium.launch(
        channel="chrome",
        headless=True
    )

    try:
        page = browser.new_page()

        # Open your demo website
        url = "https://demo-dashora.vercel.app/"

        page.goto(url, wait_until="networkidle")

        print("Website title:", page.title())

        # 5. Capture and upload homepage screenshot
        upload_screenshot(
            page,
            audit_id="audit_001",
            filename="homepage"
        )

    finally:
        browser.close()
