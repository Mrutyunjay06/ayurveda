#!/usr/bin/env python3
"""
Real-browser end-to-end smoke test for Ayurveda PWA (v3.4.0).
Uses preinstalled Python Playwright against a local threaded HTTP server
and aborts all external URLs so it runs reliably offline with zero network deps.
"""
import functools
import http.server
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def start_server():
    handler = functools.partial(QuietHandler, directory=str(ROOT))
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd, f"http://127.0.0.1:{port}"


def main():
    httpd, base_url = start_server()
    page_errors = []
    console_errors = []
    external_requests = []
    native_dialogs = []
    afi_formulation_requests = []

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True, args=["--no-sandbox"])
            context = browser.new_context(service_workers="allow")

            def block_external(route):
                url = route.request.url
                if url.startswith("http://127.0.0.1") or url.startswith("data:") or url.startswith("blob:"):
                    route.continue_()
                else:
                    external_requests.append(url)
                    route.abort()

            context.route("**/*", block_external)
            page = context.new_page()
            page.set_default_timeout(15000)

            page.on("pageerror", lambda err: page_errors.append(str(err)))
            page.on(
                "request",
                lambda request: afi_formulation_requests.append(request.url)
                if request.url.endswith("/assets/data/afi-formulations.json")
                else None,
            )
            page.on("dialog", lambda dlg: (native_dialogs.append(dlg.message), dlg.dismiss()))
            page.on(
                "console",
                lambda msg: console_errors.append(msg.text)
                if msg.type == "error"
                and "ERR_INTERNET_DISCONNECTED" not in msg.text
                and "ERR_FAILED" not in msg.text
                and "Failed to load resource" not in msg.text
                else None,
            )

            # 1) Cold load & Service Worker registration (document.readyState === 'complete')
            page.goto(base_url, wait_until="load")
            page.wait_for_selector(".library-pillar-title")
            assert page.locator(".home-title").count() == 0, "Redundant mid-page Ayurveda hero must be removed"
            ready_state = page.evaluate("document.readyState")
            assert ready_state == "complete", f"Expected readyState complete, got {ready_state}"

            page.wait_for_function(
                "async () => (await navigator.serviceWorker.getRegistrations()).length >= 1",
                timeout=10000,
            )
            sw_count = page.evaluate("async () => (await navigator.serviceWorker.getRegistrations()).length")
            print(f"PASS  SW registered with readyState={ready_state} (registrations={sw_count})")

            # 2) 4-tab primary nav (Today, Read, Practice, Search) + You in topbar
            nav_keys = page.eval_on_selector_all(".nav-item", "els => els.map(e => e.dataset.nav)")
            nav_labels = page.eval_on_selector_all(".nav-item span", "els => els.map(e => e.textContent.trim())")
            assert nav_keys == ["today", "library", "practice", "search"], f"Unexpected nav keys: {nav_keys}"
            assert nav_labels == ["Today", "Read", "Practice", "Search"], f"Unexpected nav labels: {nav_labels}"
            assert page.locator("#btn-open-you").is_visible(), "You button must be visible in topbar"
            print("PASS  4-tab bottom nav (Today, Read, Practice, Search) + topbar You")

            # 3) Redesigned Read: Bṛhattrayī / Laghutrayī / Nighaṇṭus / Other Texts + live commentary metadata + Dravya Index
            read_text = page.locator("main#app").inner_text().upper()
            for grp_label in ("Bṛhattrayī", "Laghutrayī", "Nighaṇṭus", "Other Texts"):
                assert grp_label.upper() in read_text, f"Missing Read group: {grp_label}"
            cs_card = page.locator('.book-card[data-grantha="charaka"]').inner_text()
            ss_card = page.locator('.book-card[data-grantha="sushruta"]').inner_text()
            ah_card = page.locator('.book-card[data-grantha="ashtanga-hridaya"]').inner_text()
            assert "Āyurvedadīpikā" in cs_card, f"Missing Chakrapani commentary on Charaka card: {cs_card}"
            assert "Nyāyacandrikā" in ss_card, f"Missing Gayadasa commentary on Sushruta card: {ss_card}"
            assert "Dalhaṇa" not in ss_card, "Unbundled Dalhana must not be listed on Sushruta card"
            assert "Sarvāṅgasundarā" in ah_card and "Āyurvedarasāyana" in ah_card, f"Missing AH commentaries: {ah_card}"
            page.wait_for_function("() => document.querySelector('[data-dravya-index-meta]')?.textContent?.includes('500 herbs')", timeout=10000)
            # Verify Today is streamlined (no duplicate Search / You cards)
            page.locator('.nav-item[data-nav="today"]').click()
            page.wait_for_selector("#today-continue")
            assert page.locator("#today-practice").is_visible() and page.locator("#today-dravya").is_visible()
            assert page.locator("#today-search").count() == 0 and page.locator("#today-you").count() == 0
            # Verify Practice has 3 student-friendly sections with live UPQ counts & honest answer-key copy
            page.locator('.nav-item[data-nav="practice"]').click()
            page.wait_for_selector("#dash-continue", timeout=25000)
            body_text = page.locator("main#app").inner_text().upper()
            for label in ("University Exams (UG & PG)", "Competitive Exams", "Daily Drills & Revision"):
                assert label.upper() in body_text, f"Missing Practice section: {label}"
            assert "AIAPGET & ENTRANCE PYQS" in body_text
            assert "OFFICIAL ANSWER KEY" not in body_text, "Must not overclaim Official Answer Key where unattested"
            page.wait_for_function("() => document.querySelector('[data-upq-uni-badge]')?.textContent?.includes('9 universities')", timeout=10000)
            for mode_id in ("#mode-upq-university", "#mode-upq-year", "#mode-micro", "#mode-drill", "#mode-pyq", "#mode-sprint", "#mode-mock", "#mode-revision", "#mode-bhashabench"):
                assert page.locator(mode_id).is_visible(), f"Missing Practice mode card: {mode_id}"
            assert "not cached offline" not in body_text.lower(), "Expected Q-Bank shards to load online"
            print("PASS  Redesigned Read (book cards + commentaries + Dravya Index), streamlined Today & 3-section Practice")

            # 3a) Practice Browse Question Bank: lazy accordions, tabs, chips & 1-tap Open <verse> jump
            page.wait_for_selector("#qb-browse-section")
            assert page.locator("#qb-group-list details.qb-group").count() >= 2, "Expected grouped Samhita accordions"
            assert page.locator("#qb-group-list .qb-row").count() == 0, "Collapsed accordions must render 0 .qb-row nodes lazily"
            page.locator('[data-qb-group-by="exam"]').click()
            page.wait_for_selector('[data-qb-group-key^="exam::"]')
            page.locator('[data-qb-group-by="subject"]').click()
            page.wait_for_selector('[data-qb-group-key^="subject::"]')
            page.locator('[data-qb-group-by="samhita"]').click()
            page.locator('[data-qb-link-filter="linked"]').click()
            assert page.locator('[data-qb-group-key="samhita::unlinked"]').count() == 0, "Linked filter must exclude Unlinked group"
            page.locator('[data-qb-link-filter="unlinked"]').click()
            assert page.locator('[data-qb-group-key="samhita::unlinked"]').count() == 1, "Unlinked filter must keep Unlinked group"
            page.locator('[data-qb-link-filter="all"]').click()
            first_group = page.locator("#qb-group-list details.qb-group").first
            first_group.locator("summary").click()
            first_group.locator(".qb-row").first.wait_for(state="visible")
            assert first_group.locator(".qb-row").count() <= 25, "Expanded group must paginate at 25 rows"
            open_btn = first_group.locator("[data-jump-ref]").first
            open_btn_text = open_btn.inner_text().strip()
            assert open_btn_text.startswith("Open "), f"Expected Open <verse> button, got {open_btn_text!r}"
            target_ref = open_btn_text.replace("Open ", "", 1).strip()
            open_btn.click()
            page.wait_for_selector(f'[data-verse-id="{target_ref}"]', timeout=20000)
            has_hl = page.evaluate(f"() => document.getElementById('verse-{target_ref}')?.classList.contains('source-highlight') || false")
            assert has_hl, f"Expected temporary .source-highlight on {target_ref}"
            print(f"PASS  Browse Q-Bank lazy accordions, tabs/chips & 1-tap Open {target_ref} highlight")

            # 3c) Exam Heat Map: unique linked PYQ badge, exam & multi-year filters, reset & Open <verse>
            page.locator('.nav-item[data-nav="practice"]').click()
            page.wait_for_selector("#exam-heatmap-section")
            hm_badge = page.locator("#hm-unique-badge").inner_text()
            assert "Linked PYQs (unique):" in hm_badge, f"Unexpected heat-map badge: {hm_badge!r}"
            assert page.locator("#hm-chapter-list details.hm-row").count() >= 1
            assert page.locator("#hm-chapter-list .hm-verse-row").count() == 0, "Collapsed heat-map rows must stay lazy"
            page.locator('[data-hm-exam="aiapget"]').click()
            ai_badge = page.locator("#hm-unique-badge").inner_text()
            assert "Linked PYQs (unique): 232 / 1030" in ai_badge, f"Expected AIAPGET 232 / 1030, got {ai_badge!r}"
            page.locator('[data-hm-year="2025"]').click()
            page.locator('[data-hm-year="2024"]').click()
            multi_badge = page.locator("#hm-unique-badge").inner_text()
            assert multi_badge != ai_badge, "Multi-year toggle should narrow heat-map counts"
            page.locator('[data-hm-year="undated"]').click()
            page.locator("#hm-reset-filters").click()
            assert page.locator("#hm-unique-badge").inner_text() == hm_badge, "Reset must restore full heat-map count"
            hm_first = page.locator("#hm-chapter-list details.hm-row").first
            hm_first.locator("summary").click()
            hm_first.locator(".hm-verse-row").first.wait_for(state="visible")
            hm_open = hm_first.locator("[data-jump-ref]").first
            hm_ref = hm_open.inner_text().strip().replace("Open ", "", 1).strip()
            hm_open.click()
            page.wait_for_selector(f'[data-verse-id="{hm_ref}"]', timeout=20000)
            hm_hl = page.evaluate(f"() => document.getElementById('verse-{hm_ref}')?.classList.contains('source-highlight') || false")
            assert hm_hl, f"Expected temporary .source-highlight on heat-map jump {hm_ref}"
            print(f"PASS  Exam Heat Map exam/multi-year/undated/reset filters & Open {hm_ref} highlight")

            # 3b) Rapid tab-switch race regression: slow Practice load must not overwrite You
            race_ctx = browser.new_context(service_workers="allow")
            race_ctx.route("**/*", block_external)

            def delay_qbank(route):
                import time
                url = route.request.url
                if url.startswith("http://127.0.0.1") and "/data/qbank/" in url and not url.endswith("manifest.json"):
                    time.sleep(0.03)
                block_external(route)

            race_ctx.route("**/data/qbank/**", delay_qbank)
            race_page = race_ctx.new_page()
            race_page.set_default_timeout(15000)
            race_page.on("pageerror", lambda err: page_errors.append(f"race: {err}"))
            race_page.goto(base_url, wait_until="load")
            race_page.wait_for_selector('.nav-item[data-nav="practice"]')
            race_page.locator('.nav-item[data-nav="practice"]').click()
            race_page.wait_for_timeout(120)
            race_page.locator('#btn-open-you').click()
            race_page.wait_for_selector('[data-you-tab="saved"]')
            race_page.wait_for_timeout(1500)
            assert race_page.url.endswith("#/settings"), f"Expected #/settings after rapid switch, got {race_page.url}"
            assert race_page.locator('[data-you-tab="saved"]').is_visible(), "Late Practice load overwrote You hub"
            race_ctx.close()
            print("PASS  Practice -> You rapid switch does not overwrite You hub")

            # 4) Reader drawer (Translation / Tika / Linked questions; source behind info sheet)
            page.goto(f"{base_url}/#/read/charaka/sutrasthana/1", wait_until="domcontentloaded")
            page.wait_for_selector('[data-verse-id="CS.SU.1.1"]')
            card = page.locator('[data-verse-id="CS.SU.1.1"]')
            card.locator('[data-action="drawer-tab"][data-tab="translation"]').click()
            page.wait_for_selector('[data-verse-id="CS.SU.1.1"] [data-action="drawer-tab"][data-tab="translation"]')
            card = page.locator('[data-verse-id="CS.SU.1.1"]')
            for tab_label in ("Translation", "Tika", "Linked questions"):
                assert tab_label in card.inner_text(), f"Missing drawer tab: {tab_label}"
            assert card.locator('[data-action="drawer-tab"][data-tab="source"]').count() == 0
            card.locator('[data-action="verse-info"]').click()
            page.wait_for_selector("#verse-info-citation")
            assert "Source" in page.locator("body").inner_text()
            page.keyboard.press("Escape")
            card.locator('[data-action="drawer-tab"][data-tab="linked"]').click()
            page.wait_for_selector('[data-verse-id="CS.SU.1.1"] [data-action="chapter-quiz"]')
            card = page.locator('[data-verse-id="CS.SU.1.1"]')
            assert "Open Chapter Micro-Quiz" in card.inner_text()
            print("PASS  Reader drawer Translation / Tika / Linked questions + verse info sheet")

            # 4a) Phase 4 Tap-a-Word Charaka glosses (exact hit + unlisted fallback)
            card.locator('.skt-word[data-gloss-word="व्याख्यास्यामः"]').click()
            page.wait_for_selector("#sheet-body .gloss-item")
            gloss_text = page.locator("#sheet-body").inner_text()
            assert "we shall expound" in gloss_text.lower(), f"Expected Charaka gloss, got: {gloss_text!r}"
            assert "CS.SU.1.1" in gloss_text and "draft" in gloss_text.lower()
            page.keyboard.press("Escape")
            page.wait_for_timeout(150)

            # 4a-bis) Phase 3 SM-2 Shloka Recall mode: mask, reveal, rate -> persists in sr_queue
            page.locator("#btn-recall-mode").click()
            page.wait_for_selector('[data-verse-id="CS.SU.1.1"] .cloze-seg.masked')
            assert page.locator('[data-verse-id="CS.SU.1.1"] .recall-bar .badge.draft').count() >= 1
            page.locator('[data-verse-id="CS.SU.1.1"] [data-action="recall-toggle"]').first.click()
            page.wait_for_selector('[data-verse-id="CS.SU.1.1"] .cloze-seg.revealed')
            page.locator('[data-verse-id="CS.SU.1.1"] [data-shloka-sr-q="4"]').click()
            page.wait_for_function(
                """async () => {
                  const req = indexedDB.open('ayurveda_db');
                  const db = await new Promise((res, rej) => { req.onsuccess = () => res(req.result); req.onerror = () => rej(req.error); });
                  const tx = db.transaction('sr_queue', 'readonly');
                  const row = await new Promise((res, rej) => { const r = tx.objectStore('sr_queue').get('shloka::CS.SU.1.1'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
                  db.close();
                  return Boolean(row && row.reps >= 1 && row.last_quality === 4);
                }""",
                timeout=10000,
            )
            page.locator("#btn-recall-mode").click()
            page.wait_for_selector('[data-verse-id="CS.SU.1.1"] .skt-word')
            print("PASS  Tap-a-Word Charaka gloss & SM-2 Shloka Recall persisted to sr_queue")

            # 4a-ter) Stage 3 Collapsible Reader Context Drawer (4 tabs, draft badges, non-mutating recall, Escape close)
            page.locator("#btn-context-drawer").click()
            page.wait_for_selector("#reader-context-drawer:not([hidden])")
            ctx_tabs = page.eval_on_selector_all("#reader-context-drawer [data-ctx-tab]", "els => els.map(e => e.dataset.ctxTab)")
            assert ctx_tabs == ["commentary", "pyqs", "gloss", "recall"], f"Unexpected context drawer tabs: {ctx_tabs}"
            assert page.locator("#reader-context-drawer .badge.draft").count() >= 1
            page.locator('#reader-context-drawer [data-ctx-tab="pyqs"]').click()
            page.wait_for_selector("#ctx-panel-pyqs [data-ctx-open-quiz]")
            page.locator('#reader-context-drawer [data-ctx-tab="gloss"]').click()
            page.wait_for_selector("#ctx-panel-gloss")
            gloss_drawer_txt = page.locator("#ctx-panel-gloss").inner_text().lower()
            assert "we shall expound" in gloss_drawer_txt or "draft" in gloss_drawer_txt
            page.locator('#reader-context-drawer [data-ctx-tab="recall"]').click()
            page.wait_for_selector("#ctx-panel-recall [data-ctx-recall-toggle]")
            page.locator("#ctx-panel-recall [data-ctx-recall-toggle]").first.click()
            page.wait_for_selector("#ctx-panel-recall .cloze-seg.revealed")
            page.locator('#ctx-panel-recall [data-ctx-sr-q="5"]').click()
            page.wait_for_function(
                """async () => {
                  const req = indexedDB.open('ayurveda_db');
                  const db = await new Promise((res, rej) => { req.onsuccess = () => res(req.result); req.onerror = () => rej(req.error); });
                  const tx = db.transaction('sr_queue', 'readonly');
                  const row = await new Promise((res, rej) => { const r = tx.objectStore('sr_queue').get('shloka::CS.SU.1.1'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
                  db.close();
                  return Boolean(row && row.last_quality === 5);
                }""",
                timeout=10000,
            )
            page.keyboard.press("Escape")
            page.wait_for_selector("#reader-context-drawer[hidden]", state="attached")
            print("PASS  Stage 3 collapsible Reader Context Drawer (4 tabs, SR persistence, Escape close)")

            # 4a-quater) Dravya Explorer entry point from the Reader Context Drawer
            page.locator("#btn-context-drawer").click()
            page.wait_for_selector('[data-ctx-open-dravya="1"]')
            page.locator('[data-ctx-open-dravya="1"]').click()
            page.wait_for_selector(".dravya-catalog-card")
            catalog_count = int(page.locator("[data-dravya-count]").get_attribute("data-dravya-count"))
            assert catalog_count >= 490, f"Expected expanded catalog, got {catalog_count} herbs"
            assert f"{catalog_count} herbs · searchable offline" in page.locator("main#app").inner_text()
            catalog_meta = page.evaluate("""async () => {
              const response = await fetch('./assets/data/dravya-catalog.json');
              const doc = await response.json();
              return {
                total: doc.total_entries,
                verified: doc.verified_count,
                statuses: doc.entries.map((entry) => entry.verification_status),
                additionalSources: doc.additional_sources,
                ambiguousNames: doc.ambiguous_sanskrit_names,
              };
            }""")
            assert catalog_meta["total"] == catalog_count
            assert catalog_meta["verified"] == 0 and all(status == "draft" for status in catalog_meta["statuses"])
            assert any(
                source["name"] == "Jairaj1234-dancer/nighantu"
                and source["license"] == "CC BY 4.0"
                and source["doi"] == "10.5281/zenodo.22805684"
                for source in catalog_meta["additionalSources"]
            )
            assert len(catalog_meta["ambiguousNames"]) == 10
            assert page.locator(".dravya-afi-ambiguities").count() == 0, "Ambiguous AFI warning box must be removed from UI"
            # Verify breadcrumb sits cleanly below the sticky topbar
            bc_clear = page.evaluate("""() => {
              const header = document.querySelector('.topbar');
              const bc = document.querySelector('.breadcrumb');
              if (!header || !bc) return { ok: true };
              return { ok: bc.getBoundingClientRect().top >= header.getBoundingClientRect().bottom - 1, bcTop: bc.getBoundingClientRect().top, hBottom: header.getBoundingClientRect().bottom };
            }""")
            assert bc_clear["ok"], f"Breadcrumb clipped behind topbar: {bc_clear}"
            assert not afi_formulation_requests, "AFI formulation data must remain lazy-loaded"
            page.locator(".dravya-catalog-card").first.click()
            page.wait_for_selector(".dravya-detail")
            assert "draft · unverified" not in page.locator(".dravya-detail").inner_text()
            page.go_back(wait_until="domcontentloaded")
            page.wait_for_selector(".dravya-catalog-card")
            page.go_back(wait_until="domcontentloaded")
            page.wait_for_selector('[data-verse-id="CS.SU.1.1"]')
            print("PASS  Reader Context Drawer opens the expanded Dravya Explorer and detail view")

            # 4a-quinquies) Offline-first About & Contact (#about and #/about, drawer link, history back, 0 external requests)
            page.locator("#btn-context-drawer").click()
            page.wait_for_selector('[data-ctx-open-about="1"]')
            page.locator('[data-ctx-open-about="1"]').click()
            page.wait_for_selector(".about-view #about-heading")
            about_text = page.locator(".about-view").inner_text()
            assert "Dr. Lakshmikant Khakre" in about_text
            assert "BAMS, MS Shalyatantra" in about_text
            assert "gac nanded" not in about_text.lower()
            assert "government ayurvedic college" not in about_text.lower()
            assert "contact.projectayurveda@gmail.com" in about_text
            assert "placeholder" not in about_text.lower()
            assert "0 verified" in about_text
            assert page.locator('.about-view a[href^="mailto:contact.projectayurveda"]').count() == 1
            assert page.locator('.about-view a[href="https://github.com/Mrutyunjay06/ayurveda/issues"]').count() == 1
            page.go_back(wait_until="domcontentloaded")
            page.wait_for_selector('[data-verse-id="CS.SU.1.1"]')
            page.goto(f"{base_url}/#/about", wait_until="domcontentloaded")
            page.wait_for_selector(".about-view #about-heading")
            assert page.locator('.about-view a[href="https://github.com/Mrutyunjay06/ayurveda/issues"]').count() == 1
            page.go_back(wait_until="domcontentloaded")
            page.wait_for_selector('[data-verse-id="CS.SU.1.1"]')
            print("PASS  About & Contact (#about, #/about, drawer link, placeholder mailto, GitHub Issues, history back)")

            # 4a-sexies) Offline-first University PYQs (#university-pyq, 3 tabs, filters, MUHS pilot, history back)
            page.locator("#btn-context-drawer").click()
            page.wait_for_selector('[data-ctx-open-university-pyq="1"]')
            page.locator('[data-ctx-open-university-pyq="1"]').click()
            page.wait_for_selector(".upq-view #upq-heading")
            assert page.locator(".upq-view [data-upq-tab]").count() == 3
            assert page.locator(".upq-view [data-upq-filter]").count() == 8
            upq_text = page.locator(".upq-view").inner_text()
            year_text = page.locator("#upq-panel-year-wise").inner_text()
            assert "MUHS" in upq_text and "0 verified" in upq_text and "1854" in upq_text
            assert "indexed_only" in year_text
            page.locator("#upq-tab-subject-wise").click()
            page.wait_for_selector("#upq-panel-subject-wise:not([hidden])")
            page.select_option("#upq-f-subject", "dravyaguna")
            assert page.locator("#upq-f-subject").input_value() == "dravyaguna"
            page.locator("#upq-tab-comparison").click()
            page.wait_for_selector("#upq-panel-comparison:not([hidden]) .upq-table")
            assert "MUHS" in page.locator("#upq-panel-comparison").inner_text()
            page.locator("#btn-upq-reset").click()
            assert page.locator("#upq-f-subject").input_value() == ""
            page.go_back(wait_until="domcontentloaded")
            page.wait_for_selector('[data-verse-id="CS.SU.1.1"]')
            print("PASS  University PYQs (#university-pyq, 3 tabs, 8 filters, MUHS pilot, history back)")


            # 4b) IAST toggle (AH.SU.3.1): default off = Devanagari only,
            # on shows verse + tika IAST, persists across reload/chapter
            page.goto(f"{base_url}/#/read/ashtanga-hridaya/sutrasthana/3", wait_until="domcontentloaded")
            page.wait_for_selector('[data-verse-id="AH.SU.3.1"]')
            page.locator('[data-verse-id="AH.SU.3.1"] .skt-word').first.click()
            page.wait_for_selector("#sheet-body .gloss-unlisted")
            assert "Draft / Unlisted gloss" in page.locator("#sheet-body").inner_text()
            page.keyboard.press("Escape")
            page.wait_for_timeout(150)
            page.wait_for_selector("#btn-quick-translit")
            assert page.locator("#btn-quick-translit").inner_text().strip() == "IAST: Off"
            assert page.locator("#btn-quick-translit").get_attribute("aria-pressed") == "false"
            assert page.locator('[data-verse-id="AH.SU.3.1"] [data-iast]').count() == 0, "IAST must be hidden by default"
            page.locator("#btn-quick-translit").click()
            page.wait_for_selector('[data-verse-id="AH.SU.3.1"] [data-iast="verse"]')
            assert page.locator("#btn-quick-translit").inner_text().strip() == "IAST: On"
            assert "māsair" in page.locator('[data-verse-id="AH.SU.3.1"] [data-iast="verse"]').inner_text()
            card = page.locator('[data-verse-id="AH.SU.3.1"]')
            card.locator('[data-action="drawer-tab"][data-tab="tika"]').click()
            page.wait_for_selector('[data-verse-id="AH.SU.3.1"] [data-iast="tika"]')
            page.reload(wait_until="domcontentloaded")
            page.wait_for_selector("#btn-quick-translit")
            assert page.locator("#btn-quick-translit").inner_text().strip() == "IAST: On", "IAST choice must persist across sessions"
            page.goto(f"{base_url}/#/read/ashtanga-hridaya/sutrasthana/4", wait_until="domcontentloaded")
            page.wait_for_selector('[data-verse-id="AH.SU.4.1"]')
            page.wait_for_selector("#btn-sticky-translit")
            assert page.locator("#btn-sticky-translit").inner_text().strip() == "IAST: On", "IAST choice must persist across chapters"
            page.locator("#btn-sticky-translit").click()
            page.wait_for_function("() => document.querySelector('#btn-quick-translit')?.textContent.trim() === 'IAST: Off'")
            assert page.locator("[data-iast]").count() == 0, "IAST must hide again when toggled off"
            print("PASS  IAST toggle default off, verse+tika on, persists reload/chapter, sticky off")

            # 4c) AH.SU.4.2 native visarga shaping + danda isolation (light & dark, desktop + 390px mobile, reduced motion)
            for label, vp, scheme in (
                ("desktop-light", {"width": 1280, "height": 800}, "light"),
                ("desktop-dark", {"width": 1280, "height": 800}, "dark"),
                ("mobile-light", {"width": 390, "height": 844}, "light"),
                ("mobile-dark", {"width": 390, "height": 844}, "dark"),
            ):
                page.set_viewport_size(vp)
                page.emulate_media(reduced_motion="reduce", color_scheme=scheme)
                card42 = page.locator('[data-verse-id="AH.SU.4.2"]')
                card42.wait_for(state="visible")
                metrics = page.evaluate("""() => {
                  const card = document.querySelector('[data-verse-id="AH.SU.4.2"]');
                  const dev = card.querySelector('.shloka-devanagari, .shloka-padas');
                  const dandas = [...dev.querySelectorAll('.skt-danda')];
                  const visargaSplits = dev.querySelectorAll('.skt-visarga, .skt-word-stem').length;
                  const groups = [...dev.querySelectorAll('.skt-danda-group')];
                  const lastBtn = [...dev.querySelectorAll('.skt-word')].at(-1);
                  const dandaStats = dandas.map((d) => {
                    const cs = getComputedStyle(d);
                    return { text: d.textContent, bg: cs.backgroundColor, borderTop: cs.borderTopStyle, textDeco: cs.textDecorationLine };
                  });
                  const groupStats = groups.map((g) => {
                    const btn = g.querySelector('.skt-word');
                    const d = g.querySelector('.skt-danda');
                    const br = btn?.getBoundingClientRect();
                    const dr = d?.getBoundingClientRect();
                    const bMid = br ? (br.top + br.bottom) / 2 : null;
                    const dMid = dr ? (dr.top + dr.bottom) / 2 : null;
                    return {
                      text: g.textContent,
                      sameLine: Boolean(br && dr && br.top < dr.bottom && dr.top < br.bottom && Math.abs(bMid - dMid) < 6),
                      gapPx: br && dr ? Math.round((dr.left - br.right) * 10) / 10 : null,
                    };
                  });
                  return {
                    text: dev.classList.contains('shloka-padas') ? [...dev.querySelectorAll('.shloka-pada')].map((p) => p.textContent).join('\\n') : dev.textContent,
                    scrollOverflow: dev.scrollWidth - dev.clientWidth,
                    dandaStats,
                    visargaSplits,
                    groupStats,
                    lastWord: lastBtn?.dataset.glossWord || null,
                    lastBtnChildren: lastBtn ? lastBtn.childNodes.length : -1,
                    hasBadChars: /[\\u00a0\\u200c\\u200d\\u25cc]/.test(dev.textContent),
                  };
                }""")
                assert not metrics["hasBadChars"], f"{label}: must not contain NBSP/ZWNJ/ZWJ/U+25CC dotted circle"
                assert metrics["visargaSplits"] == 0, f"{label}: visarga must not be split into .skt-visarga/.skt-word-stem spans"
                assert metrics["lastBtnChildren"] == 1, f"{label}: last .skt-word must remain a single unsplit text node"
                normalized_text = metrics["text"].replace("\u2009", "")
                assert normalized_text == "अधोवातस्य रोधेन गुल्मोदावर्तरुक्क्लमाः ।\nवातमूत्रशकृत्सङ्गदृष्ट्यग्निवधहृद्गदाः ॥", f"{label}: altered verse text: {metrics['text']!r}"
                assert len(metrics["dandaStats"]) == 2 and [d["text"] for d in metrics["dandaStats"]] == ["।", "॥"]
                assert all(d["bg"] == "rgba(0, 0, 0, 0)" and d["borderTop"] == "none" and d["textDeco"] == "none" for d in metrics["dandaStats"]), f"{label}: danda must stay unhighlighted without top bar"
                assert all(g["sameLine"] for g in metrics["groupStats"]), f"{label}: orphan danda detected: {metrics['groupStats']}"
                assert metrics["scrollOverflow"] <= 1, f"{label}: horizontal overflow {metrics['scrollOverflow']}px"
                assert metrics["lastWord"] == "गदाः", f"{label}: unexpected lastWord: {metrics['lastWord']!r}"
                # Hover last word ending in visarga and verify danda remains transparent and separated
                card42.locator('.skt-word').last.hover()
                after_hover = page.evaluate("""() => [...document.querySelectorAll('[data-verse-id="AH.SU.4.2"] .skt-danda')].map(d => getComputedStyle(d).backgroundColor)""")
                assert all(bg == "rgba(0, 0, 0, 0)" for bg in after_hover), f"{label}: hover leaked onto danda: {after_hover}"
            page.set_viewport_size({"width": 1280, "height": 720})
            page.emulate_media(reduced_motion="no-preference", color_scheme="light")
            print("PASS  AH.SU.4.2 native visarga (0 U+25CC, 0 splits) & danda isolation (light & dark, desktop & 390px mobile)")

            # 5) Diacritic-insensitive 'dirgha' search
            page.goto(f"{base_url}/#/sthana/charaka/sutrasthana", wait_until="domcontentloaded")
            page.wait_for_selector("#sthana-search")
            page.fill("#sthana-search", "dirgha")
            page.wait_for_selector(".result-item", timeout=20000)
            hit_count = page.locator(".result-item").count()
            assert hit_count >= 1, "Expected at least one diacritic-insensitive hit for 'dirgha'"
            print(f"PASS  Diacritic-insensitive 'dirgha' search returned {hit_count} hit(s)")

            # 5b) Suśruta Gayadāsa (Nyāyacandrikā Pañjikā) live commentary renders on SS.SA.4.1
            page.goto(f"{base_url}/#/read/sushruta/sharirasthana/4/SS.SA.4.1", wait_until="domcontentloaded")
            page.wait_for_selector('[data-verse-id="SS.SA.4.1"]', timeout=15000)
            sa4_card = page.locator('[data-verse-id="SS.SA.4.1"]')
            sa4_card.locator('[data-action="drawer-tab"][data-tab="tika"]').click()
            page.wait_for_function(
                "() => { const el = document.querySelector('[data-verse-id=\"SS.SA.4.1\"]'); return el && el.innerText.includes('Gayadāsa') && el.innerText.includes('गर्भावक्रांति'); }",
                timeout=10000,
            )
            print("PASS  Suśruta SS.SA.4.1 Tika tab renders Gayadāsa Nyāyacandrikā draft commentary")

            # 5c) Reader Adoption: Share card (canvas) + Flag śloka (offline-safe GitHub Issue pre-fill)
            sa4_card.locator('[data-action="share-card"]').click()
            page.wait_for_selector("#share-card-canvas", timeout=10000)
            assert page.locator("#share-card-download").is_visible()
            assert page.locator("#share-card-copy-wa").is_visible()
            canvas_dims = page.eval_on_selector("#share-card-canvas", "c => ({ w: c.width, h: c.height })")
            assert canvas_dims == {"w": 1080, "h": 1350}, f"Unexpected share canvas dims: {canvas_dims}"
            page.locator("#sheet-close").click()

            sa4_card.locator('[data-action="flag-shloka"]').click()
            page.wait_for_selector("#flag-open-github", timeout=10000)
            flag_href = page.get_attribute("#flag-open-github", "href")
            assert flag_href and "github.com/Mrutyunjay06/ayurveda/issues/new" in flag_href
            assert "SS.SA.4.1" in flag_href and "3.50.42" in flag_href
            assert page.locator("#flag-copy-report").is_visible()
            page.locator("#sheet-close").click()
            print("PASS  Reader Share card (1080x1350 canvas) and Flag śloka sheet (GitHub Issue pre-fill + Copy report)")

            # 5d) Suśruta NI.1 Gayadāsa pilot (Public Domain dli.ministry.30779) renders on SS.NI.1.1
            page.goto(f"{base_url}/#/read/sushruta/nidanasthana/1/SS.NI.1.1", wait_until="domcontentloaded")
            page.wait_for_selector('[data-verse-id="SS.NI.1.1"]', timeout=15000)
            ni1_card = page.locator('[data-verse-id="SS.NI.1.1"]')
            ni1_card.locator('[data-action="drawer-tab"][data-tab="tika"]').click()
            page.wait_for_function(
                "() => { const el = document.querySelector('[data-verse-id=\"SS.NI.1.1\"]'); return el && el.innerText.includes('Gayadāsa') && el.innerText.includes('हेतुलिङ्गौषधज्ञानबीजभूतं'); }",
                timeout=10000,
            )
            print("PASS  Suśruta SS.NI.1.1 Tika tab renders Gayadāsa Nyāyacandrikā NI.1 pilot draft commentary")

            # 6) Decluttered You hub (6 tiles + 5-tab panel) & selective sthana pack cache / remove
            page.locator('#btn-open-you').click()
            page.wait_for_selector('[data-you-tab="saved"]')
            page.wait_for_selector('.you-hub-grid .hub-tile')
            assert page.locator('.you-hub-grid .hub-tile').count() == 6, "Expected 6 You hub tiles"
            assert "9 universities · 1,854 papers" in page.locator('[data-you-tile="university-pyq"]').inner_text()
            assert "3.50.42" not in page.locator('[data-you-tile="about"]').inner_text()
            assert "about & planned texts" not in page.locator("main#app").inner_text().lower()

            # Check horizontal overflow across 4 viewports on You hub
            for vw, vh in ((360, 800), (390, 844), (768, 1024), (1280, 800)):
                page.set_viewport_size({"width": vw, "height": vh})
                page.wait_for_timeout(120)
                ov = page.evaluate("() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth })")
                assert ov["sw"] <= ov["cw"], f"You hub horizontal overflow at {vw}x{vh}: {ov}"
            page.set_viewport_size({"width": 1280, "height": 720})

            # Click You -> About & Sources, Dravya Explorer, University PYQs and verify history.back()
            page.locator('[data-you-tile="about"]').click()
            page.wait_for_selector(".about-view #about-heading")
            assert "v3.50.42" in page.locator(".about-view").inner_text()
            page.go_back(wait_until="domcontentloaded")
            page.wait_for_selector('.you-hub-grid .hub-tile')

            page.locator('[data-you-tile="dravya"]').click()
            page.wait_for_function("() => window.location.hash === '#/dravya-catalog'")
            page.wait_for_selector(".dravya-catalog-card")
            synonym_probe = page.evaluate("""async () => {
              const doc = await (await fetch('./assets/data/dravya-catalog.json')).json();
              const entry = doc.entries.find((item) => item.afi_crosswalk_synonyms?.length);
              return entry && { slug: entry.slug, synonym: entry.afi_crosswalk_synonyms[0] };
            }""")
            assert synonym_probe, "Expected resolved AFI crosswalk synonyms"
            page.locator("#dc-search").fill(synonym_probe["synonym"])
            page.wait_for_selector(f'.dravya-catalog-card[data-dc-detail="{synonym_probe["slug"]}"]')
            page.locator("#dc-search").fill("")
            page.wait_for_selector(".dravya-catalog-card")
            selected_herb = page.evaluate("""async () => {
              const doc = await (await fetch('./assets/data/dravya-catalog.json')).json();
              const entry = doc.entries.slice(0, 120).find((item) => item.dose?.length && item.afi_formulations?.length);
              return entry && { slug: entry.slug, formulations: entry.afi_formulations.length };
            }""")
            assert selected_herb, "Expected a Dravya with both a source dose and AFI formulation links"
            page.locator(f'.dravya-catalog-card[data-dc-detail="{selected_herb["slug"]}"]').click()
            page.wait_for_selector(".dravya-detail")
            detail_route = page.evaluate("window.location.hash")
            assert detail_route.startswith("#/dravya-catalog/"), f"Unexpected Dravya detail route: {detail_route}"
            detail_text = page.locator(".dravya-detail").inner_text()
            detail_labels = {
                label.strip()
                for label in page.locator(".dravya-detail dt").all_text_contents()
            }
            expected_detail_labels = {
                "Common name",
                "Sanskrit names / synonyms",
                "Botanical name",
                "Family",
                "Rasa",
                "Guṇa",
                "Vīrya",
                "Vipāka",
                "Prabhāva",
                "Dose",
                "Doṣa (pacifies)",
                "Doṣa (aggravates)",
                "Part used",
            }
            assert expected_detail_labels.issubset(detail_labels), (
                f"Missing Dravya detail labels: {expected_detail_labels - detail_labels}"
            )
            assert "draft · unverified" not in detail_text
            afi_details = page.locator("[data-afi-formulations]")
            assert f"Used in {selected_herb['formulations']} AFI Formulations" in afi_details.inner_text()
            assert not afi_formulation_requests, "AFI formulations must not load before the disclosure opens"
            afi_details.locator("summary").click()
            page.wait_for_function(
                "() => document.querySelector('[data-afi-formulations-content]')?.dataset.loaded === 'true'"
            )
            assert afi_formulation_requests, "Opening AFI Formulations should load its data on demand"
            afi_content = page.locator("[data-afi-formulations-content]").inner_text()
            assert "Classical source:" in afi_content and "AFI Part" in afi_content
            afi_count = page.evaluate("""async () => {
              const doc = await (await fetch('./assets/data/afi-formulations.json')).json();
              return doc.count;
            }""")
            assert afi_count == 109
            page.go_back(wait_until="domcontentloaded")
            page.wait_for_selector(".dravya-catalog-card")
            page.go_back(wait_until="domcontentloaded")
            page.wait_for_selector('.you-hub-grid .hub-tile')

            page.locator('[data-you-tile="university-pyq"]').click()
            page.wait_for_selector(".upq-view #upq-heading")
            page.go_back(wait_until="domcontentloaded")
            page.wait_for_selector('.you-hub-grid .hub-tile')

            you_tabs = page.eval_on_selector_all("[data-you-tab]", "els => els.map(e => e.dataset.youTab)")
            assert you_tabs == ["saved", "packs", "defaults", "research", "backup"], f"Unexpected You tabs: {you_tabs}"

            page.locator('[data-you-tab="packs"]').click()
            cache_btn = page.locator('[data-pack-cache="charaka::nidanasthana"]')
            cache_btn.wait_for(state="visible")
            cache_btn.click()
            page.wait_for_function(
                "() => { const b = document.querySelector('[data-pack-remove=\"charaka::nidanasthana\"]'); return b && !b.disabled; }",
                timeout=15000,
            )
            page.locator('[data-pack-remove="charaka::nidanasthana"]').click()
            page.wait_for_function(
                "() => { const b = document.querySelector('[data-pack-remove=\"charaka::nidanasthana\"]'); return b && b.disabled; }",
                timeout=10000,
            )
            print("PASS  Decluttered You hub (6 tiles, 4-viewport fit, tile nav/back) & 5-tab selective pack cache/remove")

            # 7) In-app Wipe Local Study Data confirmation sheet (no native confirm dialog)
            page.locator('[data-you-tab="backup"]').click()
            page.wait_for_selector("#btn-wipe-data")
            page.locator("#btn-wipe-data").click()
            page.wait_for_selector("#btn-wipe-confirm")
            page.locator("#btn-wipe-cancel").click()
            print("PASS  In-app Wipe confirmation sheet opens without native confirm()")

            # 8) BhashaBench-Ayur Drills (#/bhashabench): lazy shard load, filters, clean student copy
            page.evaluate("() => { window.location.hash = '#/bhashabench'; }")
            page.wait_for_selector('[data-bb-opt="0"]', timeout=15000)
            bb_text = page.locator("main#app").inner_text()
            assert "BhashaBench-Ayur · Draft" not in bb_text, "Draft badge must be stripped from drill card"
            assert "CC BY 4.0" not in bb_text, "License badge must live in About/NOTICE/LICENSING"
            page.locator('[data-bb-lang="hi"]').click()
            page.wait_for_selector('[data-bb-opt="0"]', timeout=15000)
            page.locator('[data-bb-opt="0"]').click()
            page.wait_for_selector('[data-bb-rate="4"]', timeout=5000)
            print("PASS  BhashaBench-Ayur Drills (#/bhashabench, EN/HI switch, clean copy, answer reveal)")

            # 8b) Desktop/iPad (>= 1024px): no left sidebar, 4 nav items centered inside top header band
            page.set_viewport_size({"width": 1024, "height": 768})
            page.evaluate("() => { window.location.hash = '#/today'; }")
            page.wait_for_selector(".topbar")
            desktop_nav = page.evaluate("""() => {
              const header = document.querySelector('.topbar');
              const nav = document.querySelector('.bottom-nav');
              const items = Array.from(document.querySelectorAll('.bottom-nav .nav-item'));
              const hRect = header.getBoundingClientRect();
              const nRect = nav.getBoundingClientRect();
              const padLeft = parseFloat(getComputedStyle(document.body).paddingLeft) || 0;
              return {
                count: items.length,
                padLeft,
                inHeaderBand: nRect.top >= hRect.top - 2 && nRect.bottom <= hRect.bottom + 2,
                hTop: hRect.top, hBottom: hRect.bottom, nTop: nRect.top, nBottom: nRect.bottom,
                nLeft: nRect.left, nRight: nRect.right,
              };
            }""")
            assert desktop_nav["count"] == 4, f"Expected 4 nav items, got {desktop_nav}"
            assert desktop_nav["padLeft"] == 0, f"Expected no left sidebar padding at 1024px, got {desktop_nav}"
            assert desktop_nav["inHeaderBand"], f"Nav items must sit inside top header band at 1024px: {desktop_nav}"
            print("PASS  Desktop >= 1024px centered top-bar nav (no left sidebar, 4 items in header band)")

            # 9) Mobile Dravya/Compare/AFI and BhashaBench fit at iPhone widths in both themes
            page.set_viewport_size({"width": 390, "height": 844})
            page.emulate_media(color_scheme="light")
            page.goto(f"{base_url}/#/dravya/amalaki", wait_until="domcontentloaded")
            page.wait_for_selector(".dravya-detail")
            assert page.evaluate("window.location.hash") == "#/dravya-catalog/amalaki", "Legacy Dravya links must canonicalize to the consolidated detail route"
            page.goto(f"{base_url}/#/dravya-catalog", wait_until="domcontentloaded")
            page.wait_for_selector(".dravya-catalog-card")

            def assert_mobile_fit(label, width):
                metrics = page.evaluate("""() => {
                  const nav = document.querySelector('.bottom-nav');
                  const main = document.querySelector('.app-main');
                  return {
                    viewport: document.documentElement.clientWidth,
                    document: document.documentElement.scrollWidth,
                    navTop: nav?.getBoundingClientRect().top ?? 0,
                    mainBottom: main?.getBoundingClientRect().bottom ?? 0,
                  };
                }""")
                assert metrics["document"] <= metrics["viewport"], f"{label} horizontal overflow at {width}px: {metrics}"
                page.evaluate("() => window.scrollTo(0, document.body.scrollHeight)")
                page.wait_for_timeout(80)
                metrics = page.evaluate("""() => ({
                  navTop: document.querySelector('.bottom-nav')?.getBoundingClientRect().top ?? 0,
                  mainBottom: document.querySelector('.app-main')?.getBoundingClientRect().bottom ?? 0,
                })""")
                assert metrics["mainBottom"] <= metrics["navTop"] + 1, f"{label} content underlaps bottom nav: {metrics}"

            for width in (390, 430):
                page.set_viewport_size({"width": width, "height": 844})
                for theme in ("light", "dark"):
                    page.emulate_media(color_scheme=theme)
                    page.evaluate("() => window.scrollTo(0, 0)")
                    assert_mobile_fit(f"Dravya catalog ({theme})", width)
                    chip_box = page.locator("[data-dc-rasa]").first.bounding_box()
                    assert chip_box and chip_box["height"] >= 44, f"Rasa filter is a small tap target: {chip_box}"

            page.set_viewport_size({"width": 390, "height": 844})
            page.emulate_media(color_scheme="light")
            page.evaluate("() => window.scrollTo(0, 0)")
            page.locator(".dravya-catalog-card").nth(0).locator("[data-dc-compare]").click()
            page.locator(".dravya-catalog-card").nth(1).locator("[data-dc-compare]").click()
            page.locator("#dc-open-compare").click()
            page.wait_for_selector(".sheet-backdrop.open")
            assert "Compare 2 Dravyas" in page.locator("#sheet-title").inner_text()
            close_box = page.locator("#sheet-close").bounding_box()
            assert close_box and close_box["height"] >= 44 and close_box["width"] >= 44, f"Compare sheet close target too small: {close_box}"
            assert_mobile_fit("Compare sheet", 390)
            page.locator("#sheet-close").click()
            page.wait_for_selector(".sheet-backdrop:not(.open)")

            mobile_herb = page.evaluate("""async () => {
              const doc = await (await fetch('./assets/data/dravya-catalog.json')).json();
              return doc.entries.find((entry) => entry.sanskrit_synonyms?.length && entry.afi_formulations?.length)?.slug;
            }""")
            assert mobile_herb, "Expected a Dravya with Sanskrit synonyms and AFI links"
            page.evaluate("(slug) => { window.location.hash = `#/dravya-catalog/${encodeURIComponent(slug)}`; }", mobile_herb)
            page.wait_for_selector(".dravya-detail")
            synonym_box = page.locator(".dravya-sanskrit-synonyms").evaluate("""el => {
              const style = getComputedStyle(el);
              return { lang: el.lang, family: style.fontFamily, lineHeight: style.lineHeight, letterSpacing: style.letterSpacing, wordSpacing: style.wordSpacing };
            }""")
            assert synonym_box["lang"] == "sa" and synonym_box["family"].startswith('"Kohinoor Devanagari", "Noto Sans Devanagari"'), f"Unexpected Dravya CoreText stack: {synonym_box}"
            assert synonym_box["letterSpacing"] in ("0px", "normal") and synonym_box["wordSpacing"] in ("0px", "normal"), f"Dravya synonyms must not add spacing: {synonym_box}"
            page.evaluate("() => document.documentElement.setAttribute('data-deva-font', 'serif')")
            serif_preference_stack = page.locator(".dravya-sanskrit-synonyms").evaluate("el => getComputedStyle(el).fontFamily")
            assert serif_preference_stack.startswith('"Kohinoor Devanagari", "Noto Sans Devanagari"'), f"Dravya synonym stack should keep CoreText-safe sans font: {serif_preference_stack}"
            page.evaluate("() => document.documentElement.setAttribute('data-deva-font', 'sans')")
            page.locator("[data-afi-formulations] summary").click()
            page.wait_for_function("() => document.querySelector('[data-afi-formulations-content]')?.dataset.loaded === 'true'")
            assert_mobile_fit("Dravya detail with AFI open", 390)

            page.evaluate("() => { window.location.hash = '#/bhashabench'; }")
            page.wait_for_selector('[data-bb-opt="0"]')
            page.locator('[data-bb-lang="hi"]').click()
            page.wait_for_selector('[data-bb-opt="0"] [lang="hi"]')
            hindi_style = page.locator('[data-bb-opt="0"] [lang="hi"]').first.evaluate("""el => {
              const style = getComputedStyle(el);
              return { family: style.fontFamily, lineHeight: style.lineHeight, letterSpacing: style.letterSpacing, wordSpacing: style.wordSpacing };
            }""")
            assert hindi_style["family"].startswith('"Kohinoor Devanagari", "Noto Sans Devanagari"'), f"Unexpected Hindi CoreText stack: {hindi_style}"
            assert hindi_style["letterSpacing"] in ("0px", "normal") and hindi_style["wordSpacing"] in ("0px", "normal"), f"Hindi text must not add spacing: {hindi_style}"
            answer_box = page.locator(".bb-answer-option").first.bounding_box()
            assert answer_box and answer_box["height"] >= 44, f"BhashaBench answer tap target too small: {answer_box}"
            for width in (390, 430):
                page.set_viewport_size({"width": width, "height": 844})
                for theme in ("light", "dark"):
                    page.emulate_media(color_scheme=theme)
                    page.evaluate("() => window.scrollTo(0, 0)")
                    assert_mobile_fit(f"BhashaBench ({theme})", width)
            print("PASS  Mobile 390/430 fit, Compare/AFI sheets, 44px targets, safe-area nav & Devanagari CoreText")

            # 10) Uncached local shards show inline retry guidance and recover when retried
            offline_ctx = browser.new_context(service_workers="block", viewport={"width": 390, "height": 844})
            offline_ctx.route("**/*", block_external)
            offline_page = offline_ctx.new_page()
            offline_page.set_default_timeout(15000)
            offline_page.on("pageerror", lambda err: page_errors.append(f"offline: {err}"))
            shard_attempts = {"count": 0}

            def fail_first_bhasha_shard(route):
                if route.request.url.endswith("/assets/data/bhashabench/manifest.json"):
                    route.continue_()
                else:
                    shard_attempts["count"] += 1
                    route.abort() if shard_attempts["count"] == 1 else route.continue_()

            offline_page.route("**/assets/data/bhashabench/**", fail_first_bhasha_shard)
            offline_page.goto(f"{base_url}/#/bhashabench", wait_until="domcontentloaded")
            offline_page.wait_for_selector("[data-bb-retry]")
            assert "Connect once to cache this shard for offline study" in offline_page.locator(".bb-offline-state").inner_text()
            assert "Failed to load shard" not in offline_page.locator(".bb-offline-state").inner_text()
            offline_page.locator("[data-bb-retry]").click()
            offline_page.wait_for_selector("[data-bb-opt='0']")
            assert shard_attempts["count"] == 2, f"Retry did not refetch BhashaBench shard: {shard_attempts}"

            offline_page.goto(f"{base_url}/#/dravya-catalog", wait_until="domcontentloaded")
            offline_page.wait_for_selector(".dravya-catalog-card")
            afi_slug = offline_page.evaluate("""async () => {
              const doc = await (await fetch('./assets/data/dravya-catalog.json')).json();
              return doc.entries.find((entry) => entry.afi_formulations?.length)?.slug;
            }""")
            assert afi_slug, "Expected a Dravya linked to AFI formulations"
            offline_page.evaluate("(slug) => { window.location.hash = `#/dravya-catalog/${encodeURIComponent(slug)}`; }", afi_slug)
            offline_page.wait_for_selector(".dravya-detail")
            afi_attempts = {"count": 0}

            def fail_first_afi_request(route):
                afi_attempts["count"] += 1
                route.abort() if afi_attempts["count"] == 1 else route.continue_()

            offline_page.route("**/assets/data/afi-formulations.json", fail_first_afi_request)
            offline_page.locator("[data-afi-formulations] summary").click()
            offline_page.wait_for_selector("[data-afi-retry]")
            assert "Connect once to cache this shard for offline study" in offline_page.locator("[data-afi-formulations-content]").inner_text()
            offline_page.locator("[data-afi-retry]").click()
            offline_page.wait_for_function("() => document.querySelector('[data-afi-formulations-content]')?.dataset.loaded === 'true'")
            assert afi_attempts["count"] == 2, f"Retry did not refetch AFI formulations: {afi_attempts}"
            offline_ctx.close()
            print("PASS  Uncached BhashaBench and AFI shards show inline offline guidance and Retry successfully")

            browser.close()
    finally:
        httpd.shutdown()

    assert not external_requests, f"Unexpected external requests: {external_requests}"
    assert not native_dialogs, f"Unexpected native browser dialogs: {native_dialogs}"
    assert not page_errors, f"Page errors: {page_errors}"
    assert not console_errors, f"Console errors: {console_errors}"
    print("\nALL PLAYWRIGHT E2E SMOKE CHECKS PASSED (0 external requests, 0 native dialogs, 0 errors).")


if __name__ == "__main__":
    main()
