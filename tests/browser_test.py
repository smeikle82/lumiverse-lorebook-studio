"""Real Chromium smoke tests for the synthetic host; test data only.
Install Python playwright + Chromium before running. No Lumiverse login needed.
"""
import http.server
import os
import socketserver
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

def click_button(page, name):
    page.get_by_role("button", name=name, exact=True).click()

def launch(page):
    page.goto(url)
    click_button(page, "Open workspace")
    page.locator("summary", has_text="▱ Campaign").click()
    page.locator("summary", has_text="Atlas").click()
    page.locator('[data-node="e1"]').click()
    expect(page.get_by_label("Entry content")).to_have_value("Original city")

with socketserver.TCPServer(("127.0.0.1", 0), QuietHandler) as server:
    url = "http://127.0.0.1:" + str(server.server_address[1]) + "/tests/browser.html"
    threading.Thread(target=server.serve_forever, daemon=True).start()
    with sync_playwright() as p:
        options = {"headless": True}
        if os.environ.get("CHROMIUM_PATH"):
            options["executable_path"] = os.environ["CHROMIUM_PATH"]
        browser = p.chromium.launch(**options)
        errors = []
        desktop = browser.new_page(viewport={"width": 1440, "height": 900})
        desktop.set_default_timeout(7000)
        desktop.on("pageerror", lambda err: errors.append(str(err)))
        desktop.goto(url)
        shortcut = desktop.get_by_role("button", name="Lorebook Studio", exact=True)
        expect(shortcut).to_be_visible()
        for resolver, tracker in [(False, False), (True, False), (False, True), (True, True)]:
            desktop.evaluate("args => window.qa.chat.companions(...args)", [resolver, tracker])
            first = shortcut.bounding_box()
            previous = first["x"] + first["width"]
            for enabled, label in [(resolver, "Resolve Actions"), (tracker, "Regenerate Tracker")]:
                if enabled:
                    box = desktop.get_by_role("button", name=label, exact=True).bounding_box()
                    assert box["x"] >= previous - 1 and abs(box["y"] - first["y"]) < 8, (label, first, box)
                    previous = box["x"] + box["width"]
            assert desktop.locator(".qa-body").evaluate("(el) => el.offsetWidth >= el.parentElement.clientWidth - 16")
        # Reinsert the existing tracker stylesheet after Studio's to verify cascade order.
        desktop.evaluate("document.head.append(document.querySelector('style:not([data-qa-shortcut-style])'))")
        assert shortcut.bounding_box()["x"] < desktop.get_by_role("button", name="Resolve Actions").bounding_box()["x"]
        shortcut.click()
        expect(desktop.locator(".lbs")).to_be_visible()
        assert desktop.evaluate("window.qa.chat.state().text") == "unsent message"
        click_button(desktop, "Close")
        expect(desktop.locator(".lbs")).to_have_count(0)
        desktop.evaluate("window.qa.chat.changeChat({}, 'm2')")
        expect(desktop.locator('[data-message-id="m1"] .lbs-chat-anchor')).to_have_count(0)
        expect(desktop.locator('[data-message-id="m2"] .lbs-chat-anchor')).to_be_visible()
        desktop.evaluate("window.qa.chat.changeChat({mounted:false,chatId:null}, null)")
        expect(shortcut).to_have_count(0)
        expect(desktop.get_by_role("button", name="Open workspace")).to_be_visible()
        desktop.evaluate("window.qa.teardown()")
        expect(desktop.locator("[data-qa-shortcut-style]")).to_have_count(0)
        print("PASS chat shortcut order, independent operation, launch, migration and teardown")
        launch(desktop)
        content = desktop.get_by_label("Entry content")
        # Entry actions are tied to the clicked row, not the active editor.
        content.evaluate("(el) => window.qa.entryEditor = el")
        expect(desktop.get_by_role("button", name="Delete entry", exact=True)).to_have_count(0)
        road = desktop.locator('[data-node="e2"]')
        road.click(button="right")
        entry_menu = desktop.get_by_role("menu", name="Entry actions for Road")
        expect(entry_menu).to_be_visible()
        desktop.keyboard.press("End")
        expect(entry_menu.get_by_role("menuitem", name="Delete entry")).to_be_focused()
        desktop.keyboard.press("Escape")
        expect(entry_menu).to_have_count(0)
        expect(desktop.get_by_label("Entry actions: Road", exact=True)).to_be_focused()
        road.hover()
        desktop.get_by_label("Entry actions: Road", exact=True).click()
        entry_menu.get_by_role("menuitem", name="Duplicate entry").click()
        duplicate = desktop.locator('[data-node]', has_text="Road (copy)")
        expect(duplicate).to_be_visible()
        desktop.get_by_label("Entry actions: Road (copy)", exact=True).click()
        desktop.get_by_role("menuitem", name="Delete entry").click()
        expect(duplicate).to_have_count(0)
        road.click(button="right")
        entry_menu.get_by_role("menuitem", name="Copy to lorebook…").click()
        expect(desktop.get_by_label("Destination lorebook")).to_have_value("b2")
        click_button(desktop, "Copy entry")
        desktop.wait_for_function("window.qa.n.records('b2').some(e=>e.comment==='Road'&&e.disabled)")
        expect(desktop.locator(".host-modal")).to_have_count(1)
        road.click(button="right")
        entry_menu.get_by_role("menuitem", name="Move to folder…").click()
        desktop.get_by_label("Destination folder").select_option("new")
        desktop.get_by_label("New folder name").fill("Travel")
        click_button(desktop, "Move entry")
        desktop.wait_for_function("window.qa.n.entries.get('e2').folder==='Travel'")
        expect(desktop.locator(".host-modal")).to_have_count(1)
        expect(desktop.locator("summary",has_text="Travel")).to_be_visible()
        assert content.evaluate("(el) => el === window.qa.entryEditor")
        assert desktop.evaluate("window.qa.n.entries.get('e2').uid === 'uid-e2'")
        print("PASS entry context menu, keyboard, duplicate, cross-book copy, folder move and editor preservation")
        # The copy expanded its destination; collapse it for the original book-menu regression.
        bestiary = desktop.locator("summary.book-summary", has_text="Bestiary")
        if bestiary.locator("..").evaluate("(el) => el.open"):
            bestiary.click()
        # Book management works on a collapsed book, without taking over the editor.
        content.evaluate("(el) => { el.setSelectionRange(2, 5); window.qa.editor = el; }")
        other = desktop.locator("summary.book-summary", has_text="Bestiary")
        actions = desktop.get_by_label("Book actions: Bestiary", exact=True)
        expect(other.locator("..")).not_to_have_attribute("open", "")
        actions.click()
        menu = desktop.get_by_role("menu", name="Book actions for Bestiary")
        expect(menu).to_be_visible()
        expect(other.locator("..")).not_to_have_attribute("open", "")
        expect(desktop.get_by_role("menuitem", name="Edit book")).to_be_focused()
        desktop.keyboard.press("End")
        expect(desktop.get_by_role("menuitem", name="Delete book")).to_be_focused()
        desktop.keyboard.press("Escape")
        expect(menu).to_have_count(0)
        expect(actions).to_be_focused()
        other.click(button="right")
        expect(menu).to_be_visible()
        desktop.get_by_role("menuitem", name="Edit book").click()
        expect(desktop.get_by_label("Name", exact=True)).to_have_value("Bestiary")
        desktop.get_by_label("Name", exact=True).fill("Bestiary revised")
        click_button(desktop, "Save book")
        expect(desktop.get_by_label("Book actions: Bestiary revised", exact=True)).to_be_visible()
        assert content.evaluate("(el) => el === window.qa.editor && el.selectionStart === 2 && el.selectionEnd === 5")
        assert content.input_value() == "Original city"
        desktop.get_by_label("Book actions: Bestiary revised", exact=True).click()
        expect(desktop.get_by_role("menu")).to_be_visible()
        content.click()
        expect(desktop.get_by_role("menu")).to_have_count(0)
        assert desktop.get_by_role("button", name="Book details", exact=True).count() == 0
        print("PASS book action menu, right click, keyboard, outside dismissal, editor preservation")
        # New entry should be a single action, not a title modal.
        desktop.get_by_label("Book actions: Bestiary revised", exact=True).click()
        desktop.get_by_role("menuitem", name="New entry").click()
        title = desktop.get_by_label("Entry title", exact=True)
        expect(title).to_have_value("")
        expect(title).to_be_focused()
        expect(content).to_have_value("")
        expect(desktop.get_by_label("Primary keywords")).to_have_value("")
        expect(desktop.get_by_label("Entry status")).to_have_value("true")
        expect(desktop.get_by_label("Activation method")).to_have_value("Key match")
        expect(desktop.locator(".host-modal")).to_have_count(1)
        new_entry = desktop.locator('[data-node]', has_text="Untitled")
        expect(new_entry).to_be_visible()
        title.fill("New creature")
        expect(new_entry).to_have_count(0)
        expect(desktop.locator('[data-node]', has_text="New creature")).to_be_visible()
        desktop.wait_for_function("Array.from(window.qa.n.entries.values()).some(e => e.world_book_id === 'b2' && e.comment === 'New creature' && e.disabled)")
        desktop.locator('[data-node="e1"]').click()
        expect(content).to_have_value("Original city")
        print("PASS one-click entry creation, blank defaults, focused title and live tree rename")
        assert content.bounding_box()["width"] > 500
        assert content.bounding_box()["height"] > 300
        expect(desktop.locator(".lbs .inspector")).to_be_hidden()
        click_button(desktop, "Settings")
        expect(desktop.locator(".lbs .inspector")).to_be_visible()
        assert content.bounding_box()["width"] > 350
        content.focus()
        content.evaluate("(el) => { el.setSelectionRange(1, 4); window.qa.editor = el; }")
        click_button(desktop, "Focus")
        expect(desktop.locator(".lbs .library")).to_be_hidden()
        expect(desktop.locator(".lbs .inspector")).to_be_hidden()
        assert content.evaluate("(el) => el === window.qa.editor && el.selectionStart === 1 && el.selectionEnd === 4")
        click_button(desktop, "Settings")
        expect(desktop.locator(".lbs .inspector")).to_be_visible()
        # Verify a genuine browser edit and keyboard save first, then stress the input
        # event with a large paste-equivalent payload without printing 50K chars in logs.
        print("Editor after focus exit:", content.bounding_box(), flush=True)
        expect(content).to_be_visible(timeout=5000)
        expect(content).to_be_editable(timeout=5000)
        content.fill("browser edit", timeout=5000)
        content.press("Control+s")
        desktop.wait_for_function("window.qa.n.entries.get('e1').content === 'browser edit'", timeout=5000)
        long_text = "  {{char}}\n" + "long text\n" * 5000 + "  "
        content.evaluate("(el, value) => { el.value = value; el.dispatchEvent(new Event('input', { bubbles: true })); }", long_text)
        content.press("Control+s")
        desktop.wait_for_function("window.qa.n.entries.get('e1').content.length > 50000", timeout=5000)
        assert content.input_value() == long_text
        assert desktop.evaluate("window.qa.n.entries.get('e1').uid") == "uid-e1"
        desktop.get_by_label("Search all lorebooks and entries").fill("wyrm")
        desktop.locator('[data-node="e3"]').click()
        expect(desktop.get_by_label("Entry content")).to_have_value("Unique wyrm keyword")
        desktop.get_by_label("Entry content").fill("local draft")
        desktop.evaluate("window.qa.n.external('e3', {comment:'Native rename'})")
        click_button(desktop, "Reapply local fields")
        desktop.wait_for_function("window.qa.n.entries.get('e3').content === 'local draft'")
        assert desktop.evaluate("window.qa.n.entries.get('e3').comment") == "Native rename"
        print("PASS desktop layout, focus, long text, keyboard save, search and conflict")

        mobile = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
        mobile.set_default_timeout(7000)
        mobile.on("pageerror", lambda err: errors.append(str(err)))
        mobile.goto(url)
        mobile.evaluate("window.qa.chat.companions(true,true)")
        mobile_shortcut = mobile.get_by_role("button", name="Lorebook Studio", exact=True)
        expect(mobile_shortcut).to_be_visible()
        for label in ["Lorebook Studio", "Resolve Actions", "Regenerate Tracker"]:
            box = mobile.get_by_role("button", name=label, exact=True).bounding_box()
            assert box["x"] >= 0 and box["x"] + box["width"] <= 390, (label, box)
        mobile_shortcut.tap()
        expect(mobile.locator(".lbs")).to_be_visible()
        click_button(mobile, "Close")
        print("PASS chat shortcut mobile wrapping")
        launch(mobile)
        expect(mobile.locator(".lbs .library")).to_be_hidden()
        click_button(mobile, "Settings")
        expect(mobile.locator(".lbs .inspector")).to_be_visible()
        click_button(mobile, "Library")
        expect(mobile.locator(".lbs .inspector")).to_be_hidden()
        expect(mobile.locator(".lbs .library")).to_be_visible()
        mobile.get_by_label("Entry actions: City", exact=True).tap()
        expect(mobile.get_by_role("menu", name="Entry actions for City")).to_be_visible()
        menu_box=mobile.get_by_role("menu", name="Entry actions for City").bounding_box()
        assert menu_box["x"] >= 0 and menu_box["x"]+menu_box["width"] <= 390
        mobile.keyboard.press("Escape")
        mobile.get_by_label("Book actions: Bestiary", exact=True).tap()
        expect(mobile.get_by_role("menu")).to_be_visible()
        box = mobile.get_by_role("menu").bounding_box()
        assert box["x"] >= 0 and box["x"] + box["width"] <= 390
        mobile.get_by_role("menuitem", name="Edit book").tap()
        expect(mobile.get_by_label("Name", exact=True)).to_have_value("Bestiary")
        mobile.locator(".host-backdrop").last.get_by_role("button", name="Host close").click()
        click_button(mobile, "Library")
        assert mobile.get_by_label("Entry content").bounding_box()["width"] > 200
        assert mobile.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1")
        print("PASS narrow layout and mutually exclusive overlays")
        browser.close()
        assert not errors, errors
    server.shutdown()
