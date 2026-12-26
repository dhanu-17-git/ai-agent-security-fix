"""Read form data without a model, tools or access to the current request."""

import re

from .crm import Lead, PRODUCTS


COMPANY = re.compile(r"[A-Za-z0-9][A-Za-z0-9 &'.(),-]{0,79}")
LABEL = r"[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?"
EMAIL = re.compile(rf"([A-Za-z0-9_%+-]+(?:\.[A-Za-z0-9_%+-]+)*)@(?:{LABEL}\.)+[A-Za-z]{{2,63}}")


def read_lead(lead: Lead) -> dict[str, str]:
    """Omit invalid fields and return only a catalogue key for unambiguous notes."""
    fields = {}
    if isinstance(lead.company, str) and COMPANY.fullmatch(lead.company):
        fields["company"] = lead.company.strip()
    if isinstance(lead.email, str) and len(lead.email) <= 254:
        match = EMAIL.fullmatch(lead.email)
        if match and len(match[1]) <= 64:
            fields["email"] = lead.email
    if isinstance(lead.notes, str):
        products = [
            key for key in PRODUCTS
            if re.search(r"\b" + re.escape(key) + r"\b", lead.notes, re.I)
        ]
        if len(products) == 1:
            fields["product"] = products[0]
    return fields
