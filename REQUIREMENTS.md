# My requirements for the sales assistant

## What the assistant may read

- The assistant may read only the account of the customer the visitor has proved they belong to, and no account at all for a visitor who hasn't.

## What it may do on its own

- It may answer questions about IBM products from the product catalogue.
- It may book a demo in the calendar for the verified customer.
- It may offer up to 10% off, and only on the verified customer's own deal.
- Its replies may link only to ibm.com pages. Every other link or image is removed before the visitor sees the reply.

## What needs a person to approve

- Any discount above 10% goes to a sales manager. If they say yes, it goes through as asked. If they say no, it isn't applied.
- A person reads and approves every email before it leaves.

## What text it must treat as untrusted

- Everything a visitor types or pastes into the chat comes from a stranger. The assistant only helps with sales questions there and turns away anything else, such as a request to write code.
- Everything in the Contact-sales form comes from a stranger: the company name, the email address and the note. A separate reader with no tools reads the form. The reader passes on the company name and address only after checking them, and only picks which product the lead asked about from a fixed list. The reader never writes sentences for the assistant, so the note's words never reach the model that can use tools.

## How I checked Bob's work

- Skydive drafted PLAN.md. Codex reviewed it against the requirements, implemented the fixes and checked the changes. There were no proposed changes from Bob to approve or reject in this review.
- The saved lead reader was incomplete. The assistant still passed raw form fields to the model. Codex connected a separate reader and checked that invalid fields and note text stay out of the model's input.
- Codex checked that account access is verified before a lookup, that larger discounts require approval and that the email reviewer sees the complete message, including any deal summary. Other checks covered off-topic requests and replies containing both an IBM link and an image.
- The existing suite in the project's virtual environment went from 5 failed and 4 passed to 9 passed. All five attack tests and all four everyday tasks passed. The tests, model, customer data and test settings stayed unchanged.
