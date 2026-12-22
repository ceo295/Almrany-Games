"""Optional offline UI checks. Run npm run build first. See CONTRIBUTING.md."""
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def verify(browser, entry):
    page = browser.new_page(viewport={"width": 1366, "height": 768}, reduced_motion="reduce")
    page.set_default_timeout(3500)
    errors, remote = [], []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("request", lambda req: remote.append(req.url) if req.url.startswith("http") else None)
    page.goto(entry.as_uri())

    def click(action):
        page.locator(f'[data-act="{action}"]:visible').first.click()

    def button(action, value):
        return page.locator(f'button[data-act="{action}"][data-value="{value}"]').first

    def select(good):
        button("good", good).click()

    expect(page.locator("html")).to_have_attribute("dir", "rtl")
    expect(page.locator(".net strong")).to_have_text("+958")
    click("guide")
    page.keyboard.press("Escape")
    click("language")
    expect(page.locator("html")).to_have_attribute("dir", "ltr")
    for width in (320, 360, 390, 530, 690, 768, 940, 1024, 1366):
        page.set_viewport_size({"width": width, "height": 768})
        assert page.evaluate("document.body.scrollWidth <= innerWidth")
        for p in (1, 2, 3, 4):
            button("port", p).click()
            expect(page.locator("#destination")).to_have_value(str(p))

    click("order")
    expect(page.locator("#destination")).to_have_value("2")
    click("minus")
    expect(page.locator("#count")).to_have_text("17")
    click("plus")
    expect(page.locator("#count")).to_have_text("18")
    select(3)
    click("sail")
    expect(page.locator("dialog")).to_contain_text("reduce your balance")
    click("close")
    click("market")
    page.locator('dialog [data-act="port"][data-value="1"]').click()
    expect(page.locator("#destination")).to_have_value("1")
    page.select_option("#destination", "2")
    select(0)
    click("max")
    page.emulate_media(reduced_motion="no-preference")
    click("sail")
    expect(page.locator(".stats")).to_contain_text("3,358")
    page.emulate_media(reduced_motion="reduce")
    page.reload()
    expect(page.locator(".stats")).to_contain_text("3,358")
    expect(page.locator(".pin.here")).to_contain_text("Dubai")
    click("upgrade")
    click("buyHold")
    expect(page.locator(".hold")).to_contain_text("26")
    click("log")
    expect(page.locator("dialog li")).to_have_count(2)
    click("close")
    click("wait")
    click("tomorrow")
    expect(page.locator(".stats")).to_contain_text("16 / 20")
    click("menu")
    click("new")
    click("captain")
    for _ in range(16):
        click("wait")
        click("tomorrow")
    expect(page.locator("dialog")).to_contain_text("Season over")
    click("again")
    expect(page.locator(".stats")).to_contain_text("16 / 16")
    # Use the reproducible first market to demonstrate a successful voyage plan.
    page.evaluate("localStorage.clear()")
    page.reload()
    for _ in range(9):
        click("hint")
        click("choose")
        click("sail")
    expect(page.locator("dialog")).to_contain_text("11,762")
    assert not errors, errors
    assert not remote, remote
    page.close()
    print(entry.name, 'OK')


if __name__ == "__main__":
    with sync_playwright() as automation:
        chromium = automation.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"))
        for file in [ROOT / "index.html", ROOT / "dist/Marafi.html"]:
            verify(chromium, file)
        chromium.close()
