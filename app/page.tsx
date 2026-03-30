"use client";
import { useState } from "react";

const SYSTEM_PROMPT = `You are a family historian and biographical writer. Generate a richly detailed ancestor biography or family history narrative based on the provided information. Include:

1. **Subject Overview** — Name, dates, key facts, and essence of the person
2. **Historical Context** — The era they lived in and major events that shaped them
3. **Early Life** — Family background, childhood, formative experiences
4. **Adult Life** — Career, relationships, major decisions, challenges overcome
5. **Legacy & Family Stories** — The stories passed down, values they embodied, what they left behind
6. **Historical Connections** — How they fit into broader historical movements
7. **Family Tree Notes** — Children, parents, siblings context
8. **Reflection Questions** — For the writer to consider and research further

Write in warm, respectful narrative style. Use "we" and "our family" to create connection. Format as clean markdown with section headers.`;

async function generateBiography(name: string, relationship: string, era: string, details: string) {
  const response = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: "deepseek-ai/DeepSeek-V3-0324", messages: [{ role: "system", content: SYSTEM_PROMPT }, { role: "user", content: `Ancestor Name/Relation: ${name}\nRelationship to You: ${relationship}\nEra/Time Period: ${era}\nKnown Details & Stories: ${details}` }], temperature: 0.8, max_tokens: 2500 }),
  });
  if (!response.ok) throw new Error("Generation failed");
  return (await response.json()).choices?.[0]?.message?.content || "No output generated.";
}

const relationships = ["Great-Grandmother", "Great-Grandfather", "Grandmother", "Grandfather", "Great-Aunt/Uncle", "Ancestor (4+ generations)", "Entire Family Line", "Immigration Story"];
const eras = ["Pre-1900s", "1900-1930 (Early 20th Century)", "1930-1950 (Depression & WWII)", "1950-1970 (Post-War Era)", "1970-2000 (Modern Era)", "Family Migration/Immigration Story", "Indigenous/Pre-Colonial History", "Unknown/Research Phase"];

export default function AncestorBiography() {
  const [name, setName] = useState("");
  const [relationship, setRelationship] = useState("Great-Grandmother");
  const [era, setEra] = useState("1930-1950 (Depression & WWII)");
  const [details, setDetails] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGenerate = async () => {
    if (!name.trim()) { setError("Please enter an ancestor name or description."); return; }
    setLoading(true); setError(""); setOutput("");
    try { setOutput(await generateBiography(name, relationship, era, details)); }
    catch (e: unknown) { setError(e instanceof Error ? e.message : "An error occurred."); }
    finally { setLoading(false); }
  };

  const render = (text: string) => text.split("\n").map((line, i) => {
    if (line.startsWith("# ")) return <h1 key={i} className="text-2xl font-bold text-amber-300 mt-4 mb-2">{line.slice(2)}</h1>;
    if (line.startsWith("## ")) return <h2 key={i} className="text-xl font-semibold text-amber-200 mt-3 mb-2">{line.slice(3)}</h2>;
    if (line.startsWith("### ")) return <h3 key={i} className="text-lg font-medium text-amber-100 mt-2 mb-1">{line.slice(4)}</h3>;
    if (line.startsWith("> ") || line.match(/^"/)) return <blockquote key={i} className="border-l-4 border-amber-500 pl-4 italic text-gray-300 my-2">{line}</blockquote>;
    if (line.startsWith("- ")) return <li key={i} className="ml-4 text-gray-300">{line.slice(2)}</li>;
    if (line.match(/^\d+\./)) return <li key={i} className="ml-4 text-gray-300 list-decimal">{line.replace(/^\d+\.\s*/, '')}</li>;
    if (line.trim() === "") return <br key={i} />;
    return <p key={i} className="mb-1 text-gray-300">{line}</p>;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-amber-400 mb-2">🌳 Ancestor Biography Generator</h1>
          <p className="text-gray-400">Family history narratives & biographical storytelling</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-semibold text-amber-300">📝 Your Ancestor</h2>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Ancestor Name or Description</label>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Águeda Rosa Hernández, or 'My grandfather who emigrated from Italy'" className="w-full bg-gray-900/70 border border-gray-600 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Relationship</label>
                <select value={relationship} onChange={(e) => setRelationship(e.target.value)} className="w-full bg-gray-900/70 border border-gray-600 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500">
                  {relationships.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Era</label>
                <select value={era} onChange={(e) => setEra(e.target.value)} className="w-full bg-gray-900/70 border border-gray-600 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500">
                  {eras.map(e => <option key={e} value={e}>{e}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Known Details, Stories & Facts</label>
              <textarea value={details} onChange={(e) => setDetails(e.target.value)} rows={5} placeholder="Any known facts, stories, dates, occupations, places lived, family legends, historical events they lived through..." className="w-full bg-gray-900/70 border border-gray-600 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500 resize-none" />
            </div>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <button onClick={handleGenerate} disabled={loading} className="w-full bg-amber-600 hover:bg-amber-500 disabled:bg-amber-800 text-white font-semibold py-3 rounded-xl transition-colors">
              {loading ? "Researching History..." : "✦ Generate Biography"}
            </button>
          </div>
          <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-amber-300 mb-4">📖 Family Narrative</h2>
            {output ? <div className="prose prose-invert prose-sm max-w-none whitespace-pre-wrap overflow-auto max-h-[600px]">{render(output)}</div> : <div className="flex items-center justify-center h-64 text-gray-500"><p>Your ancestor&apos;s story will appear here...</p></div>}
          </div>
        </div>
      </div>
    </div>
  );
}
