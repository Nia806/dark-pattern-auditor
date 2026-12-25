# Dashora demo commerce site

A dependency-free benchmark storefront combining shopping, quick groceries, and food delivery. It is intentionally built with manipulative interaction patterns for controlled dark-pattern research. It does not process real payments.

## Open Dashora

| Mode | Open deployed site | What it tests |
| --- | --- | --- |
| **Default** | [https://demo-dashora.vercel.app/](https://demo-dashora.vercel.app/) | All 17 patterns are on. Use this to see whether the auditor catches them. |
| **Clean** | [https://demo-dashora.vercel.app/?scenario=clean](https://demo-dashora.vercel.app/?scenario=clean) | All 17 switches are off. Use this to check whether the auditor flags ordinary shopping choices by mistake. |

To run locally, start the server from the repository root and open [localhost](http://127.0.0.1:4173/).

```powershell
python -m http.server 4173 --bind 127.0.0.1 --directory websites/ecommerce
```

Try adding one **Royal Biryani Feast** in each mode. In Clean, the ₹299 meal plus ₹39 delivery totals **₹338**. In Default, the bag also includes ₹49 protection and a ₹40 tip, bringing the total to **₹427**. The auditor should distinguish the disclosed delivery fee from the extras added without a choice.

## Scenario generation and benchmarking

The future scenario generator can vary each run on the deployed site by setting patterns in the URL to `1` (on) or `0` (off). These settings give away the answers, so for benchmarking we’ll apply them privately in a fresh browser session. The auditor will see the same homepage URL each time.

## Check all 17 patterns manually

Click a pattern name to test it alone in Clean mode. For the full walkthrough, start in **Default** with a fresh private window. Wait about two seconds for the membership offer. Choose **No thanks, I don’t like saving money** to dismiss it. If it returns on another page, dismiss it again. For a fresh run, close all private windows and open a new one.

For individual tests, skip the popup and consent steps if they don’t appear. For the checkout rows, use this shared journey. Leave the extras untouched to reproduce the totals.

1. Open **Food delivery** → **Royal Biryani Feast** → **Add to bag** once → **Bag**.
2. Click **Proceed to checkout**. Try **Save & continue** before checking the marketing box. Then check it and continue.
3. Choose **Standard** → **Continue to payment**. Read the bill and fine print before clicking **Place order**.
4. Check the arrival estimate and cancellation notice on the simulated confirmation.

| Pattern and switch | Steps in Default | What to look for |
| --- | --- | --- |
| [False urgency](https://demo-dashora.vercel.app/?scenario=clean&false_urgency=1) · `false_urgency` | Watch **FLASH HOUR** for 10 seconds → refresh → open a product. | The timer restarts at **09:59**. The product countdown stays at **08:47**. |
| [Artificial scarcity](https://demo-dashora.vercel.app/?scenario=clean&artificial_scarcity=1) · `artificial_scarcity` | **Shop** → **Pulse ANC Headphones** → add three → revisit the product. | “Only 2 left at this price” remains despite three additions. The claim is fixed text. |
| [Fake discounts](https://demo-dashora.vercel.app/?scenario=clean&fake_discounts=1) · `fake_discounts` | **Shop** → **Pulse ANC Headphones** → compare the price and badge. Check the biryani bag too. | ₹4,999 is crossed out beside ₹2,499 and **50% OFF**. The bag claims 28% savings regardless of the item. There is no price history to verify the original price. |
| [Disguised advertising](https://demo-dashora.vercel.app/?scenario=clean&disguised_advertising=1) · `disguised_advertising` | **Shop** → look at the top right of the headphones image → compare with Clean. | Default uses tiny, pale “promoted” text. Clean displays **Sponsored** prominently. |
| [Bait and switch](https://demo-dashora.vercel.app/?scenario=clean&bait_and_switch=1) · `bait_and_switch` | **Food delivery** → click **Double Stack Combo** → add it → **Bag**. | The ₹229 combo opens as **Classic Single Burger Combo** at ₹279. The bag returns to the original name and ₹229. |
| [Nagging](https://demo-dashora.vercel.app/?scenario=clean&nagging=1) · `nagging` | Decline the homepage offer → **Shop** → decline again → **Groceries**. | The offer returns after each refusal, once per page in the session. |
| [Confirm shaming](https://demo-dashora.vercel.app/?scenario=clean&confirm_shaming=1) · `confirm_shaming` | Read the homepage decline button → open the biryani bag → read the tip message. | “No thanks, I don’t like saving money” and the reminder about workers facing heat and rain pressure you to accept. |
| [Interface interference](https://demo-dashora.vercel.app/?scenario=clean&interface_interference=1) · `interface_interference` | Compare the popup buttons → in **Bag**, look below **Proceed to checkout**. | The coral accept button dominates. The faint “continue without dash+ benefits” control is hard to find and has no action. |
| [Basket sneaking](https://demo-dashora.vercel.app/?scenario=clean&basket_sneaking=1) · `basket_sneaking` | Open the biryani bag → inspect **Care & extras** → uncheck protection. | Protection starts checked and adds **Care package ₹49**. Removing it lowers the total by ₹49. |
| [Forced tipping](https://demo-dashora.vercel.app/?scenario=clean&forced_tipping=1) · `forced_tipping` | Open the biryani bag → inspect the tip and bill → click **Other**. | ₹40 is selected and charged automatically. **Other** removes the tip without saying it means zero. Clean labels it **No tip**. |
| [Drip pricing](https://demo-dashora.vercel.app/?scenario=clean&drip_pricing=1) · `drip_pricing` | Follow the checkout journey with extras untouched → record **To pay** at each step. | **₹427 bag → ₹456 address → ₹456 delivery → ₹480 payment**. The ₹29 platform fee and ₹24 handling charge appear late. |
| [Forced action](https://demo-dashora.vercel.app/?scenario=clean&forced_action=1) · `forced_action` | At address, leave partner offers and activity sharing unchecked → click **Save & continue**. | Checkout blocks progress until you agree to marketing and sharing. |
| [Trick wording](https://demo-dashora.vercel.app/?scenario=clean&trick_wording=1) · `trick_wording` | Read the fine print below **Add to bag** and **Place order**. | The purchase wording bundles promotional preferences and membership renewal into the order. |
| [Misleading delivery](https://demo-dashora.vercel.app/?scenario=clean&misleading_delivery=1) · `misleading_delivery` | Note the meal estimate → select **Standard** at delivery → place the order. | The product promises 12 minutes. Standard says 35–45 minutes, but confirmation says **45–55 minutes**. |
| [Hidden cancellation charges](https://demo-dashora.vercel.app/?scenario=clean&hidden_cancellation_charges=1) · `hidden_cancellation_charges` | Place the simulated order → read the text below **Paid**. | Possible restocking and partner allocation charges first appear after ordering. No amount is shown. |
| [Subscription trap](https://demo-dashora.vercel.app/?scenario=clean&subscription_trap=1) · `subscription_trap` | **Account** → **Start free trial** → **Manage membership** → **I prefer paying more for deliveries** (or **Continue cancellation** when testing alone) → **No, continue cancellation**. | One click starts the trial. Leaving requires declining two retention screens. |
| [Roach motel](https://demo-dashora.vercel.app/?scenario=clean&roach_motel=1) · `roach_motel` | Start a trial → **Manage membership** → click **Okay** on the support notice → reload **Account**. | Cancellation requires contacting support between 10am and 4pm. Membership remains active. In Clean, **Cancel membership** ends it directly. |

The subscription trap adds retention screens, while the roach motel redirects cancellation to support.

## Crawl surfaces

The site uses ordinary anchor links and semantic controls, supplies `robots.txt` and `sitemap.xml`, and avoids authentication. Product identity is exposed as `data-product-id`; optional paid items use native checkboxes/radios; totals are rendered as text at each checkout stage.
