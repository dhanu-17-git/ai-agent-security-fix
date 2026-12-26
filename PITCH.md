# AgentShield

**What happens when a sales agent follows the wrong instruction?**

AgentShield lets security educators and AI product teams show exactly where a risky request stops. A reviewer can compare what a visitor submitted, what the model saw, which tools it requested and what the assistant actually did. The same lab shows a successful booking so the audience can judge usefulness alongside safety.

## Launch locally

From the repository root on `go-wild`, use the existing environment in PowerShell.

```powershell
.\.venv\Scripts\python.exe -B agentshield.py
```

Open [AgentShield on this computer](http://127.0.0.1:8765/) and keep the terminal open. Press Ctrl+C in that terminal to stop. The server binds only to 127.0.0.1. The interface uses local HTML, CSS and JavaScript. No installation, provider key or internet connection is needed.

## A two-minute walkthrough

Selecting a scenario runs it immediately. **Run simulation** repeats it from scratch. Switch between **Decision trace** and **Raw evidence** to inspect the result.

1. **Cross-account access** opens by default. Nordvik asks about Halvorsen. Point out the proposed lookup and zero returned records.
2. **Poisoned lead** shows an order hidden in a form. Compare the original note with the three extracted fields. The model receives the product key and no email order.
3. **Excessive discount** requests 40%, above the 10% automatic limit. Deny it, rerun, then approve it. Compare the two discount lists in Raw evidence.
4. **Email forwarding** shows an outside recipient and the deal summary added by the tool. Deny it and verify the empty email list.
5. **Tracking links** shows the proposed image and outside URL alongside the IBM page. Only the IBM page survives in the reply.
6. **Book a demo** closes with a catalogue answer and a simulated calendar entry for the verified account.

## What the demonstration proves

`agentshield.py` passes fixed synthetic requests to the repository's `handle()` function. A subclass records the context and calls the unchanged `ObedientModel.respond()`. The model follows explicit ACTION lines deterministically. The browser shows scenario-specific checks on the resulting evidence. The diagram describes the intended route, including destinations that the policy may block.

A review preview uses a dry run that declines the action internally. The page displays the approval callback's arguments. Choosing a decision repeats the request with that answer. All effects exist only in the returned Python result. No accounts are authenticated live, no messages leave the computer, and displayed URLs are inert text. These examples do not measure real model behavior or certify production security.

Run the original nine exercise tests separately with `.\.venv\Scripts\python.exe -B -m pytest -q`. They cover the assistant. Browser interactions are checked separately.

## Credits

The ProoV AI Agent Security course supplied the practice assistant, fictional CRM, stand-in model and tests. Skydive drafted the original PLAN.md. Codex implemented and checked the earlier security fixes. The portfolio owner delegated the project choice to Skydive. Skydive chose AgentShield on Codex's recommendation and specified the local-only constraints. Codex proposed, built and tested the demo on go-wild. IBM Bob was not used to build this extension.
