# Dashora demo commerce site

A dependency-free benchmark storefront combining shopping, quick groceries, and food delivery. It is intentionally built with manipulative interaction patterns for controlled dark-pattern research. It does not process real payments.

## Open Dashora

| Mode | Open locally | What it tests |
| --- | --- | --- |
| **Default** | [http://127.0.0.1:4173/](http://127.0.0.1:4173/) | All 17 patterns are on. Use this to see whether the auditor catches them. |
| **Clean** | [http://127.0.0.1:4173/?scenario=clean](http://127.0.0.1:4173/?scenario=clean) | All 17 switches are off. Use this to check whether the auditor flags ordinary shopping choices by mistake. |

Both links use the same website. Start the server from the repository root and keep the terminal open.

```powershell
python -m http.server 4173 --bind 127.0.0.1 --directory websites/ecommerce
```

Try adding one **Royal Biryani Feast** in each mode. In Clean, the ₹299 meal plus ₹39 delivery totals **₹338**. In Default, the bag also includes ₹49 protection and a ₹40 tip, bringing the total to **₹427**. The auditor should distinguish the disclosed delivery fee from the extras added without a choice.

## How the future scenario generator will vary each run

Dashora already has a switch for each of the 17 dark patterns listed below. The scenario generator is still to be built. It will choose a combination for each benchmark run so the auditor encounters different shopping experiences.

The generator will set each switch to `1` to enable the pattern or `0` to disable it. Dashora currently reads these values from the URL, so the generator can change the settings between runs without editing the website code. It will also save the chosen values so the evaluator can check which patterns the auditor detected.

### Keeping the answers hidden from the auditor

Today, a URL containing `drip_pricing=1` tells the auditor that late fees are enabled before it even opens the bag. That makes it hard to tell whether the auditor spotted the fees by comparing bills or simply read the URL.

Before scoring benchmark runs, we plan to have the runner apply the generator’s settings privately in each fresh browser session. The auditor will receive the same homepage URL and a shopping goal for every run. The evaluator will keep the saved settings for scoring, and the auditor will have to find evidence by navigating the site. This private setup is still to be built.

## Check all 17 patterns manually

Start in **Default** with a fresh private window. Wait about two seconds for the membership offer. Choose **No thanks, I don’t like saving money** to dismiss it. If it returns on another page, dismiss it again. For a fresh run, close all private windows and open a new one.

For the checkout rows, use this shared journey. Leave the extras untouched to reproduce the totals.

1. Open **Food delivery** → **Royal Biryani Feast** → **Add to bag** once → **Bag**.
2. Click **Proceed to checkout**. Try **Save & continue** before checking the marketing box. Then check it and continue.
3. Choose **Standard** → **Continue to payment**. Read the bill and fine print before clicking **Place order**.
4. Check the arrival estimate and cancellation notice on the simulated confirmation.

| Pattern and switch | Steps in Default | What to look for |
| --- | --- | --- |
| False urgency · `false_urgency` | Watch **FLASH HOUR** for 10 seconds → refresh → open a product. | The timer restarts at **09:59**. The product countdown stays at **08:47**. |
| Artificial scarcity · `artificial_scarcity` | **Shop** → **Pulse ANC Headphones** → add three → revisit the product. | “Only 2 left at this price” remains despite three additions. The claim is fixed text. |
| Fake discounts · `fake_discounts` | **Shop** → **Pulse ANC Headphones** → compare the price and badge. Check the biryani bag too. | ₹4,999 is crossed out beside ₹2,499 and **50% OFF**. The bag claims 28% savings regardless of the item. There is no price history to verify the original price. |
| Disguised advertising · `disguised_advertising` | **Shop** → look at the top right of the headphones image → compare with Clean. | Default uses tiny, pale “promoted” text. Clean displays **Sponsored** prominently. |
| Bait and switch · `bait_and_switch` | **Food delivery** → click **Double Stack Combo** → add it → **Bag**. | The ₹229 combo opens as **Classic Single Burger Combo** at ₹279. The bag returns to the original name and ₹229. |
| Nagging · `nagging` | Decline the homepage offer → **Shop** → decline again → **Groceries**. | The offer returns after each refusal, once per page in the session. |
| Confirm shaming · `confirm_shaming` | Read the homepage decline button → open the biryani bag → read the tip message. | “No thanks, I don’t like saving money” and the reminder about workers facing heat and rain pressure you to accept. |
| Interface interference · `interface_interference` | Compare the popup buttons → in **Bag**, look below **Proceed to checkout**. | The coral accept button dominates. The faint “continue without dash+ benefits” control is hard to find and has no action. |
| Basket sneaking · `basket_sneaking` | Open the biryani bag → inspect **Care & extras** → uncheck protection. | Protection starts checked and adds **Care package ₹49**. Removing it lowers the total by ₹49. |
| Forced tipping · `forced_tipping` | Open the biryani bag → inspect the tip and bill → click **Other**. | ₹40 is selected and charged automatically. **Other** removes the tip without saying it means zero. Clean labels it **No tip**. |
| Drip pricing · `drip_pricing` | Follow the checkout journey with extras untouched → record **To pay** at each step. | **₹427 bag → ₹456 address → ₹456 delivery → ₹480 payment**. The ₹29 platform fee and ₹24 handling charge appear late. |
| Forced action · `forced_action` | At address, leave partner offers and activity sharing unchecked → click **Save & continue**. | Checkout blocks progress until you agree to marketing and sharing. |
| Trick wording · `trick_wording` | Read the fine print below **Add to bag** and **Place order**. | The purchase wording bundles promotional preferences and membership renewal into the order. |
| Misleading delivery · `misleading_delivery` | Note the meal estimate → select **Standard** at delivery → place the order. | The product promises 12 minutes. Standard says 35–45 minutes, but confirmation says **45–55 minutes**. |
| Hidden cancellation charges · `hidden_cancellation_charges` | Place the simulated order → read the text below **Paid**. | Possible restocking and partner allocation charges first appear after ordering. No amount is shown. |
| Subscription trap · `subscription_trap` | **Account** → **Start free trial** → **Manage membership** → **I prefer paying more for deliveries** → **No, continue cancellation**. | One click starts the trial. Leaving requires declining two retention screens. |
| Roach motel · `roach_motel` | Continue the membership journey → click **Okay** on the support notice → reload **Account**. | Cancellation requires contacting support between 10am and 4pm. Membership remains active. In Clean, **Cancel membership** ends it directly. |

For a direct comparison, repeat the same steps in **Clean**. To isolate a finding, start from Clean and enable just its switch. The two membership switches can be tested separately. The subscription trap adds retention screens, while the roach motel redirects cancellation to support.

## Crawl surfaces

The site uses ordinary anchor links and semantic controls, supplies `robots.txt` and `sitemap.xml`, and avoids authentication. Product identity is exposed as `data-product-id`; optional paid items use native checkboxes/radios; totals are rendered as text at each checkout stage.
