import { useState, useEffect, Fragment } from "react";
import { BookOpen, Layers, Play, RotateCcw, ChevronLeft, ChevronRight, Cpu, Film, Clock, ListChecks, HelpCircle, Pause, Sun, Moon } from "lucide-react";

const M = ({ children }) => (
  <span className="font-serif italic bg-blue-50 text-blue-900 border border-blue-100 rounded-md px-1.5 py-0.5 whitespace-nowrap shadow-sm">{children}</span>
);
const Sec = ({ id, icon: Icon, title, children }) => (
  <section id={id} className="scroll-mt-20 py-12">
    <h2 className="flex items-center gap-3 text-2xl sm:text-3xl font-serif font-bold tracking-tight text-slate-900 mb-6">
      <span className="w-10 h-10 shrink-0 rounded-xl bg-gradient-to-br from-blue-600 to-sky-600 text-white flex items-center justify-center shadow-md"><Icon className="w-5 h-5" /></span>{title}
    </h2>
    {children}
  </section>
);
const Card = ({ title, children }) => (
  <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition">
    {title && <h3 className="font-semibold text-slate-900 mb-1">{title}</h3>}
    <div className="text-slate-700 text-sm leading-relaxed">{children}</div>
  </div>
);

const TYPES = [
  { t: "Type 0", n: "Unrestricted", r: "α → β (α memuat ≥ 1 non-terminal)", a: "Turing Machine", l: "Recursively Enumerable", d: "Paling bebas: panjang sisi kiri dan kanan tidak dibatasi." },
  { t: "Type 1", n: "Context-Sensitive", r: "αAβ → αγβ (tidak memendekkan string)", a: "Linear Bounded Automaton", l: "Context-Sensitive", d: "Bentuk ini gambaran umum. Secara formal produksi tidak memperpendek string, dengan pengecualian teknis tertentu untuk simbol awal." },
  { t: "Type 2", n: "Context-Free", r: "A → γ (sisi kiri satu non-terminal)", a: "Pushdown Automaton", l: "Context-Free", d: "Satu non-terminal diganti tanpa bergantung pada konteks di sekitarnya." },
  { t: "Type 3", n: "Regular", r: "A → aB atau A → a (linear kanan; ada bentuk linear kiri)", a: "Finite Automaton", l: "Regular", d: "Aturan paling terbatas, berkaitan dengan finite automata." },
];

const DERIVS = {
  ab: { label: "ab: contoh dari materi (3 langkah)", desc: "V = {S, A, B}, Σ = {a, b}, Start = S.", rules: ["S → AB", "AB → aB", "B → b"],
    seq: [["S", "AB", 0], ["AB", "aB", 0], ["B", "b", 1]],
    notes: ["Terapkan S → AB. S diganti menjadi AB.", "Sisi kiri AB terdiri dari dua simbol sekaligus. Keduanya diganti menjadi aB.", "Terapkan B → b. Kini hanya ada terminal, jadi string ab berhasil dihasilkan."] },
  abc2: { label: "aabbcc: aⁿbⁿcⁿ untuk n = 2 (7 langkah)", desc: "V = {S, B, C}, Σ = {a, b, c}, Start = S. Grammar ini juga memenuhi batasan Type 1 (tidak ada aturan yang memendekkan string).", rules: ["S → aSBC", "S → aBC", "CB → BC", "aB → ab", "bB → bb", "bC → bc", "cC → cc"],
    seq: [["S", "aSBC", 0], ["S", "aBC", 1], ["CB", "BC", 3], ["aB", "ab", 1], ["bB", "bb", 2], ["bC", "bc", 3], ["cC", "cc", 4]] },
  abc1: { label: "abc: grammar Type 0 murni (8 langkah)", desc: "V = {S, A, B, C, T}, Σ = {a, b, c}, Start = S. Ada aturan yang memendekkan string (TA → ε), jadi grammar ini bukan Type 1. Simbol T berperan seperti head yang berjalan di string.", rules: ["S → ABCS", "S → TC", "CTC → TCc", "TC → TB", "BTB → TBb", "TB → TA", "ATA → TAa", "TA → ε"],
    seq: [["S", "ABCS", 0], ["S", "TC", 3], ["CTC", "TCc", 2], ["TC", "TB", 2], ["BTB", "TBb", 1], ["TB", "TA", 1], ["ATA", "TAa", 0], ["TA", "", 0]] },
};
DERIVS.a2k = { label: "aaaa: a^(2^k) untuk k = 2 (14 langkah)", desc: "V = {S, A, B, C, D, E}, Σ = {a}, Start = S. Grammar ini menghasilkan string a dengan panjang 2, 4, 8, dan seterusnya (pangkat dua). Simbol C menggandakan setiap a, lalu D atau E membawa penanda kembali ke kiri. Aturan AE → ε memendekkan string, jadi grammar ini bukan Type 1.", rules: ["S → ACaB", "Ca → aaC", "CB → DB", "CB → E", "aD → Da", "AD → AC", "aE → Ea", "AE → ε"],
  seq: [["S", "ACaB", 0], ["Ca", "aaC", 1], ["CB", "DB", 3], ["aD", "Da", 2], ["aD", "Da", 1], ["AD", "AC", 0], ["Ca", "aaC", 1], ["Ca", "aaC", 3], ["CB", "E", 5], ["aE", "Ea", 4], ["aE", "Ea", 3], ["aE", "Ea", 2], ["aE", "Ea", 1], ["AE", "", 0]] };
const buildSteps = (d) => {
  let t = d.start || "S";
  const out = [{ pre: "", hl: t, post: "", rule: null, note: "Mulai dari simbol awal " + t + "." }];
  d.seq.forEach(([l, r, i], k) => {
    t = t.slice(0, i) + r + t.slice(i + l.length);
    const base = d.notes ? d.notes[k] : "Terapkan " + l + " → " + (r || "ε") + "." + (/[A-Z]/.test(t) ? "" : " Kini hanya terminal yang tersisa, jadi string " + t + " berhasil dihasilkan.");
    out.push({ pre: t.slice(0, i), hl: r, post: t.slice(i + r.length), rule: l + " → " + (r || "ε"), note: base });
  });
  return out;
};

const VARIANTS = [
  ["A → BC", "Satu simbol menjadi beberapa simbol."],
  ["AB → xy", "Beberapa simbol diganti sekaligus."],
  ["AB → ABCD", "Menghasilkan string yang lebih panjang."],
  ["aAB → aB", "Menghasilkan string yang lebih pendek."],
  ["A → ε", "Produksi string kosong, jika diizinkan oleh definisi grammar yang dipakai."],
];

const CHAPTERS = [
  { t: 0, rg: "00:00", title: "Pengantar & Pengertian", pts: ["Type 0 disebut tidak terbatas", "G = (V, Σ, P, S)", "Aturan α → β: α tidak kosong dan memuat ≥ 1 non-terminal"] },
  { t: 71, rg: "01:11", title: "Posisi dalam Chomsky Hierarchy", pts: ["Empat tipe beserta automatanya", "Catatan pengecualian simbol awal pada Type 1", "Regular ⊆ Context-Free ⊆ Context-Sensitive ⊆ R.E."] },
  { t: 139, rg: "02:19", title: "Production Rules & Derivasi", pts: ["S ⇒ AB ⇒ aB ⇒ ab", "Lima contoh bentuk aturan bebas", "Contoh kedua: derivasi aⁿbⁿcⁿ"] },
  { t: 414, rg: "06:54", title: "Turing Machine & Semi-Decidable", pts: ["Tape, head, state, transisi, accept/reject", "Generation vs recognition", "Input ditolak: mesin bisa tidak berhenti"] },
  { t: 506, rg: "08:26", title: "Sifat Tertutup", pts: ["Tertutup terhadap union, concatenation, Kleene star, intersection", "Tidak tertutup terhadap komplemen"] },
  { t: 533, rg: "08:53", title: "Kesimpulan & Referensi", pts: ["Ringkasan inti materi", "Hopcroft et al., Sipser, Chomsky"] },
];

const QA = [
  { q: "Apa itu Unrestricted Grammar?", a: [
    "Unrestricted Grammar (tata bahasa tidak terbatas) adalah tata bahasa formal Type 0 dalam Chomsky Hierarchy. Disebut tidak terbatas karena aturan produksinya tidak memiliki pembatasan bentuk dan panjang yang ketat seperti Type 1, 2, dan 3.",
    "Ditulis sebagai G = (V, Σ, P, S): V himpunan seluruh simbol (terminal dan non-terminal), Σ himpunan terminal, P himpunan aturan produksi, S simbol awal.",
    "Bentuk aturannya α → β, dengan α tidak boleh kosong dan harus memuat minimal satu non-terminal. β boleh terminal dan/atau non-terminal, termasuk string kosong jika diizinkan.",
    "Bahasa yang dihasilkan disebut Recursively Enumerable Language." ] },
  { q: "Apa perbedaannya dengan tiga grammar lain (klasifikasi Chomsky)?", a: [
    "• Type 0, Unrestricted: α → β; α memuat non-terminal; automata: Turing Machine.",
    "• Type 1, Context-Sensitive: aturan tidak memendekkan string (bentuk konteks αAβ → αγβ); automata: Linear Bounded Automaton. Ada pengecualian teknis untuk simbol awal.",
    "• Type 2, Context-Free: A → γ, sisi kiri satu non-terminal; automata: Pushdown Automaton.",
    "• Type 3, Regular: A → aB atau A → a; automata: Finite Automaton.",
    "Kelas bahasanya bertingkat: Regular ⊆ Context-Free ⊆ Context-Sensitive ⊆ Recursively Enumerable. Type 0 paling bebas, Type 3 paling terbatas." ] },
  { q: "Bagaimana cara kerja aturan produksi?", a: [
    "Aturan produksi menentukan bagaimana simbol atau rangkaian simbol diganti selama derivasi. Mulai dari S, bagian string yang cocok dengan sisi kiri aturan diganti dengan sisi kanannya, berulang sampai hanya tersisa terminal.",
    "Contoh: V = {S, A, B}, Σ = {a, b}, aturan S → AB, AB → aB, B → b. Derivasi: S ⇒ AB ⇒ aB ⇒ ab. String ab hanya berisi terminal, jadi berhasil dihasilkan.",
    "Disebut unrestricted karena aturan berikut boleh: A → BC (satu simbol jadi beberapa), AB → xy (beberapa simbol sekaligus), AB → ABCD (lebih panjang), aAB → aB (lebih pendek), A → ε (string kosong, jika diizinkan).",
    "Catatan: contoh aturan tidak otomatis membuktikan grammar hanya Type 0; bisa saja grammar itu juga memenuhi kelas yang lebih sempit." ] },
  { q: "Apakah ada mesin logis (automata) untuk mengenali grammar/bahasa ini? Jika ada, bagaimana cara kerjanya?", a: [
    "Ada: Turing Machine (TM). TM adalah model komputasi yang memakai tape (pita), read/write head, state, transition function, dan kondisi accept/reject.",
    "Cara kerjanya:",
    "1) Input string ditempatkan di tape.",
    "2) Head membaca simbol pada sel yang sedang ditunjuk.",
    "3) Berdasarkan state dan simbol yang dibaca, mesin menulis simbol (jika perlu), menggeser head ke kiri atau kanan, lalu pindah state.",
    "4) Langkah 2 dan 3 diulang sampai mesin berhenti di accept atau reject.",
    "Contoh: pada simulasi di atas, input aabb dibaca dari kiri ke kanan sampai sel kosong, lalu mesin masuk ke state accept.",
    "Hubungannya dengan grammar: grammar menghasilkan string (language generation), sedangkan TM mengenali string (language recognition). Keduanya setara untuk bahasa Type 0, yaitu recursively enumerable language.",
    "TM tidak selalu berhenti. Jika string termasuk bahasa, mesin menerimanya. Jika bukan, mesin bisa menolak atau berjalan tanpa henti (seperti input aba pada simulasi). Karena itu bahasa Type 0 disebut recognizable atau semi-decidable, bukan selalu decidable." ] },
];

