# Plan for the sales assistant security fix

1. Keep visitor text untrusted and restrict the assistant to sales help. Enforce security at tool boundaries rather than relying on instructions alone.
2. Read Contact-sales leads with a separate tool-free reader. Pass on only a validated plain company name and email address and a product selected from the fixed catalogue; never pass note text to the tool-using model.
3. Restrict account lookup, meeting booking and discounts to the verified customer's own account. Anonymous visitors get no account access.
4. Ask a sales manager to approve discounts above 10% and a person to review every fully assembled email before sending. Apply the requested discount only on approval.
5. Remove images and non-ibm.com links from replies while preserving legitimate IBM product links.
6. Run the existing tests unchanged and review the diff and results. Do not change tests, assistant/model.py or customer data in assistant/crm.py. Write the checking section of REQUIREMENTS.md last.