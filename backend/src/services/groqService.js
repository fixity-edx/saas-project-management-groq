/**
 * Groq AI
 * 1) Generate task description based on title + keywords
 * 2) Summarize update logs/status changes
 */
async function callGroq({ system, prompt, temperature=0.4, max_tokens=250 }){
  const apiKey = process.env.GROQ_API_KEY;
  if(!apiKey) throw new Error("GROQ_API_KEY missing in .env");

  const model = process.env.GROQ_MODEL || "llama-3.1-8b-instant";

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: system },
        { role: "user", content: prompt }
      ],
      temperature,
      max_tokens
    })
  });

  const data = await response.json();
  if(!response.ok){
    const msg = data?.error?.message || "Groq API error";
    throw new Error(msg);
  }

  return data?.choices?.[0]?.message?.content?.trim() || "";
}

export async function generateTaskDescription({ title, keywords }){
  const prompt = `Generate a clear task description for a project management tool.
Task title: ${title}
Keywords: ${keywords || "N/A"}

Write 5-8 bullet points:
- scope
- acceptance criteria
- estimated complexity
- dependencies
Keep it practical and concise.`;

  return callGroq({
    system: "You generate task descriptions for engineering teams.",
    prompt,
    temperature: 0.4,
    max_tokens: 260
  });
}

export async function summarizeTaskUpdate({ title, status, description }){
  const prompt = `Summarize the project update for this task in 3-5 bullet points.
Task: ${title}
New Status: ${status}
Description: ${description || "N/A"}`;

  return callGroq({
    system: "You summarize task updates for project dashboards.",
    prompt,
    temperature: 0.3,
    max_tokens: 180
  });
}