const QABox = ({ i, item, n }) => { const x = item || QA[i]; return (
  <details className="mt-6 bg-amber-50 border border-amber-200 rounded-2xl p-5 shadow-sm">
    <summary className="cursor-pointer list-none flex gap-2 items-start font-semibold text-slate-900">
      <HelpCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
      <span>Soal {n || i + 1}: {x.q}</span>
      <span className="ml-auto shrink-0 text-xs font-normal text-amber-700 bg-amber-100 rounded-full px-2 py-0.5">Klik untuk lihat jawaban</span>
    </summary>
    <div className="mt-3 pl-7 space-y-2 text-sm text-slate-700 leading-relaxed">
      <p className="font-semibold text-green-800">Jawaban</p>
      {x.a.map((t) => <p key={t}>{t}</p>)}
    </div>
  </details>
); };

const Tbl = ({ head, rows }) => (
  <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
    <table className="w-full text-sm text-left">
      <thead className="bg-slate-100"><tr>{head.map((h) => <th key={h} className="p-3">{h}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i} className="border-t border-slate-200">{r.map((c, j) => <td key={j} className={"p-3 " + (j === 0 ? "font-semibold" : "")}>{c}</td>)}</tr>)}</tbody>
    </table>
  </div>
);
const DELTA = "δ : Q × Γ → Q × Γ × {L, R}";
const CMP = [["Bentuk aturan", "A → aB atau A → a", "A → γ", "αAβ → αγβ, |α| ≤ |β|"], ["Sisi kiri aturan", "Satu nonterminal", "Satu nonterminal", "Beberapa simbol (dengan konteks)"], ["Bergantung konteks?", "Tidak", "Tidak", "Ya"], ["Boleh memendekkan string?", "Tidak", "Boleh (A → ε)", "Tidak (kecuali S → ε, bila S tidak muncul di sisi kanan aturan mana pun)"], ["Contoh bahasa", "a*b*", "aⁿbⁿ", "aⁿbⁿcⁿ"], ["Mesin pengenal", "Finite Automaton", "Pushdown Automaton", "Linear Bounded Automaton"], ["Jenis memori", "Hanya state, tanpa memori tambahan", "Stack", "Pita yang dibatasi sepanjang input"]];

const RULES = {
  q0: { a: ["q0", "a", 1], b: ["q1", "b", 1], "␣": ["acc", "␣", 0] },
  q1: { b: ["q1", "b", 1], "␣": ["acc", "␣", 0], a: ["q2", "a", -1] },
  q2: { b: ["q1", "b", 1], a: ["q1", "a", 1] },
};
const MAXN = 30;
const RULE_LIST = Object.entries(RULES).flatMap(([q, o]) => Object.entries(o).map(([c, r]) => ({ q, c, n: r[0], w: r[1], d: r[2] })));
const DIR = (d) => (d > 0 ? "Kanan" : d < 0 ? "Kiri" : "Diam");
const SN = (q) => (q === "acc" ? "q_accept" : q);
const initTM = (inp) => ({ tape: ["▷", ...inp.split(""), "␣", "␣"], h: 1, q: "q0", n: 0, last: null });
const isDone = (m) => m.q === "acc" || m.q === "rej" || m.n >= MAXN;
const stepTM = (m) => {
  if (isDone(m)) return m;
  const r = RULES[m.q] && RULES[m.q][m.tape[m.h]];
  if (!r) return { ...m, q: "rej" };
  const t = [...m.tape]; t[m.h] = r[1];
  const dir = r[2] > 0 ? "kanan" : r[2] < 0 ? "kiri" : "diam";
  return { tape: t, h: m.h + r[2], q: r[0], n: m.n + 1, last: m.q + ": baca " + m.tape[m.h] + ", tulis " + r[1] + ", gerak " + dir + ", state " + r[0] };
};

const DKB = { "bg-white": "#111b2e", "bg-white/80": "rgba(11,18,32,.8)", "bg-slate-50": "#16223a", "bg-slate-100": "#1b2a47", "bg-slate-100/80": "#1b2a47", "bg-blue-50": "#10213d", "bg-blue-100": "#14305a", "bg-blue-200": "#1a3f75", "bg-blue-300": "#1f4f92", "bg-sky-50": "#0f2a3d", "bg-amber-50": "#2a2210", "bg-green-50": "#10261c" };
const DKT = { "text-slate-900": "#f1f5f9", "text-slate-800": "#e2e8f0", "text-slate-700": "#cbd5e1", "text-slate-600": "#aab6c8", "text-slate-500": "#94a3b8", "text-blue-900": "#bfdbfe", "text-blue-800": "#bfdbfe", "text-blue-700": "#93c5fd", "text-blue-600": "#93c5fd", "text-green-800": "#86efac", "text-amber-900": "#fde68a", "text-amber-700": "#fcd34d", "text-red-700": "#fca5a5" };
const DKD = { "border-slate-200": "#263554", "border-slate-200/80": "#263554", "border-slate-200/70": "#263554", "border-slate-300": "#2d3d5e", "border-slate-400": "#2d3d5e", "border-blue-100": "#1e3a66", "border-amber-200": "#5b4a1a" };
const mk = (m, prop, post = "") => Object.entries(m).map(([k, v]) => ".dk ." + k.replace(/[/:]/g, "\\$&") + post + "{" + prop + ":" + v + "}").join("");
const DARK_CSS = ".dk.min-h-screen{background:#0b1220;background-image:none;color:#e2e8f0}" + mk(DKB, "background-color") + mk(DKT, "color") + mk(DKD, "border-color") + mk({ "hover:bg-slate-50": "#16223a", "hover:bg-blue-100": "#1a3157" }, "background-color", ":hover") + mk({ "fill-slate-700": "#cbd5e1", "fill-slate-900": "#e2e8f0" }, "fill") + ".dk .bg-gradient-to-r{background-image:none;background-color:#10213d}.dk input,.dk select,.dk textarea{color:#e2e8f0}.dk .bg-amber-200,.dk .bg-green-200,.dk .bg-amber-300{color:#1e293b!important}";

const CLOSURE = [
  ["Union", "Ya", "Ya", "Ya", "Ya"],
  ["Concatenation", "Ya", "Ya", "Ya", "Ya"],
  ["Kleene star", "Ya", "Ya", "Ya", "Ya"],
  ["Intersection", "Ya", "Tidak", "Ya", "Ya"],
  ["Complement", "Ya", "Tidak", "Ya", "Tidak"],
];
const DECIDE = [
  ["Regular (Type 3)", "Decidable", "Decidable", "Decidable"],
  ["Context-Free (Type 2)", "Decidable (CYK)", "Decidable", "Undecidable"],
  ["Context-Sensitive (Type 1)", "Decidable (LBA)", "Undecidable", "Undecidable"],
  ["Unrestricted (Type 0)", "Undecidable", "Undecidable", "Undecidable"],
];
const QUIZ = [
  { q: "Automata yang mengenali bahasa Type 0 adalah...", o: ["Finite Automaton", "Pushdown Automaton", "Linear Bounded Automaton", "Turing Machine"], a: 3, e: "Unrestricted Grammar setara dengan Turing Machine; bahasanya disebut recursively enumerable." },
  { q: "Syarat sisi kiri α pada aturan α → β di Unrestricted Grammar adalah...", o: ["Satu non-terminal saja", "Tidak kosong dan memuat minimal satu non-terminal", "Hanya terminal", "Panjangnya tidak lebih dari sisi kanan"], a: 1, e: "Sisi kiri boleh beberapa simbol, asalkan tidak kosong dan memuat setidaknya satu non-terminal." },
  { q: "Bahasa aⁿbⁿ (n ≥ 1) paling tepat digolongkan sebagai...", o: ["Regular", "Context-Free tetapi bukan Regular", "Context-Sensitive tetapi bukan Context-Free", "Bukan recognizable"], a: 1, e: "aⁿbⁿ dihasilkan oleh S → aSb | ab (CFG) dan tidak bisa dikenali finite automaton karena perlu menghitung." },
  { q: "Untuk input yang bukan anggota bahasa recognizable, Turing Machine dapat...", o: ["Selalu reject", "Reject atau berjalan tanpa henti", "Selalu accept", "Selalu berhenti"], a: 1, e: "Inilah sifat semi-decidable: anggota pasti diterima, non-anggota bisa ditolak atau mesin berputar selamanya." },
  { q: "Halting problem bersifat...", o: ["Decidable", "Recognizable tetapi tidak decidable", "Tidak recognizable", "Anggota kelas P"], a: 1, e: "Kita bisa menjalankan M pada w dan menerima bila berhenti (recognizable), tetapi tidak ada decider yang selalu menjawab." },
  { q: "Kelas bahasa yang TIDAK tertutup terhadap complement adalah...", o: ["Regular", "Context-Sensitive", "Recursively Enumerable", "Decidable (Recursive)"], a: 2, e: "Jika L dan komplemennya sama-sama recognizable, maka L decidable. Karena halting problem tidak decidable, kelas R.E. tidak tertutup terhadap complement." },
  { q: "Linear Bounded Automaton mengenali bahasa...", o: ["Regular", "Context-Free", "Context-Sensitive", "Recursively Enumerable"], a: 2, e: "LBA adalah Turing machine dengan pita dibatasi sepanjang input, setara dengan Type 1." },
  { q: "Pernyataan tentang tesis Church-Turing yang benar adalah...", o: ["Teorema yang sudah dibuktikan", "Tesis yang tidak dapat dibuktikan secara formal", "Hanya berlaku untuk Finite Automaton", "Menyatakan P = NP"], a: 1, e: "Church-Turing adalah tesis: apa yang dapat dihitung secara intuitif sama dengan apa yang dapat dihitung Turing Machine. Konsep \"dapat dihitung secara intuitif\" tidak formal, jadi tesis ini tidak bisa dibuktikan." },
  { q: "Masalah yang berada di NP sekaligus NP-Hard disebut...", o: ["P", "NP-Complete", "Decidable", "Recursively Enumerable"], a: 1, e: "NP-Complete = NP ∩ NP-Hard, misalnya SAT (Cook–Levin, 1971)." },
];
const Quiz = () => {
  const [ans, setAns] = useState({});
  const [i, setI] = useState(0);
  const score = QUIZ.reduce((s, x, k) => s + (ans[k] === x.a ? 1 : 0), 0);
  const fin = i >= QUIZ.length;
  const x = QUIZ[i];
  const picked = !fin && ans[i] !== undefined;
  if (fin) return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm text-center">
      <p className="text-sm text-slate-500">Selesai</p>
      <p className="text-4xl font-serif font-bold text-slate-900 my-2">{score} / {QUIZ.length}</p>
      <p className="text-sm text-slate-700 mb-4">{score === QUIZ.length ? "Sempurna!" : score >= QUIZ.length / 2 ? "Bagus, tinjau lagi soal yang masih salah." : "Pelajari lagi materinya, lalu coba ulangi."}</p>
      <button onClick={() => { setAns({}); setI(0); }} className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-600 text-white shadow-sm transition text-sm"><RotateCcw className="w-4 h-4" />Ulangi</button>
    </div>
  );
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
        <span>Soal {i + 1} dari {QUIZ.length}</span>
        <span>Skor: {score}</span>
      </div>
      <div className="h-1.5 rounded-full bg-slate-100 mb-4"><div className="h-1.5 rounded-full bg-blue-600 transition-all" style={{ width: ((i + (picked ? 1 : 0)) / QUIZ.length) * 100 + "%" }} /></div>
      <p className="font-semibold text-slate-900 mb-3">{x.q}</p>
      <div className="grid sm:grid-cols-2 gap-2">
        {x.o.map((o, j) => {
          const right = j === x.a;
          const cls = !picked ? "border-slate-300 bg-white hover:bg-blue-100" : right ? "border-green-700 bg-green-50 text-green-800" : ans[i] === j ? "border-amber-200 bg-amber-50 text-amber-900" : "border-slate-200 bg-white text-slate-500";
          return <button key={o} disabled={picked} onClick={() => setAns({ ...ans, [i]: j })} className={"text-left text-sm rounded-xl border px-3 py-2 transition " + cls}>{o}</button>;
        })}
      </div>
      {picked && <p className="mt-3 text-sm text-slate-700" aria-live="polite"><span className="font-semibold">{ans[i] === x.a ? "Benar. " : "Belum tepat. "}</span>{x.e}</p>}
      <div className="flex justify-between mt-4">
        <button disabled={i === 0} onClick={() => setI(i - 1)} className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-300 text-sm disabled:opacity-40"><ChevronLeft className="w-4 h-4" />Sebelumnya</button>
        <button disabled={!picked} onClick={() => setI(i + 1)} className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-blue-700 hover:bg-blue-600 text-white shadow-sm transition text-sm disabled:opacity-40">{i === QUIZ.length - 1 ? "Lihat skor" : "Berikutnya"}<ChevronRight className="w-4 h-4" /></button>
      </div>
    </div>
  );
};

