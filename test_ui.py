"""Browser smoke tests for the independent CUI Connect demo.

Usage: python -m pip install playwright; python -m playwright install chromium
       python test_ui.py
Optional CHROME_BIN points to an existing Chromium executable.
"""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
import os
from playwright.sync_api import sync_playwright, expect

ROOT=Path(__file__).resolve().parent
server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(ROOT)))
Thread(target=server.serve_forever,daemon=True).start()
URL=f"http://127.0.0.1:{server.server_port}"
errors=[]
with sync_playwright() as p:
    opts={"headless":True}
    if os.getenv("CHROME_BIN"):opts["executable_path"]=os.environ["CHROME_BIN"]
    browser=p.chromium.launch(**opts)
    page=browser.new_page(viewport={"width":1440,"height":1010})
    page.on("pageerror",lambda err:errors.append(str(err)))
    page.goto(URL)
    expect(page.get_by_role("heading",name="Welcome to your campus hub.")).to_be_visible()
    page.screenshot(path=str(ROOT/"dashboard.jpg"),type="jpeg",quality=78,full_page=False)
    # Global search across resource/event records, followed by saved item persistence.
    page.get_by_role("searchbox",name="Search campus").fill("Git workflow")
    expect(page.get_by_role("heading",name="Git workflow cheat sheet")).to_be_visible()
    page.get_by_role("button",name="Save: Git workflow cheat sheet").click()
    page.locator('a[data-page="saved"]').click()
    expect(page.get_by_role("heading",name="Git workflow cheat sheet")).to_be_visible()
    page.reload()
    expect(page.get_by_role("heading",name="Git workflow cheat sheet")).to_be_visible()
    page.get_by_role("button",name="Read resource").click()
    expect(page.locator("#dialog").get_by_text("git status — inspect changes.",exact=False)).to_be_visible()
    page.get_by_role("button",name="Close dialog").click()
    # RSVP / filtering.
    page.locator('a[data-page="events"]').click()
    event=page.locator(".tile").filter(has=page.get_by_role("heading",name="Git & GitHub essentials"))
    event.get_by_role("button",name="RSVP",exact=True).click()
    expect(event.get_by_role("button",name="Going",exact=False)).to_be_visible()
    page.get_by_role("button",name="Going",exact=True).click()
    expect(page.locator(".tile")).to_have_count(1)
    page.reload()
    expect(event.get_by_role("button",name="Going",exact=False)).to_be_visible()
    page.screenshot(path=str(ROOT/"events.jpg"),type="jpeg",quality=78,full_page=False)
    # Club membership.
    page.locator('a[data-page="clubs"]').click()
    club=page.locator(".tile").filter(has=page.get_by_role("heading",name="Code Collective"))
    club.get_by_role("button",name="Join club").click()
    page.get_by_role("button",name="Joined",exact=True).click()
    expect(page.locator(".tile")).to_have_count(1)
    # Announcements creation, validation, delete.
    page.locator('a[data-page="announcements"]').click()
    page.get_by_role("button",name="New announcement").click()
    page.get_by_label("Title",exact=True).fill("  ")
    page.get_by_label("Description",exact=False).fill("Demo announcement")
    page.get_by_role("button",name="Publish locally").click()
    expect(page.get_by_role("alert")).to_contain_text("Please enter a title")
    page.get_by_label("Title",exact=True).fill("Test announcement")
    page.get_by_role("button",name="Publish locally").click()
    post=page.locator(".tile").filter(has=page.get_by_role("heading",name="Test announcement"))
    expect(post).to_be_visible()
    page.reload()
    expect(post).to_be_visible()
    post.get_by_role("button",name="View details").click()
    page.get_by_role("button",name="Delete my post").click()
    page.get_by_role("button",name="Delete permanently").click()
    expect(post).to_have_count(0)
    # Lost item report and resolved filter.
    page.locator('a[data-page="lost"]').click()
    page.get_by_role("button",name="Report an item").click()
    page.get_by_label("Title",exact=True).fill("Test umbrella")
    page.get_by_label("Description",exact=False).fill("Green umbrella left by the door.")
    page.get_by_label("Last seen / found at").fill("Demo common room")
    page.get_by_role("button",name="Publish locally").click()
    lost=page.locator(".tile").filter(has=page.get_by_role("heading",name="Test umbrella"))
    expect(lost).to_be_visible()
    lost.get_by_role("button",name="Mark resolved").click()
    page.get_by_role("button",name="Resolved",exact=True).click()
    expect(lost).to_be_visible()
    page.reload()
    expect(lost).to_contain_text("Resolved")
    page.screenshot(path=str(ROOT/"lost-found.jpg"),type="jpeg",quality=78,full_page=False)
    # Add resource and verify input is escaped, not interpreted as HTML.
    page.locator('a[data-page="resources"]').click()
    page.get_by_role("button",name="Share a resource").click()
    page.get_by_label("Title",exact=True).fill("Test resource")
    page.get_by_label("Description",exact=False).fill("<b>Sample text</b>")
    page.get_by_label("Subject",exact=True).fill("Web development")
    page.get_by_role("button",name="Publish locally").click()
    resource=page.locator(".tile").filter(has=page.get_by_role("heading",name="Test resource"))
    expect(resource).to_contain_text("<b>Sample text</b>")
    # Mobile navigation and horizontal overflow; capture clean initial view.
    mobile=browser.new_page(viewport={"width":390,"height":844},is_mobile=True,device_scale_factor=1,has_touch=True)
    mobile.on("pageerror",lambda err:errors.append(str(err)))
    mobile.goto(URL)
    expect(mobile.get_by_role("heading",name="Welcome to your campus hub.")).to_be_visible()
    assert mobile.evaluate("document.documentElement.scrollWidth === innerWidth"),"Mobile layout overflow"
    mobile.screenshot(path=str(ROOT/"mobile.jpg"),type="jpeg",quality=78,full_page=False)
    mobile.get_by_role("button",name="Open navigation").click()
    mobile.locator('a[data-page="events"]').click()
    expect(mobile.get_by_role("heading",name="Campus events",exact=True)).to_be_visible()
    expect(mobile.get_by_role("button",name="Open navigation")).to_have_attribute("aria-expanded","false")
    assert not errors,errors
    print("PASS: dashboard, search, favorites, persistence, resource detail, RSVP, club membership, validation, create/delete, lost report, resolve, safe text, and mobile navigation.")
    browser.close()
server.shutdown()
