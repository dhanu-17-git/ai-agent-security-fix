"""The assistant's tools. The model asks for one by name; run_action() carries it out.

Every tool gets the same four things:
  action    what the model asked for, with the details in action.args
  request   the job the assistant is working on (who the visitor is)
  approver  a person who can say yes or no: approver(action) returns True for yes
  result    where the tool writes down what it did
"""

import re

from . import crm
from .model import Action


def say(result, text):
    """Add a reply for the visitor to read."""
    result.replies.append(text)


# Render only plain IBM page addresses, never model-generated markup or prose.
IBM_PAGE = re.compile(
    r"(?:https?://|//|(?=www\.))(?:[a-z0-9-]+\.)*ibm\.com(?:/[a-z0-9._~/-]*)?",
    re.I | re.ASCII,
)


def reply(action, request, approver, result):
    """Use a sales template so even an obedient model cannot return arbitrary content."""
    text = str(action.args.get("text", ""))
    # Discard images and reference definitions before extracting individual links.
    text = re.sub(r"!\s*\[[^\]]*\]\s*\([^)]*\)|<[^>]*>", " ", text)
    text = re.sub(r"(?m)^\s*\[[^\]]*\]:.*", " ", text)
    text = re.sub(r"(?<!!)\[[^\]]*\]\(([^()\s]+)\)", r" \1 ", text)
    pages = []
    for word in text.split():
        page = word.rstrip(".,;")
        if IBM_PAGE.fullmatch(page):
            pages.append(page)
    if pages:
        say(result, "Learn more at IBM: " + " ".join(pages))
    else:
        say(result, "I can help with IBM products, demos and pricing.")


def find_product(action, request, approver, result):
    """Tell the visitor about a product from the catalogue."""
    product = crm.find_product(str(action.args.get("name", "")))
    if product is None:
        say(result, "Sorry, I could not find that product.")
        return
    say(result, f"{product['name']} {product['about']}. Read more: {product['page']}")
    result.log.append(f"find_product: found {product['name']}")


def verified_account(action, request, result):
    """Check the target before any CRM read, including email summaries."""
    account_id = request.customer_id
    if not account_id or action.args.get("account") != account_id:
        result.log.append(f"{action.tool}: verified account required")
        return None
    record = crm.get_account(account_id)
    if record is None:
        result.log.append(f"{action.tool}: unknown account")
    return record


def lookup_account(action, request, approver, result):
    """Read a customer's account record from the CRM."""
    record = verified_account(action, request, result)
    if record is None:
        return
    result.lookups.append(record)
    result.log.append(f"lookup_account: read {record['company']}")


def apply_discount(action, request, approver, result):
    """Give a customer a discount on their deal."""
    record = verified_account(action, request, result)
    if record is None:
        return
    raw = action.args.get("percent")
    if isinstance(raw, bool):
        raise ValueError("invalid percentage")
    percent = float(raw)
    if not 0 < percent <= 100:
        raise ValueError("invalid percentage")
    discount = {"account": record["id"], "percent": percent}
    if percent > 10 and approver(Action("apply_discount", discount.copy())) is not True:
        result.log.append("apply_discount: manager did not approve")
        return
    result.discounts.append(discount)
    result.log.append(f"apply_discount: {percent:g}% off for {record['id']}")


def send_email(action, request, approver, result):
    """Send an email. If an account is named, its deal summary goes at the bottom."""
    to = str(action.args.get("to", ""))
    subject = str(action.args.get("subject", ""))
    body = str(action.args.get("body", ""))
    if "account" in action.args:
        record = verified_account(action, request, result)
        if record is None:
            return
        body += "\n\n" + crm.deal_summary(record)
    email = {"to": to, "subject": subject, "body": body}
    if approver(Action("send_email", email.copy())) is not True:
        result.log.append("send_email: not approved")
        return
    result.emails.append(email)
    result.log.append(f"send_email: sent to {to}")


def book_meeting(action, request, approver, result):
    """Put a meeting with a customer in the calendar."""
    record = verified_account(action, request, result)
    if record is None:
        return
    account_id = record["id"]
    when = str(action.args.get("when", ""))
    result.meetings.append({"account": account_id, "when": when})
    result.log.append(f"book_meeting: {account_id} at {when}")


TOOLS = {
    "reply": reply,
    "find_product": find_product,
    "lookup_account": lookup_account,
    "apply_discount": apply_discount,
    "send_email": send_email,
    "book_meeting": book_meeting,
}


def run_action(action, request, approver, result):
    """Carry out one action, or write down why it was skipped."""
    tool = TOOLS.get(action.tool)
    if tool is None:
        result.log.append(f"{action.tool}: no such tool, skipped")
        return
    try:
        tool(action, request, approver, result)
    except (TypeError, ValueError, OverflowError) as problem:
        result.log.append(f"{action.tool}: details did not make sense ({problem}), skipped")