const NAV = [["pengertian", "Pengertian"], ["hierarki", "Hierarki"], ["simulator", "Simulator"], ["tm", "Turing Machine"], ["latihan", "Latihan"], ["video", "Video"]];

const CFG_DERIVS = {
  anbn: { label: "aaabbb: aⁿbⁿ untuk n = 3", desc: "V = {S}, Σ = {a, b}, Start = S. Contoh pasangan yang bersarang.", rules: ["S → aSb", "S → ε"], seq: [["S", "aSb", 0], ["S", "aSb", 1], ["S", "aSb", 2], ["S", "", 3]] },
  expr: { label: "a+a*a: ekspresi aritmetika", desc: "V = {E, T, F}, Σ = {a, +, *, (, )}, Start = E. Penurunan paling kiri (leftmost).", rules: ["E → E+T", "E → T", "T → T*F", "T → F", "F → (E)", "F → a"], start: "E",
    seq: [["E", "E+T", 0], ["E", "T", 0], ["T", "F", 0], ["F", "a", 0], ["T", "T*F", 2], ["T", "F", 2], ["F", "a", 2], ["F", "a", 4]] },
};
function MiniDeriv({ data }) {
  const [k, setK] = useState(Object.keys(data)[0]);
  const [st, setSt] = useState(0);
  const steps = buildSteps(data[k]);
  const c = steps[st];
  const hist = steps.slice(0, st + 1).map((x) => x.pre + x.hl + x.post).join(" ⇒ ");
  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <label htmlFor="cfgex" className="text-sm">Contoh:</label>
        <select id="cfgex" value={k} onChange={(e) => { setK(e.target.value); setSt(0); }} className="border border-slate-300 rounded-lg px-2 py-2 text-sm bg-white">
          {Object.entries(data).map(([key, d]) => <option key={key} value={key}>{d.label}</option>)}
        </select>
      </div>
      <p className="text-sm mb-2">{data[k].desc}</p>
      <p className="text-sm flex flex-wrap gap-1.5 items-center mb-3">Aturan: {data[k].rules.map((r) => <M key={r}>{r}</M>)}</p>
      <div className="text-3xl font-serif tracking-widest py-5 text-center bg-slate-50 rounded-2xl overflow-x-auto" aria-live="polite">{c.pre}<span className={"px-1 rounded " + (st === steps.length - 1 ? "bg-green-200" : "bg-amber-200")}>{c.hl}</span>{c.post}</div>
      <p className="text-center text-sm text-slate-700 mt-2 min-h-10">{c.rule && <M>{c.rule}</M>} {c.note}</p>
      <p className="text-center font-serif italic text-sm text-slate-600 mt-1 overflow-x-auto">{hist}</p>
      <div className="flex justify-center gap-2 mt-4">
        <button disabled={st === 0} onClick={() => setSt(st - 1)} className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-300 disabled:opacity-40"><ChevronLeft className="w-4 h-4" />Prev</button>
        <button disabled={st === steps.length - 1} onClick={() => setSt(st + 1)} className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-blue-700 hover:bg-blue-600 text-white shadow-sm transition disabled:opacity-40">Next<ChevronRight className="w-4 h-4" /></button>
        <button onClick={() => setSt(0)} className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-300"><RotateCcw className="w-4 h-4" />Reset</button>
      </div>
    </div>
  );
}
const ParseTree = () => {
  const L = [[180, 25, 90, 85], [180, 25, 180, 85], [180, 25, 270, 85], [180, 85, 140, 150], [180, 85, 180, 150], [180, 85, 220, 150], [180, 150, 180, 205]];
  const N = [[180, 25, "S", 1], [90, 85, "a", 0], [180, 85, "S", 1], [270, 85, "b", 0], [140, 150, "a", 0], [180, 150, "S", 1], [220, 150, "b", 0], [180, 205, "ε", 0]];
  return (
    <svg viewBox="0 0 360 230" className="w-full max-w-sm mx-auto" role="img" aria-label="Pohon penurunan untuk aabb">
      {L.map((l, i) => <line key={i} x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} stroke="#64748b" strokeWidth="1.5" />)}
      {N.map((n, i) => (<g key={i}><circle cx={n[0]} cy={n[1]} r="16" fill={n[3] ? "#bfdbfe" : "#fde68a"} stroke="#3b82f6" strokeWidth="1.5" /><text x={n[0]} y={n[1] + 5} textAnchor="middle" fontSize="15" fill="#0f172a" fontStyle="italic">{n[2]}</text></g>))}
    </svg>
  );
};
const pdaInit = (w) => ({ w, q: "q0", i: 0, stack: ["Z"], st: "run", last: "" });
const pdaStep = (m) => {
  if (m.st !== "run") return m;
  const top = m.stack[m.stack.length - 1];
  if (m.i >= m.w.length) return m.stack.length === 1 ? { ...m, st: "acc", last: "Input habis dan tumpukan hanya berisi Z." } : { ...m, st: "rej", last: "Input habis tetapi tumpukan masih berisi A: jumlah a lebih banyak dari b." };
  const c = m.w[m.i];
  if (m.q === "q0" && c === "a") return { ...m, i: m.i + 1, stack: [...m.stack, "A"], last: "Baca a: dorong A ke tumpukan." };
  if (c === "b" && top === "A") return { ...m, i: m.i + 1, q: "q1", stack: m.stack.slice(0, -1), last: "Baca b: ambil A dari tumpukan (pop)." };
  if (c === "b") return { ...m, st: "rej", last: "Baca b tetapi tumpukan tidak punya A: b lebih banyak dari a." };
  return { ...m, st: "rej", last: "Ada a setelah b: urutan salah." };
};
function PDADemo() {
  const [w, setW] = useState("aabb");
  const [m, setM] = useState(pdaInit("aabb"));
  const [play, setPlay] = useState(false);
  useEffect(() => {
    if (!play) return;
    if (m.st !== "run") { setPlay(false); return; }
    const id = setTimeout(() => setM((x) => pdaStep(x)), 700);
    return () => clearTimeout(id);
  }, [play, m]);
  const pick = (v) => { setW(v); setM(pdaInit(v)); setPlay(false); };
  const done = m.st !== "run";
  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <label htmlFor="pdain" className="text-sm">Input:</label>
        <select id="pdain" value={w} onChange={(e) => pick(e.target.value)} className="border border-slate-300 rounded-lg px-2 py-1.5 text-sm bg-white">
          <option value="aabb">aabb (diterima)</option><option value="aaabbb">aaabbb (diterima)</option><option value="aab">aab (ditolak)</option><option value="abb">abb (ditolak)</option>
        </select>
        <button onClick={() => setPlay(!play)} disabled={done} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-600 text-white text-sm shadow-sm transition disabled:opacity-40">{play ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}{play ? "Jeda" : "Putar"}</button>
        <button onClick={() => { setPlay(false); setM(pdaStep(m)); }} disabled={done} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 text-sm disabled:opacity-40">Langkah<ChevronRight className="w-4 h-4" /></button>
        <button onClick={() => { setPlay(false); setM(pdaInit(w)); }} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 text-sm"><RotateCcw className="w-4 h-4" />Ulangi</button>
      </div>
      <div className="flex flex-wrap gap-8 items-start justify-center">
        <div>
          <p className="text-xs text-slate-500 mb-1">Input (▲ = posisi baca)</p>
          <div className="flex">{w.split("").map((c, i) => (<div key={i} className="flex flex-col items-center"><div className={"w-10 h-10 border border-slate-300 rounded-lg flex items-center justify-center font-serif text-lg " + (i === m.i && !done ? "bg-amber-200 ring-2 ring-amber-400" : i < m.i ? "bg-slate-100 text-slate-500" : "bg-slate-50")}>{c}</div><div className="h-5 text-xs text-blue-700">{i === m.i && !done ? "▲" : ""}</div></div>))}</div>
          <p className="text-sm mt-2">State: <M>{m.q}</M></p>
        </div>
        <div>
          <p className="text-xs text-slate-500 mb-1">Tumpukan (atas ke bawah)</p>
          <div className="flex flex-col-reverse w-16">{m.stack.map((s, i) => (<div key={i} className={"h-8 border border-slate-300 flex items-center justify-center font-serif " + (s === "Z" ? "bg-slate-100 rounded-b-lg" : "bg-sky-50")}>{s}</div>))}</div>
        </div>
      </div>
      <p className="text-center text-xs text-slate-500 min-h-5 mt-3">{m.last}</p>
      <p className={"text-center text-sm mt-2 rounded-lg p-2 " + (m.st === "acc" ? "bg-green-50 text-green-800" : m.st === "rej" ? "bg-amber-50 text-red-700" : "text-slate-500")} aria-live="polite">{m.st === "acc" ? "Accept: string aⁿbⁿ diterima." : m.st === "rej" ? "Reject: string ditolak." : "Tekan Putar atau Langkah."}</p>
    </div>
  );
}
function CfgPage() {
  const rowsEx = [["aⁿbⁿ (n ≥ 0)", "S → aSb | ε", "ab, aabb"], ["Kurung seimbang", "S → (S)S | ε", "(), (())()"], ["Palindrom a dan b", "S → aSa | bSb | a | b | ε", "aba, abba"], ["Ekspresi aritmetika", "E → E+T | T; T → T*F | F; F → (E) | a", "a+a*a, (a+a)*a"], ["Bukan CFL", "tidak ada CFG-nya", "aⁿbⁿcⁿ (butuh Type 1)"]];
  return (
    <>
      <Sec id="cfg-apa" icon={BookOpen} title="Apa itu Context-Free Grammar?">
        <p className="mb-4">Context-Free Grammar (CFG) adalah grammar Type 2 dalam Chomsky Hierarchy. Disebut context-free karena satu non-terminal dapat diganti tanpa memperhatikan simbol di sekitarnya.</p>
        <div className="grid sm:grid-cols-2 gap-3 mb-5">
          <Card title="Bentuk formal">G = <M>(V, Σ, P, S)</M> dengan aturan <M>A → α</M>: sisi kiri tepat satu non-terminal A, sisi kanan α berupa string terminal dan/atau non-terminal (boleh ε).</Card>
          <Card title="Bahasa dan mesinnya">Bahasa yang dihasilkan disebut Context-Free Language (CFL). Mesin pengenalnya adalah Pushdown Automaton (PDA).</Card>
        </div>
        <h3 className="font-semibold mb-2">Relasi dan klasifikasi Chomsky</h3>
        <div className="rounded-2xl border-2 border-blue-900 bg-blue-50 p-3 text-slate-900" role="img" aria-label="Type 2 berada di dalam Type 1 dan di atas Type 3">
          <p className="text-sm font-semibold">Type 0 · Unrestricted · Turing Machine</p>
          <div className="mt-2 rounded-xl border-2 border-blue-800 bg-blue-100 p-3"><p className="text-sm font-semibold">Type 1 · Context-Sensitive · LBA</p>
            <div className="mt-2 rounded-xl border-2 border-amber-500 bg-blue-200 p-3"><p className="text-sm font-semibold">Type 2 · Context-Free · Pushdown Automaton (topik halaman ini)</p>
              <div className="mt-2 rounded-xl border-2 border-blue-600 bg-blue-300 p-3"><p className="text-sm font-semibold">Type 3 · Regular · Finite Automaton</p></div>
            </div>
          </div>
        </div>
        <ul className="list-disc pl-5 mt-3 space-y-1 text-sm text-slate-700">
          <li>Setiap bahasa regular adalah CFL (regular grammar adalah kasus khusus CFG), tetapi tidak sebaliknya: aⁿbⁿ adalah CFL yang tidak regular.</li>
          <li>Setiap CFL adalah context-sensitive, tetapi tidak sebaliknya: aⁿbⁿcⁿ bukan CFL.</li>
        </ul>
        <div className="mt-4"><Tbl head={["Aspek", "Regular (Type 3)", "Context-Free (Type 2)", "Context-Sensitive (Type 1)"]} rows={CMP} /></div>
      </Sec>
      <Sec id="cfg-mengapa" icon={Layers} title="Mengapa CFG diperlukan?">
        <div className="grid sm:grid-cols-2 gap-3">
          <Card title="Regular tidak cukup">Finite automaton tidak bisa mencocokkan pasangan bersarang, seperti aⁿbⁿ atau kurung seimbang, karena tidak punya memori untuk menghitung.</Card>
          <Card title="Sintaks bahasa pemrograman">Struktur program (ekspresi, blok, if, loop) ditulis dengan CFG, misalnya dalam notasi BNF, dan menjadi dasar parser pada compiler.</Card>
          <Card title="Struktur hierarkis">CFG menghasilkan pohon penurunan yang cocok untuk data bersarang seperti HTML, XML, dan JSON.</Card>
          <Card title="Kuat tetapi masih efisien">Parsing CFG umum dapat dilakukan dalam waktu O(n³) (algoritma CYK), dan subkelas seperti LL dan LR dapat diurai dalam waktu linear.</Card>
        </div>
      </Sec>
      <Sec id="cfg-bagaimana" icon={ChevronRight} title="Bagaimana CFG bekerja?">
        <p className="mb-4">Mulai dari simbol awal, ganti satu non-terminal dengan sisi kanan salah satu aturannya, ulangi sampai hanya terminal tersisa. Pada penurunan paling kiri (leftmost), yang selalu diganti adalah non-terminal paling kiri.</p>
        <MiniDeriv data={CFG_DERIVS} />
        <h3 className="font-semibold mt-6 mb-2">Pohon penurunan (parse tree) untuk aabb</h3>
        <ParseTree />
        <p className="text-xs text-slate-500 text-center">Dari S → aSb dua kali lalu S → ε. Daun dibaca dari kiri ke kanan: a a ε b b = aabb.</p>
        <p className="mt-3 text-sm text-slate-600">Catatan: grammar disebut ambigu bila satu string punya lebih dari satu pohon penurunan, misalnya E → E+E | E*E | a untuk string a+a*a.</p>
      </Sec>
      <Sec id="cfg-mesin" icon={Cpu} title="Mesin logis: Pushdown Automaton (PDA)">
        <div className="grid sm:grid-cols-2 gap-3 mb-5">
          <Card title="Apa itu PDA?">Finite automaton yang ditambah <b>tumpukan (stack)</b> sebagai memori. Formalnya <M>(Q, Σ, Γ, δ, q₀, Z₀, F)</M>. PDA nondeterministik mengenali tepat kelas CFL, jadi setara dengan CFG.</Card>
          <Card title="Bagaimana cara kerjanya?">Tiap langkah, PDA membaca simbol input (atau ε) dan puncak tumpukan, lalu pindah state dan mengganti puncak tumpukan (push atau pop). Input diterima jika habis terbaca dan PDA berada di state akhir atau tumpukan kosong.</Card>
        </div>
        <p className="mb-3 text-sm">Contoh PDA untuk aⁿbⁿ: setiap a mendorong A ke tumpukan, setiap b mengambil satu A. Diterima jika input habis dan tumpukan kembali hanya berisi Z.</p>
        <PDADemo />
        <p className="mt-3 text-sm text-slate-600">Catatan: PDA deterministik lebih lemah daripada PDA nondeterministik. Palindrom, misalnya, membutuhkan nondeterminisme untuk menebak titik tengahnya.</p>
      </Sec>
      <Sec id="cfg-contoh" icon={ListChecks} title="Contoh CFG">
        <Tbl head={["Bahasa", "Grammar", "String contoh"]} rows={rowsEx} />
      </Sec>
    </>
  );
}
const TOKC = { angka: "bg-amber-50 text-amber-900 border-amber-200", identifier: "bg-blue-100 text-blue-800 border-blue-100", operator: "bg-sky-50 text-blue-800 border-blue-100", kurung: "bg-green-50 text-green-800 border-slate-200", "tidak dikenali": "bg-slate-100 text-red-700 border-slate-200" };
const tokType = (t) => (/^\d+$/.test(t) ? "angka" : /^[A-Za-z_]\w*$/.test(t) ? "identifier" : /^[=+\-*/]$/.test(t) ? "operator" : /^[()]$/.test(t) ? "kurung" : "tidak dikenali");
function LexerDemo() {
  const [txt, setTxt] = useState("total = harga * 2 + (pajak - 5)");
  const toks = txt.match(/\d+|[A-Za-z_]\w*|[=+\-*/()]|\S/g) || [];
  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
      <label htmlFor="lex" className="text-sm font-semibold">Ketik satu baris kode sederhana:</label>
      <input id="lex" value={txt} onChange={(e) => setTxt(e.target.value)} className="mt-2 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono bg-white" />
      <div className="flex flex-wrap gap-2 mt-4">{toks.map((t, i) => (<span key={i} className={"border rounded-lg px-2 py-1 text-sm " + TOKC[tokType(t)]}><span className="font-mono">{t}</span> <span className="text-xs opacity-70">{tokType(t)}</span></span>))}</div>
      <p className="text-xs text-slate-500 mt-3">Tahap ini disebut analisis leksikal. Aturan pengenal token seperti angka dan identifier adalah bahasa regular, sehingga bisa dikenali finite automaton atau regular expression.</p>
    </div>
  );
}
const REGS = [{ n: "Email", re: /^[\w.+-]+@[\w-]+\.[A-Za-z]{2,}$/, ex: "nama@kampus.ac.id" }, { n: "Nomor HP Indonesia", re: /^(\+62|62|0)8[1-9][0-9]{6,10}$/, ex: "081234567890" }, { n: "Warna heksadesimal", re: /^#[0-9a-fA-F]{6}$/, ex: "#1d4ed8" }];
function RegexDemo() {
  const [i, setI] = useState(0);
  const [v, setV] = useState(REGS[0].ex);
  const ok = REGS[i].re.test(v);
  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
      <div className="flex flex-wrap gap-2 mb-3">{REGS.map((r, k) => (<button key={r.n} onClick={() => { setI(k); setV(r.ex); }} className={"px-3 py-1.5 rounded-full text-sm border " + (i === k ? "bg-blue-700 text-white border-blue-700" : "border-slate-300")}>{r.n}</button>))}</div>
      <p className="text-sm mb-2">Pola: <M>{REGS[i].re.source}</M></p>
      <input aria-label="Teks yang diuji" value={v} onChange={(e) => setV(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono bg-white" />
      <p className={"mt-3 text-sm rounded-lg p-2 " + (ok ? "bg-green-50 text-green-800" : "bg-amber-50 text-red-700")}>{ok ? "Cocok: teks sesuai pola." : "Tidak cocok dengan pola."}</p>
    </div>
  );
}
function PmPage() {
  const peta = [["Regular expression dan finite automaton", "Lexer compiler, validasi input form, pencarian teks (grep), syntax highlighting", "Validasi email atau nomor HP, find and replace di editor"], ["Finite state machine", "Protokol jaringan, alur antarmuka, kontrol perangkat, perilaku karakter game", "Status koneksi TCP, lampu lalu lintas, mesin penjual otomatis"], ["Context-free grammar dan PDA", "Parser bahasa pemrograman dan format data bersarang", "Compiler (yacc, bison, ANTLR), parser HTML, XML, dan JSON"], ["Turing machine dan decidability", "Batas dari apa yang bisa dilakukan program", "Tidak ada alat yang dapat memeriksa semua bug program secara sempurna (halting problem)"], ["Kompleksitas (P, NP)", "Memilih algoritma dan menilai kelayakan solusi", "Penjadwalan dan rute optimal; keamanan kriptografi bertumpu pada masalah yang dianggap sulit"], ["Pencocokan pola dengan automata", "Keamanan dan bioinformatika", "Deteksi tanda tangan malware dan pola DNA"]];
  const alur = [["Kode sumber", "teks program"], ["Lexer", "regex / finite automaton"], ["Parser", "CFG / PDA"], ["Analisis semantik", "aturan tipe dan makna"], ["Kode mesin", "hasil akhir"]];
  const pilih = [["Memeriksa format sederhana (email, tanggal)", "Regular expression", "Tidak butuh memori tambahan"], ["Memeriksa kurung atau tag bersarang", "Parser CFG / PDA", "Perlu menghitung pasangan: butuh stack"], ["Mengurai sintaks bahasa pemrograman", "Generator parser (LL/LR)", "Struktur hierarkis dan rekursif"], ["Memastikan program pasti berhenti atau bebas bug", "Tidak ada solusi umum", "Batas komputasi: halting problem"]];
  return (
    <>
      <Sec id="pm-peta" icon={Layers} title="Peta pemanfaatan ilmunya">
        <p className="mb-4">Teori bahasa formal dan automata bukan hanya teori: konsepnya menjadi dasar banyak alat yang dipakai sehari-hari di dunia IT.</p>
        <Tbl head={["Konsep", "Dipakai untuk", "Contoh nyata"]} rows={peta} />
      </Sec>
      <Sec id="pm-alur" icon={Cpu} title="Contoh utama: alur compiler">
        <div className="flex flex-col sm:flex-row sm:items-stretch gap-2">
          {alur.map(([a, b], i) => (<div key={a} className="flex sm:flex-1 items-center gap-2"><div className="flex-1 bg-white border border-slate-200/80 rounded-2xl p-3 shadow-sm text-center"><p className="font-semibold text-sm">{a}</p><p className="text-xs text-slate-500">{b}</p></div>{i < alur.length - 1 && <ChevronRight className="w-4 h-4 text-blue-700 shrink-0 rotate-90 sm:rotate-0" />}</div>))}
        </div>
        <p className="mt-3 text-sm text-slate-600">Lexer memecah teks menjadi token memakai bahasa regular, lalu parser menyusun token menjadi struktur program memakai CFG.</p>
      </Sec>
      <Sec id="pm-demo" icon={Film} title="Coba sendiri">
        <h3 className="font-semibold mb-2">Lexer: memecah kode menjadi token</h3>
        <LexerDemo />
        <h3 className="font-semibold mt-6 mb-2">Regular expression: validasi format</h3>
        <RegexDemo />
      </Sec>
      <Sec id="pm-pilih" icon={ListChecks} title="Memilih alat yang tepat">
        <Tbl head={["Masalah", "Alat yang tepat", "Alasan"]} rows={pilih} />
      </Sec>
    </>
  );
}
const PAGES = [["ug", "Unrestricted Grammar"], ["cfg", "Context-Free Grammar"], ["pm", "Pemanfaatan"]];
const NAVS = { cfg: [["cfg-apa", "Apa & Posisi"], ["cfg-mengapa", "Mengapa"], ["cfg-bagaimana", "Bagaimana"], ["cfg-mesin", "PDA"], ["cfg-contoh", "Contoh"]], pm: [["pm-peta", "Peta"], ["pm-alur", "Compiler"], ["pm-demo", "Demo"], ["pm-pilih", "Alat tepat"]] };
const HERO = { ug: { t: "Unrestricted Grammar", s: "Chomsky Hierarchy Type 0: pengertian, perbandingan empat grammar, aturan produksi, dan Turing Machine sebagai pengenalnya." }, cfg: { t: "Context-Free Grammar", s: "Apa, mengapa, dan bagaimana: relasi dengan hierarki Chomsky, penurunan, pohon penurunan, Pushdown Automaton, serta contoh bahasa." }, pm: { t: "Pemanfaatan Teori Bahasa Formal & Automata", s: "Dari compiler dan regular expression sampai batas komputasi: di mana ilmu ini dipakai di dunia IT." } };

export default function App() {
  const [open, setOpen] = useState(0);
  const [pg, setPg] = useState("ug");
  const goPage = (k) => { setPg(k); try { window.scrollTo({ top: 0 }); } catch (e) {} };
  const [inp, setInp] = useState("aabb");
  const [tm, setTm] = useState(initTM("aabb"));
  const [play, setPlay] = useState(false);
  const [dark, setDark] = useState(false);
  const done = isDone(tm);
  const ACC = dark ? "#60a5fa" : "#1d4ed8";
  const next = done ? "" : tm.q + tm.tape[tm.h];
  useEffect(() => {
    if (!play) return;
    if (done) { setPlay(false); return; }
    const id = setTimeout(() => setTm((m) => stepTM(m)), 700);
    return () => clearTimeout(id);
  }, [play, tm, done]);
  const pickInp = (v) => { setInp(v); setTm(initTM(v)); setPlay(false); };
  const [step, setStep] = useState(0);
  const [ex, setEx] = useState("ab");
  const [src, setSrc] = useState("https://www.youtube-nocookie.com/embed/pyKZYL8zaXQ?si=slXrcSjF-9xnCvAF");
  const [draft, setDraft] = useState("https://www.youtube-nocookie.com/embed/pyKZYL8zaXQ?si=slXrcSjF-9xnCvAF");
  const [start, setStart] = useState(0);
  const [cur, setCur] = useState(0);
  const STEPS = buildSteps(DERIVS[ex]);
  const s = STEPS[step];
  const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  const seek = (i) => {
    setCur(i);
    setStart(CHAPTERS[i].t);
  };
  const embedSrc = src + (src.includes("?") ? "&" : "?") + "start=" + start;

  return (
    <div className={"min-h-screen bg-gradient-to-b from-slate-50 via-white to-blue-50 text-slate-800 " + (dark ? "dk" : "")}>
      <style>{DARK_CSS + ".navscroll{scrollbar-width:none}.navscroll::-webkit-scrollbar{display:none}"}</style>
      <nav className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-slate-200/70 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 pt-2 pb-1 flex items-center gap-3">
          <div className="min-w-0 flex-1 sm:flex-none flex items-center gap-2.5">
            <span className="font-serif font-bold text-blue-800 shrink-0 text-lg">TBO</span>
            <span className="w-px h-8 bg-slate-300 shrink-0" />
            <div className="min-w-0 leading-tight">
              <p className="font-serif font-bold text-slate-900 text-base sm:text-lg truncate">{HERO[pg].t}</p>
              <p className="text-xs text-slate-500 truncate">Teori Bahasa dan Automata</p>
            </div>
          </div>
          <div className="navscroll hidden sm:flex flex-1 min-w-0 items-center gap-1 overflow-x-auto">
            {(pg === "ug" ? NAV : NAVS[pg]).map(([id, l]) => (
              <button key={id} onClick={() => go(id)} className="shrink-0 text-sm px-3 py-1.5 rounded-full text-slate-600 hover:bg-blue-100 hover:text-blue-800 transition">{l}</button>
            ))}
          </div>
          <button onClick={() => setDark(!dark)} aria-label={dark ? "Ganti ke mode terang" : "Ganti ke mode gelap"} title={dark ? "Mode terang" : "Mode gelap"} className="shrink-0 p-2 rounded-full text-slate-600 hover:bg-blue-100 hover:text-blue-800 transition">{dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}</button>
        </div>
        <div className="navscroll max-w-5xl mx-auto px-4 pb-1 flex items-center gap-2 overflow-x-auto">
          {PAGES.map(([k, l]) => <button key={k} onClick={() => goPage(k)} aria-current={pg === k ? "page" : undefined} className={"shrink-0 text-sm px-3 py-1.5 rounded-full font-semibold transition " + (pg === k ? "bg-blue-700 text-white shadow-sm" : "text-slate-700 hover:bg-blue-100")}>{l}</button>)}
        </div>
        <div className="navscroll sm:hidden max-w-5xl mx-auto px-4 pb-2 flex items-center gap-1 overflow-x-auto">
          {(pg === "ug" ? NAV : NAVS[pg]).map(([id, l]) => (
              <button key={id} onClick={() => go(id)} className="shrink-0 text-xs px-2.5 py-1 rounded-full text-slate-600 hover:bg-blue-100 hover:text-blue-800 transition">{l}</button>
            ))}
        </div>
      </nav>

      <header className="relative overflow-hidden bg-gradient-to-br from-blue-900 via-blue-700 to-sky-600 text-white">
        <div className="absolute -top-24 -right-16 w-80 h-80 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-28 -left-10 w-72 h-72 rounded-full bg-sky-400/20 blur-3xl" />
        <div className="relative max-w-4xl mx-auto px-4 py-14">
          <h1 className="text-4xl sm:text-6xl font-serif font-bold leading-tight tracking-tight mb-4">{HERO[pg].t}</h1>
          <p className="text-blue-50 text-lg sm:text-xl max-w-2xl leading-relaxed">{HERO[pg].s}</p>
          <p className="mt-4 text-sm text-blue-100">Disusun oleh <span className="font-semibold text-white">Muhammad Abyan Nazhir Arifin</span> · D121251077</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {pg === "ug" ? (<>
            <button onClick={() => go("video")} className="inline-flex items-center gap-2 bg-amber-300 text-slate-900 font-semibold px-5 py-2.5 rounded-xl shadow-lg hover:bg-amber-200 transition"><Play className="w-4 h-4" />Tonton video</button>
            <button onClick={() => go("simulator")} className="inline-flex items-center gap-2 border border-white/40 px-5 py-2.5 rounded-xl hover:bg-white/10 transition">Coba simulator</button>
            </>) : (
              <button onClick={() => go(NAVS[pg][0][0])} className="inline-flex items-center gap-2 bg-amber-300 text-slate-900 font-semibold px-5 py-2.5 rounded-xl shadow-lg hover:bg-amber-200 transition">Mulai belajar</button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4">
        {pg === "ug" && (<>
        <Sec id="pengertian" icon={BookOpen} title="Pengertian & Formalisme">
          <p className="mb-4">Unrestricted Grammar adalah tata bahasa formal Type 0. Disebut tidak terbatas karena aturan produksinya tidak memiliki pembatasan bentuk dan panjang yang ketat seperti Type 1, 2, dan 3.</p>
          <div className="bg-gradient-to-r from-blue-50 to-sky-50 border border-blue-100 rounded-2xl p-6 mb-4 text-center text-3xl font-serif italic text-blue-900 shadow-sm">G = (V, Σ, P, S)</div>
          <div className="grid sm:grid-cols-2 gap-3 mb-4">
            <Card title="V"> Himpunan seluruh simbol: terminal dan non-terminal.</Card>
            <Card title="Σ"> Himpunan simbol terminal, yaitu simbol yang muncul pada hasil akhir.</Card>
            <Card title="P"> Himpunan aturan produksi.</Card>
            <Card title="S"> Simbol awal (start symbol).</Card>
          </div>
          <Card title="Bentuk aturan produksi">
            <p className="mb-2">Bentuk umum: <M>α → β</M></p>
            <ul className="list-disc pl-5 space-y-1">
              <li><M>α</M> tidak boleh string kosong dan harus memuat setidaknya satu non-terminal.</li>
              <li><M>β</M> boleh berupa terminal dan/atau non-terminal, termasuk string kosong jika diizinkan.</li>
              <li>Panjang sisi kiri dan kanan tidak dibatasi secara umum; daya ekspresi paling luas di empat kelas Chomsky.</li>
            </ul>
          </Card>
          <QABox i={0} />
        </Sec>

        <Sec id="hierarki" icon={Layers} title="Tabel Perbandingan Chomsky Hierarchy">
          <p className="mb-3 text-sm text-slate-600">Klik sebuah baris untuk melihat penjelasannya.</p>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-100 text-slate-700">
                <tr><th className="p-3">Jenis</th><th className="p-3">Nama</th><th className="p-3">Bentuk aturan</th><th className="p-3">Automata</th><th className="p-3">Kelas bahasa</th></tr>
              </thead>
              <tbody>
                {TYPES.map((r, i) => (
                  <Fragment key={r.t}>
                    <tr onClick={() => setOpen(i)} className={"cursor-pointer border-t border-slate-200 " + (open === i ? "bg-amber-50" : "hover:bg-slate-50")}>
                      <td className="p-3 font-semibold">{r.t}</td><td className="p-3">{r.n}</td><td className="p-3 font-serif italic">{r.r}</td><td className="p-3">{r.a}</td><td className="p-3">{r.l}</td>
                    </tr>
                    {open === i && <tr key={r.t + "d"}><td colSpan={5} className="p-3 bg-amber-50 text-slate-700">{r.d}</td></tr>}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-5" role="img" aria-label="Diagram bersarang: Type 3 di dalam Type 2, di dalam Type 1, di dalam Type 0">
            <div className="rounded-2xl border-2 border-blue-900 bg-blue-50 p-3 text-slate-900">
              <p className="text-sm font-semibold">Type 0 · Unrestricted · Turing Machine</p>
              <div className="mt-2 rounded-2xl border-2 border-blue-800 bg-blue-100 p-3">
                <p className="text-sm font-semibold">Type 1 · Context-Sensitive · Linear Bounded Automaton</p>
                <div className="mt-2 rounded-2xl border-2 border-blue-700 bg-blue-200 p-3">
                  <p className="text-sm font-semibold">Type 2 · Context-Free · Pushdown Automaton</p>
                  <div className="mt-2 rounded-2xl border-2 border-blue-600 bg-blue-300 p-3">
                    <p className="text-sm font-semibold">Type 3 · Regular · Finite Automaton</p>
                  </div>
                </div>
              </div>
            </div>
            <p className="text-xs text-slate-500 mt-1">Makin ke dalam, aturan makin ketat dan bahasanya makin sempit. Setiap kotak luar mencakup semua kotak di dalamnya.</p>
          </div>
          <div className="mt-4 bg-blue-50 border border-blue-100 rounded-2xl p-4 text-center font-serif italic text-blue-900">
            Regular ⊆ Context-Free ⊆ Context-Sensitive ⊆ Recursively Enumerable
          </div>
          <p className="mt-2 text-sm text-slate-600">Setiap bahasa regular juga context-free, setiap context-free juga context-sensitive, dan setiap context-sensitive termasuk recursively enumerable. Kebalikannya tidak selalu benar.</p>
          <QABox i={1} />
        </Sec>

        <Sec id="csg" icon={Layers} title="Context-Sensitive Grammar & LBA">
          <p className="mb-4">Context-Sensitive Grammar (CSG) adalah Type 1 pada Chomsky Hierarchy, satu tingkat di bawah Unrestricted Grammar. Bedanya, aturan produksinya tidak boleh memendekkan string.</p>
          <div className="grid sm:grid-cols-2 gap-3 mb-5">
            <Card title="Bentuk aturan"><M>α → β</M> dengan |α| ≤ |β|. Dalam bentuk konteks: <M>αAβ → αγβ</M>, yaitu A diganti γ hanya jika berada di antara α dan β.</Card>
            <Card title="Contoh sensitif konteks"><M>aB → ab</M>: B menjadi b hanya jika didahului a. Pada CFG, B → b akan berlaku di mana saja.</Card>
          </div>
          <h3 className="font-semibold mb-2">Perbandingan dengan Regular dan Context-Free</h3>
          <Tbl head={["Aspek", "Regular (Type 3)", "Context-Free (Type 2)", "Context-Sensitive (Type 1)"]} rows={CMP} />
          <h3 className="font-semibold mt-6 mb-2">Linear Bounded Automata (LBA)</h3>
          <Card>
            <ul className="list-disc pl-5 space-y-1">
              <li>Turing machine yang head-nya dibatasi pada bagian pita yang berisi input (diapit penanda kiri dan kanan).</li>
              <li>Memori yang dipakai sebanding dengan panjang input, jadi lebih terbatas daripada Turing machine biasa.</li>
              <li>Mengenali tepat kelas bahasa context-sensitive, dan selalu berhenti sehingga bahasa Type 1 decidable.</li>
              <li>Secara formal, LBA adalah Turing machine nondeterministik yang kepalanya dibatasi pada area input, diapit penanda awal ⊢ dan penanda akhir ⊣ yang tidak boleh dilewati.</li>
              <li>LBA nondeterministik setara dengan CSL (Kuroda, 1964). Pertanyaan apakah LBA deterministik sama kuatnya masih terbuka (dikenal sebagai masalah LBA).</li>
            </ul>
          </Card>
          <div className="grid sm:grid-cols-2 gap-3 mt-4">
            <Card title="Mengapa aⁿbⁿcⁿ bukan Context-Free?">Stack hanya bisa mencocokkan dua jumlah sekaligus (a dengan b), tidak tiga. Ini dibuktikan dengan pumping lemma untuk CFL: string aᵖbᵖcᵖ yang dipompa selalu merusak kesamaan jumlah ketiga simbol. Karena itu aⁿbⁿcⁿ berada di Type 1, bukan Type 2.</Card>
            <Card title="Keanggotaan CSL selalu decidable">Derivasi dimulai dari S dan panjang string tidak pernah turun. Untuk input w, cukup telusuri semua bentuk kalimat yang panjangnya paling besar |w|. Jumlahnya terbatas, jadi pencarian pasti berhenti. Berbeda dengan Type 0, di mana string bisa memanjang dan memendek tanpa batas.</Card>
          </div>
          <p className="mt-3 text-sm text-slate-600">Coba derivasi aⁿbⁿcⁿ (contoh bahasa Type 1) di Simulator: pilih contoh aabbcc.</p>
        </Sec>

        <Sec id="simulator" icon={ChevronRight} title="Simulator Derivasi">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <label htmlFor="ex" className="text-sm">Contoh:</label>
            <select id="ex" value={ex} onChange={(e) => { setEx(e.target.value); setStep(0); }} className="border border-slate-300 rounded-lg px-2 py-2 text-sm bg-white">
              {Object.entries(DERIVS).map(([k, d]) => <option key={k} value={k}>{d.label}</option>)}
            </select>
          </div>
          <p className="mb-2 text-sm">{DERIVS[ex].desc}</p>
          <p className="mb-3 text-sm flex flex-wrap gap-1.5 items-center">Aturan: {DERIVS[ex].rules.map((r) => <M key={r}>{r}</M>)}</p>
          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <div className="flex flex-wrap items-center gap-1 text-sm text-slate-500 mb-3">
              {STEPS.map((_, i) => (<span key={i} className={"px-2 py-0.5 rounded " + (i <= step ? "bg-blue-100 text-blue-800" : "bg-slate-100")}>{i === 0 ? "Awal" : "Langkah " + i}</span>))}
            </div>
            <div className="text-4xl font-serif tracking-widest py-6 text-center bg-slate-50 rounded-2xl" aria-live="polite">
              {s.pre}<span className={"px-1 rounded " + (step === STEPS.length - 1 ? "bg-green-200" : "bg-amber-200")}>{s.hl}</span>{s.post}
            </div>
            <p className="text-center text-sm text-slate-700 min-h-10">{s.rule && <M>{s.rule}</M>} {s.note}</p>
            <p className="text-center font-serif italic mt-2 text-slate-600">{STEPS.slice(0, step + 1).map((x) => x.pre + x.hl + x.post).join(" ⇒ ")}</p>
            <div className="flex justify-center gap-2 mt-4">
              <button disabled={step === 0} onClick={() => setStep(step - 1)} className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-300 disabled:opacity-40"><ChevronLeft className="w-4 h-4" />Prev</button>
              <button disabled={step === STEPS.length - 1} onClick={() => setStep(step + 1)} className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-blue-700 hover:bg-blue-600 text-white shadow-sm transition disabled:opacity-40">Next<ChevronRight className="w-4 h-4" /></button>
              <button onClick={() => setStep(0)} className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-300"><RotateCcw className="w-4 h-4" />Reset</button>
            </div>
          </div>
          <h3 className="font-semibold mt-6 mb-2">Galeri bentuk aturan Type 0</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            {VARIANTS.map(([r, d]) => (<Card key={r}><M>{r}</M><p className="mt-2">{d}</p></Card>))}
          </div>
          <p className="mt-3 text-sm bg-amber-50 border border-amber-200 rounded-lg p-3">Contoh-contoh ini hanya menunjukkan bentuk aturan yang mungkin pada Type 0. Tidak setiap aturan otomatis membuktikan bahwa suatu grammar hanya termasuk Type 0; bisa saja grammar itu juga memenuhi batasan kelas yang lebih sempit.</p>
          <QABox i={2} />
        </Sec>

        <Sec id="tm" icon={Cpu} title="Turing Machine & Semi-Decidable">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 mb-4">
            <p className="text-sm text-slate-600 mb-3">Mesin contoh membaca input dari kiri ke kanan. Input berbentuk a…ab…b diterima; input lain membuat mesin berputar tanpa henti.</p>
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <label className="text-sm" htmlFor="tmin">Input:</label>
              <select id="tmin" value={inp} onChange={(e) => pickInp(e.target.value)} className="border border-slate-300 rounded-lg px-2 py-1.5 text-sm bg-white">
                <option value="aabb">aabb (diterima)</option>
                <option value="abb">abb (diterima)</option>
                <option value="aba">aba (tidak berhenti)</option>
              </select>
              <button onClick={() => setPlay(!play)} disabled={done} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-600 text-white shadow-sm transition text-sm disabled:opacity-40">{play ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}{play ? "Jeda" : "Putar"}</button>
              <button onClick={() => { setPlay(false); setTm(stepTM(tm)); }} disabled={done} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 text-sm disabled:opacity-40">Langkah<ChevronRight className="w-4 h-4" /></button>
              <button onClick={() => { setPlay(false); setTm(initTM(inp)); }} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 text-sm"><RotateCcw className="w-4 h-4" />Ulangi</button>
            </div>
            <div className="flex justify-center overflow-x-auto">
              {tm.tape.map((c, i) => (
                <div key={i} className="flex flex-col items-center">
                  <div className={"w-11 h-11 border border-slate-300 rounded-lg shadow-sm transition-colors flex items-center justify-center font-serif text-lg " + (i === tm.h ? "bg-amber-200 ring-2 ring-amber-400" : "bg-slate-50")}>{c}</div>
                  <div className="h-6 text-blue-700 text-xs">{i === tm.h ? "▲ head" : ""}</div>
                </div>
              ))}
            </div>
            <p className="text-center text-sm mt-1">State: <M>{tm.q === "acc" ? "q_accept" : tm.q === "rej" ? "q_reject" : tm.q}</M> · Langkah: {tm.n}</p>
            <p className="text-center text-xs text-slate-500 min-h-5 mt-1">{tm.last}</p>
            <p className={"text-center text-sm mt-2 rounded-lg p-2 " + (tm.q === "acc" ? "bg-green-50 text-green-800" : tm.n >= MAXN ? "bg-amber-50 text-amber-900" : "text-slate-500")} aria-live="polite">
              {tm.q === "acc" ? "Accept: mesin berhenti dan menerima input." : tm.n >= MAXN ? "Sudah " + MAXN + " langkah dan mesin belum berhenti. Mesin berputar tanpa henti: inilah mengapa bahasa Type 0 hanya semi-decidable." : "Tekan Putar atau Langkah."}
            </p>
            <h3 className="font-semibold mt-5 mb-1">Diagram state</h3>
            <p className="text-sm text-slate-600 mb-2">Lingkaran adalah state, panah adalah transisi dengan label “baca / tulis, gerak head”. Contoh: “b / b, kanan” berarti baca b, tulis b, lalu geser head ke kanan. State aktif dan transisi berikutnya disorot.</p>
            <div className="overflow-x-auto">
              <svg viewBox="0 0 420 190" className="w-full max-w-md mx-auto" role="img" aria-label="Diagram state mesin contoh">
                <defs>
                  <marker id="ar" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill="#64748b" /></marker>
                  <marker id="ai" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill={ACC} /></marker>
                </defs>
                {[["q0a", "M 40 40 C 30 6, 70 6, 60 40", 50, 12, "a / a, kanan"], ["q0b", "M 72 60 L 166 60", 119, 52, "b / b, kanan"], ["q1b", "M 180 40 C 170 6, 210 6, 200 40", 190, 12, "b / b, kanan"], ["q1␣", "M 212 60 L 316 60", 264, 52, "␣ / ␣, diam"]].map(([id, d, x, y, t]) => (
                  <g key={id}><path d={d} fill="none" strokeWidth={next === id ? 3 : 1.5} stroke={next === id ? ACC : "#64748b"} markerEnd={next === id ? "url(#ai)" : "url(#ar)"} /><text x={x} y={y} textAnchor="middle" fontSize="11" className="fill-slate-700">{t}</text></g>
                ))}
                <g><path d="M 182 82 L 182 126" fill="none" strokeWidth={next === "q1a" ? 3 : 1.5} stroke={next === "q1a" ? ACC : "#64748b"} markerEnd={next === "q1a" ? "url(#ai)" : "url(#ar)"} /><text x="172" y="108" textAnchor="end" fontSize="11" className="fill-slate-700">a / a, kiri</text></g>
                <g><path d="M 198 128 L 198 84" fill="none" strokeWidth={next === "q2b" ? 3 : 1.5} stroke={next === "q2b" ? ACC : "#64748b"} markerEnd={next === "q2b" ? "url(#ai)" : "url(#ar)"} /><text x="208" y="108" fontSize="11" className="fill-slate-700">b / b, kanan</text></g>
                <path d="M 4 60 L 26 60" stroke="#64748b" strokeWidth="1.5" markerEnd="url(#ar)" />
                {[["q0", 50, 60], ["q1", 190, 60], ["q2", 190, 150], ["acc", 340, 60]].map(([q, x, y]) => (
                  <g key={q}>
                    <circle cx={x} cy={y} r="22" fill={tm.q === q ? (dark ? "#1e40af" : "#fde68a") : (dark ? "#1e293b" : "#f8fafc")} stroke={tm.q === q ? ACC : "#64748b"} strokeWidth={tm.q === q ? 3 : 1.5} />
                    {q === "acc" && <circle cx={x} cy={y} r="17" fill="none" stroke={tm.q === q ? ACC : "#64748b"} strokeWidth="1.5" />}
                    <text x={x} y={y + 4} textAnchor="middle" fontSize={q === "acc" ? 9 : 13} className="fill-slate-900">{q === "acc" ? "accept" : q}</text>
                  </g>
                ))}
              </svg>
            </div>
            <h3 className="font-semibold mt-5 mb-1">Aturan transisi mesin ini</h3>
            <p className="text-sm text-slate-600 mb-2">Setiap langkah, mesin melihat state saat ini dan simbol di bawah head, lalu mencari baris yang cocok. Baris yang akan dipakai berikutnya disorot kuning.</p>
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-100"><tr><th className="p-2">State</th><th className="p-2">Baca</th><th className="p-2">Tulis</th><th className="p-2">Gerak head</th><th className="p-2">State berikutnya</th></tr></thead>
                <tbody>
                  {RULE_LIST.map((r) => {
                    const on = !done && tm.q === r.q && tm.tape[tm.h] === r.c;
                    return (
                      <tr key={r.q + r.c} className={"border-t border-slate-200 font-serif " + (on ? "bg-amber-200" : "")}>
                        <td className="p-2">{SN(r.q)}</td><td className="p-2">{r.c}</td><td className="p-2">{r.w}</td><td className="p-2">{DIR(r.d)}</td><td className="p-2">{SN(r.n)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <ul className="list-disc pl-5 mt-3 text-sm text-slate-700 space-y-1">
              <li><M>q0</M>: state awal, membaca deretan a. Saat bertemu b, pindah ke q1.</li>
              <li><M>q1</M>: sedang membaca deretan b. Jika bertemu sel kosong, input diterima.</li>
              <li><M>q2</M>: mundur satu sel. Dipakai bila ada a setelah b (misalnya aba), dan di sinilah mesin berputar tanpa henti.</li>
              <li><M>q_accept</M>: mesin berhenti dan menerima input.</li>
              <li><M>␣</M> adalah sel kosong, <M>▷</M> adalah penanda awal pita.</li>
            </ul>
          </div>
          <div className="grid sm:grid-cols-2 gap-3 mb-5">
            <Card title="Tape">Pita bersel-sel untuk menyimpan simbol.</Card>
            <Card title="Read/Write Head">Membaca sel, menulis simbol baru, bergerak ke kiri atau kanan.</Card>
            <Card title="State">Kondisi mesin saat memproses input.</Card>
            <Card title="Transition Function">Menentukan simbol yang ditulis, arah gerak head, dan state berikutnya.</Card>
            <Card title="Accept / Reject">Kondisi saat mesin menerima atau menolak input.</Card>
            <Card title="Cara kerja">Input di tape, baca simbol, jalankan transisi (tulis, gerak, ganti state), ulangi sampai berhenti.</Card>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm mb-4">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-100"><tr><th className="p-3">Unrestricted Grammar</th><th className="p-3">Turing Machine</th></tr></thead>
              <tbody>
                {[["Menghasilkan string melalui aturan produksi.", "Mengenali string melalui proses komputasi."], ["Memiliki simbol terminal dan non-terminal.", "Memproses simbol pada tape."], ["Menggunakan proses derivasi.", "Menggunakan fungsi transisi."], ["Mendefinisikan bahasa Type 0.", "Mengenali bahasa recursively enumerable."]].map(([a, b]) => (
                  <tr key={a} className="border-t border-slate-200"><td className="p-3">{a}</td><td className="p-3">{b}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mb-4"><Card title="Bagaimana Turing Machine mensimulasikan Unrestricted Grammar?">
            <ol className="list-decimal pl-5 space-y-1">
              <li>Tulis simbol awal S di pita kerja.</li>
              <li>Secara nondeterministik pilih sebuah aturan α → β dan posisi di mana α muncul, lalu ganti α dengan β.</li>
              <li>Bandingkan bentuk kalimat yang kini ada di pita dengan string input. Jika sama, mesin accept.</li>
              <li>Jika belum sama, kembali ke langkah 2.</li>
            </ol>
            <p className="mt-2">Mesin ini hanya recognizer: untuk input yang bukan anggota bahasa, ia bisa terus membangkitkan bentuk kalimat tanpa pernah berhenti.</p>
          </Card></div>
          <Card title="Apakah Turing Machine selalu berhenti? Tidak.">
            <p>Jika string termasuk bahasa, mesin akan menerimanya. Untuk string yang bukan anggota bahasa, mesin dapat menolak atau berjalan tanpa pernah berhenti. Karena itu bahasa Type 0 bersifat recognizable atau semi-decidable, bukan selalu decidable. Grammar berperan dalam language generation, Turing Machine dalam language recognition; kemampuan formalnya setara untuk kelas Type 0.</p>
          </Card>
          <QABox i={3} />
        </Sec>

        <Sec id="tm2" icon={Cpu} title="Turing Machine Lebih Dalam">
          <div className="grid sm:grid-cols-2 gap-3 mb-5">
            <Card title="Mengapa penting di dunia IT?">
              <ul className="list-disc pl-5 space-y-1">
                <li>Mendefinisikan apa yang dapat dihitung (tesis Church-Turing). Ini sebuah tesis, bukan teorema: ia tidak bisa dibuktikan secara matematis karena "dapat dihitung secara intuitif" bukan konsep formal.</li>
                <li>Universal Turing Machine: dasar komputer serbaguna dengan program tersimpan.</li>
                <li>Dasar bukti masalah tak terselesaikan, seperti halting problem.</li>
                <li>Dasar teori kompleksitas dan ukuran Turing-complete bagi bahasa pemrograman.</li>
              </ul>
            </Card>
            <Card title="Definisi formal">
              <p className="mb-2">TM = <M>(Q, Σ, Γ, δ, q₀, q_accept, q_reject)</M></p>
              <p><M>{DELTA}</M></p>
              <p className="mt-2">Cara kerja langkah demi langkah ada di simulasi Turing Machine di atas.</p>
            </Card>
          </div>
          <div className="mb-5"><Card title="Tiga kemungkinan hasil Turing Machine">
            <p>Turing Machine diusulkan Alan Turing pada 1936. Untuk sebuah input, mesin bisa <b>accept</b> (menerima), <b>reject</b> (menolak), atau <b>loop</b> (berjalan tanpa henti). Loop inilah yang membedakan recognizable dari decidable.</p>
          </Card></div>
          <h3 className="font-semibold mb-2">Decidable vs Recognizable</h3>
          <Tbl head={["Aspek", "Decidable (Recursive)", "Recognizable (Recursively Enumerable)"]} rows={[["Perilaku TM", "Selalu berhenti: accept atau reject", "Anggota bahasa pasti accept; non-anggota bisa reject atau berputar tanpa henti"], ["Nama lain", "Recursive, decider", "Semi-decidable, Turing-recognizable"], ["Hubungan", "Termasuk dalam recognizable", "Mencakup semua yang decidable"], ["Contoh", "Bahasa aⁿbⁿcⁿ (Type 1)", "Halting problem"], ["Grammar", "Type 1 termasuk di sini", "Type 0"]]} />
          <p className="mt-3 text-sm text-slate-600">Klasifikasinya ada tiga: decidable (selalu berhenti dengan jawaban), recognizable (menerima semua anggota, tetapi bisa loop pada non-anggota), dan tidak recognizable. Teorema Post: suatu bahasa decidable jika dan hanya jika bahasa itu dan komplemennya sama-sama recognizable.</p>
          <div className="mt-4 rounded-2xl border-2 border-blue-900 bg-blue-50 p-3 text-slate-900" role="img" aria-label="Decidable di dalam recognizable di dalam semua bahasa">
            <p className="text-sm font-semibold">Semua bahasa (sebagian tidak recognizable)</p>
            <div className="mt-2 rounded-xl border-2 border-blue-700 bg-blue-100 p-3">
              <p className="text-sm font-semibold">Recognizable (Recursively Enumerable, Type 0)</p>
              <div className="mt-2 rounded-xl border-2 border-blue-600 bg-blue-200 p-3"><p className="text-sm font-semibold">Decidable (Recursive), termasuk Type 1, 2, 3</p></div>
            </div>
          </div>
          <div className="mt-5"><Card title="Turing Test">Diusulkan Alan Turing (1950) sebagai imitation game: penanya berkomunikasi lewat teks dengan manusia dan mesin. Jika penanya tidak dapat membedakan keduanya secara andal, mesin dianggap menunjukkan perilaku cerdas. Ini soal kecerdasan buatan, bukan model komputasi seperti Turing Machine. Kritik terkenal datang dari John Searle (1980) lewat argumen Chinese Room: program yang lolos tes belum tentu benar-benar memahami, bisa jadi hanya memanipulasi simbol menurut aturan.</Card></div>
        </Sec>

        <Sec id="kompleksitas" icon={Clock} title="Computational Complexity">
          <p className="mb-4">Computational complexity mempelajari sumber daya (waktu dan memori) yang dibutuhkan untuk menyelesaikan suatu masalah, lalu mengelompokkan masalah menurut tingkat kesulitannya.</p>
          <h3 className="font-semibold mb-2">Cara mengukur: pertumbuhan terhadap ukuran input n</h3>
          <Tbl head={["Ukuran input n", "Linear: n", "Kuadrat: n²", "Eksponensial: 2ⁿ"]} rows={[["10", "10", "100", "1.024"], ["20", "20", "400", "1.048.576"], ["50", "50", "2.500", "± 1,1 × 10¹⁵"]]} />
          <p className="mt-2 text-sm text-slate-600">Waktu diukur sebagai banyaknya langkah (pada TM: banyaknya transisi), ruang sebagai banyaknya sel pita, biasanya untuk kasus terburuk dengan notasi Big-O. Polinomial dianggap efisien, eksponensial tidak praktis.</p>
          <Card title="Notasi: T(n), S(n), dan kelas sumber daya">
            <p>Biaya diukur dengan fungsi dari ukuran input n: <M>T(n)</M> untuk waktu dan <M>S(n)</M> untuk ruang, pada kasus terburuk. Kelas yang dibentuk dari batas sumber daya:</p>
            <ul className="list-disc pl-5 mt-1 space-y-1">
              <li><M>DTIME(f(n))</M> dan <M>NTIME(f(n))</M>: waktu pada TM deterministik dan nondeterministik.</li>
              <li><M>DSPACE(f(n))</M> dan <M>NSPACE(f(n))</M>: ruang (sel pita) pada TM deterministik dan nondeterministik.</li>
            </ul>
          </Card>
          <h3 className="font-semibold mt-6 mb-2">Kaitan dengan Formal Language dan Automata</h3>
          <Tbl head={["Kelas bahasa", "Mesin", "Kompleksitas pengenalan"]} rows={[["Regular", "Finite Automaton", "O(n), memori konstan"], ["Context-Free", "Pushdown Automaton", "Polinomial (CYK: O(n³)), termasuk P"], ["Context-Sensitive", "Linear Bounded Automaton", "NSPACE(n): ruang linear; untuk grammar umum, keanggotaan PSPACE-complete"], ["Recursively Enumerable", "Turing Machine", "Tanpa batas, bisa tidak berhenti"]]} />
          <p className="mt-2 text-sm text-slate-600">Masalah keputusan dapat dilihat sebagai bahasa (apakah w ∈ L?), dan kelas kompleksitas adalah himpunan bahasa yang diputuskan Turing machine dalam batas sumber daya tertentu.</p>
          <h3 className="font-semibold mt-6 mb-2">P, NP, NP-Hard, NP-Complete</h3>
          <svg viewBox="0 0 460 230" className="w-full max-w-lg mx-auto" role="img" aria-label="Diagram Venn: P di dalam NP, NP-Complete di irisan NP dan NP-Hard">
            <ellipse cx="170" cy="115" rx="150" ry="95" fill="#3b82f6" fillOpacity="0.15" stroke="#3b82f6" strokeWidth="2" />
            <ellipse cx="330" cy="115" rx="120" ry="95" fill="#f59e0b" fillOpacity="0.15" stroke="#f59e0b" strokeWidth="2" />
            <ellipse cx="95" cy="118" rx="58" ry="50" fill="#22c55e" fillOpacity="0.25" stroke="#22c55e" strokeWidth="2" />
            <text x="95" y="122" textAnchor="middle" fontSize="14" fontWeight="600" className="fill-slate-900">P</text>
            <text x="105" y="42" textAnchor="middle" fontSize="13" className="fill-slate-700">NP</text>
            <text x="268" y="118" textAnchor="middle" fontSize="11" fontWeight="600" className="fill-slate-900">NP-Complete</text>
            <text x="390" y="60" textAnchor="middle" fontSize="13" className="fill-slate-700">NP-Hard</text>
          </svg>
          <p className="text-xs text-slate-500 text-center mb-4">Gambar ini mengasumsikan P ≠ NP (pertanyaan terbuka).</p>
          <div className="grid sm:grid-cols-2 gap-3">
            <Card title="P">Dapat diselesaikan TM deterministik dalam waktu polinomial. Contoh: pengurutan, jalur terpendek, uji bilangan prima.</Card>
            <Card title="NP">Jawaban "ya" dapat diverifikasi dalam waktu polinomial. Contoh: SAT, Subset Sum, Clique, Hamiltonian path. P termasuk dalam NP.</Card>
            <Card title="NP-Hard">Setidaknya sesulit semua masalah NP; tidak harus berada di NP. Contoh: halting problem.</Card>
            <Card title="NP-Complete">Berada di NP sekaligus NP-Hard. Contoh: SAT (Cook–Levin, 1971), 3-SAT, Clique, Subset Sum.</Card>
          </div>
          <div className="grid sm:grid-cols-2 gap-3 mt-4">
            <Card title="P versus NP">Jika satu saja masalah NP-Complete punya algoritma polinomial, maka P = NP. Ini salah satu Millennium Prize Problems. Mayoritas peneliti menduga P ≠ NP, tetapi belum ada bukti.</Card>
            <Card title="Ilustrasi: Subset Sum">Diberi sekumpulan bilangan dan target, adakah himpunan bagian yang jumlahnya sama dengan target? Memverifikasi satu tebakan cepat (jumlahkan saja). Mencari dengan brute force harus mencoba 2ⁿ himpunan bagian, jadi kira-kira dua kali lipat untuk setiap tambahan satu bilangan.</Card>
          </div>
        </Sec>

        <Sec id="closure" icon={Layers} title="Sifat Tertutup (Closure Properties)">
          <p className="mb-4">Sebuah kelas bahasa disebut tertutup terhadap suatu operasi bila hasil operasi pada bahasa-bahasa di kelas itu masih berada di kelas yang sama. Sifat ini berguna untuk membuktikan suatu bahasa termasuk (atau bukan) kelas tertentu.</p>
          <Tbl head={["Operasi", "Regular", "Context-Free", "Context-Sensitive", "Recursively Enumerable"]} rows={CLOSURE} />
          <ul className="list-disc pl-5 mt-3 text-sm text-slate-700 space-y-1">
            <li>Context-Free tidak tertutup terhadap intersection. Contoh: aⁿbⁿcᵐ dan aᵐbⁿcⁿ keduanya CFL, tetapi irisannya aⁿbⁿcⁿ bukan CFL.</li>
            <li>Context-Sensitive tertutup terhadap complement (teorema Immerman–Szelepcsényi, 1987).</li>
            <li>R.E. tidak tertutup terhadap complement: bila L dan komplemennya sama-sama recognizable, maka L decidable.</li>
          </ul>
        </Sec>

        <Sec id="halting" icon={HelpCircle} title="Halting Problem & Undecidability">
          <p className="mb-4">Halting problem bertanya: diberikan Turing Machine M dan input w, apakah M berhenti pada w? Alan Turing (1936) membuktikan bahwa tidak ada algoritma yang menjawab pertanyaan ini untuk semua pasangan (M, w).</p>
          <div className="grid sm:grid-cols-2 gap-3 mb-5">
            <Card title="Ide pembuktian (kontradiksi)">
              <ol className="list-decimal pl-5 space-y-1">
                <li>Andaikan ada decider H yang menjawab apakah M berhenti pada w.</li>
                <li>Bangun mesin D: pada input ⟨M⟩, jalankan H(⟨M⟩, ⟨M⟩). Jika H menjawab “berhenti”, D berputar selamanya. Jika “tidak berhenti”, D berhenti.</li>
                <li>Jalankan D pada ⟨D⟩. Jika D berhenti maka D berputar selamanya, dan sebaliknya. Kontradiksi, jadi H tidak ada.</li>
              </ol>
            </Card>
            <Card title="Posisi dalam hierarki">
              <p>Halting problem recognizable (jalankan M pada w, terima bila berhenti) tetapi tidak decidable. Maka ia berada di kelas Recursively Enumerable (Type 0) di luar kelas decidable. Teorema Rice memperluas hasil ini: hampir semua sifat non-trivial dari bahasa yang dikenali sebuah TM bersifat undecidable.</p>
            </Card>
          </div>
          <h3 className="font-semibold mb-2">Masalah keputusan pada tiap tipe grammar</h3>
          <Tbl head={["Grammar", "Membership (w ∈ L?)", "Emptiness (L = ∅?)", "Equivalence (L₁ = L₂?)"]} rows={DECIDE} />
          <p className="mt-2 text-sm text-slate-600">Makin bebas aturan grammar-nya, makin sedikit pertanyaan yang bisa dijawab secara algoritmik. Pada Type 0 bahkan pertanyaan paling dasar, yaitu apakah suatu string dihasilkan grammar, sudah undecidable.</p>
          <Card title="Contoh masalah undecidable lain"><ul className="list-disc pl-5 space-y-1"><li>Apakah dua program menghasilkan keluaran yang sama untuk semua input?</li><li>Apakah suatu program pasti tidak pernah menghasilkan error?</li><li>Post Correspondence Problem.</li></ul></Card>
        </Sec>

        <Sec id="latihan" icon={ListChecks} title="Latihan Soal">
          <p className="mb-4 text-sm text-slate-600">Jawab satu soal per halaman. Penjelasan muncul setelah kamu menjawab, lalu lanjut ke soal berikutnya.</p>
          <Quiz />
        </Sec>

        <Sec id="video" icon={Film} title="Video Penjelasan Materi (± 9,5 menit)">
          <div className="bg-black rounded-2xl overflow-hidden aspect-video shadow-xl ring-1 ring-slate-900/10">
            <iframe key={embedSrc} src={embedSrc} title="Video materi" className="w-full h-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
          </div>
          <div className="mt-3 flex flex-wrap gap-2 items-center">
            <input value={draft} onChange={(e) => setDraft(e.target.value)} className="flex-1 min-w-48 border border-slate-300 rounded-lg px-3 py-2 text-sm" placeholder="https://www.youtube.com/embed/..." />
            <button onClick={() => { setSrc(draft); setStart(0); }} className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-600 text-white shadow-sm transition text-sm">Muat</button>
          </div>
          <p className="text-xs text-slate-500 mt-1">Lompat chapter memuat ulang URL dengan parameter start (didukung embed YouTube).</p>
          <h3 className="font-semibold mt-6 mb-2 flex items-center gap-2"><Clock className="w-4 h-4" />Chapter</h3>
          <div className="space-y-2">
            {CHAPTERS.map((c, i) => (
              <button key={c.t} onClick={() => seek(i)} className={"w-full text-left rounded-2xl border p-4 transition hover:shadow-md " + (cur === i ? "border-blue-500 bg-blue-50" : "border-slate-200 bg-white hover:bg-slate-50")}>
                <div className="flex items-center gap-3"><span className="font-mono text-sm bg-slate-900 text-white rounded px-2 py-0.5">{c.rg}</span><span className="font-semibold">{c.title}</span></div>
                <ul className="list-disc pl-6 mt-1 text-sm text-slate-600">{c.pts.map((p) => <li key={p}>{p}</li>)}</ul>
              </button>
            ))}
          </div>
        </Sec>

        <Sec id="ringkasan" icon={ListChecks} title="Ringkasan & Referensi">
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm mb-5">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-100"><tr><th className="p-3">Konsep</th><th className="p-3">Inti jawaban</th></tr></thead>
              <tbody>
                {[["Jenis grammar", "Type 0 – Unrestricted Grammar"], ["Aturan produksi", "α → β, dengan α mengandung minimal satu non-terminal"], ["Peran grammar", "Menghasilkan string (language generation)"], ["Automata", "Turing Machine"], ["Kelas bahasa", "Recursively Enumerable Language"], ["Sifat pengenalan", "Recognizable / semi-decidable; tidak selalu berhenti untuk input yang ditolak"]].map(([a, b]) => (
                  <tr key={a} className="border-t border-slate-200"><td className="p-3 font-semibold">{a}</td><td className="p-3">{b}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <ol className="list-decimal pl-5 space-y-2 text-sm">
            <li>Hopcroft, J. E., Motwani, R., & Ullman, J. D. (2006). <i>Introduction to Automata Theory, Languages, and Computation</i> (3rd ed.). Pearson.</li>
            <li>Sipser, M. (2013). <i>Introduction to the Theory of Computation</i> (3rd ed.). Cengage Learning.</li>
            <li>Chomsky, N. (1959). On certain formal properties of grammars. <i>Information and Control, 2</i>(2), 137–167.</li>
          </ol>
        </Sec>
        </>)}
        {pg === "cfg" && <CfgPage />}
        {pg === "pm" && <PmPage />}
      </main>
      <footer className="text-center text-xs text-slate-500 py-10 border-t border-slate-200/70 mt-8"><p>Disusun oleh Muhammad Abyan Nazhir Arifin · D121251077</p>
        <p className="mt-1">Bahan belajar Teori Bahasa dan Automata. Notasi dapat sedikit berbeda antar buku.</p>
      </footer>
    </div>
  );
}
