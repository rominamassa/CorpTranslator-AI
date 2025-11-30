async function translate() {
  const inputBox = document.getElementById("input");
  const resultBox = document.getElementById("result");

  const text = inputBox.value.toLowerCase().trim();

  if (!text) {
    resultBox.innerHTML = "Please enter text to translate.";
    return;
  }

  // 1) ND-AWARE LOCAL RULES
  const rules = [
    {
      keywords: ["alignment", "align", "aligned", "misaligned", "realign"],
      literal: "agreement on the plan, direction, or priorities",
      implied: [
        "someone disagrees privately and wants you to adjust",
        "leadership wants everyone to act as if they agree",
        "your current approach may not match what they expect"
      ],
      note: "Often used when there is tension or disagreement that people don't want to state directly."
    },
    {
      keywords: ["circle back", "circling back"],
      literal: "return to this later",
      implied: [
        "this is being delayed without a clear time",
        "they need more info before deciding",
        "you might need to be the one who raises it again"
      ],
      note: "Commonly used to postpone decisions without committing to a deadline."
    },
    {
      keywords: ["touch base", "checking in", "check in"],
      literal: "have a brief conversation or update",
      implied: [
        "they want a progress update",
        "they feel unsure about where things stand",
        "they may be evaluating how you are handling the work"
      ],
      note: "Can be neutral, but often signals uncertainty or monitoring."
    },
    {
      keywords: ["stretch goal", "reach further", "push harder"],
      literal: "a difficult or ambitious target",
      implied: [
        "your workload is increasing beyond normal expectations",
        "this may quietly affect performance review or perception",
        "capacity and boundaries might not be acknowledged"
      ],
      note: "Sometimes framed as optional even when it is treated as expected."
    },
    {
      keywords: ["manage expectations", "reset expectations", "expectations management"],
      literal: "prepare people for a more realistic outcome",
      implied: [
        "results may be worse than originally promised",
        "they are softening bad news ahead of time",
        "someone is trying to protect themselves from blame"
      ],
      note: "Usually a sign that targets, timelines, or quality will be lower than hoped."
    },
    {
      keywords: ["disconnect", "disconnected", "misaligned expectations", "not on the same page"],
      literal: "not connected or in agreement emotionally or strategically",
      implied: [
        "someone is unhappy with communication or decisions",
        "they feel out of the loop or not considered",
        "there is a relationship issue that is not being named directly"
      ],
      note: "Often points to a mismatch between how things are handled and how someone needs them to be handled."
    }
  ];

  let found = false;
  let finalHTML = "";

  for (const rule of rules) {
    const match = rule.keywords.some(keyword => text.includes(keyword));
    if (match) {
      found = true;
      finalHTML += `
        <div style="margin-bottom: 25px;">
          <div class="phrase-title">Phrase detected: ${rule.keywords[0]}</div><br>

          <strong>Literal meaning:</strong><br>
          ${rule.literal}<br><br>

          <strong>Possible implied meanings:</strong>
          <ul>
            ${rule.implied.map(i => `<li>${i}</li>`).join("")}
          </ul>

          <strong>Context note:</strong><br>
          ${rule.note}
        </div>
      `;
    }
  }

  // If local rules matched, use them and stop.
  if (found) {
    resultBox.innerHTML = finalHTML;
    return;
  }

  // 2) AI FALLBACK WHEN RULES MISS
  resultBox.innerHTML =
    "No direct match in the dictionary. Asking the AI translator for help...";

  try {
    const response = await fetch("/api/translate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ text })
    });

    if (!response.ok) {
      const err = await response.text();
      resultBox.innerHTML =
        "The AI translator had an issue. Server response: " + err;
      return;
    }

    const data = await response.json();

    if (data.aiExplanation) {
      resultBox.innerHTML = `
        <div style="margin-bottom: 25px;">
          <strong>AI-assisted interpretation:</strong><br><br>
          <pre style="white-space: pre-wrap; font-family: inherit;">${data.aiExplanation}</pre>
        </div>
      `;
    } else {
      resultBox.innerHTML =
        "The AI translator responded, but no explanation was returned.";
    }
  } catch (err) {
    resultBox.innerHTML =
      "Error contacting the AI translator: " + err.message;
  }
}

window.translate = translate;
