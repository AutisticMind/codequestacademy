/* CodeQuest content: the regions of Meridian. Chapter 1 of each region is playable; later chapters are on the roadmap.
   Mission checks are regex tests run against the learner's code (JavaScript missions also run for real).
   To add a mission: push an object into a course's `missions` array. See CONTRIBUTING in README.md. */
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const code = s => `<pre><code>${esc(s.trim())}</code></pre>`;

const COURSES = [
  /* ===================== PYTHON ===================== */
  {
    id: "python", name: "Python", region: "Hollowmere", mono: "Py", level: "Beginner", hours: 6, prereq: [], aliases: ["py"], color: "#4b8f6b", lang: "python",
    blurb: "The most hired-for general-purpose language. Scripts, data work, automation and the backbone of AI.",
    story: "A fen village on the edge of Meridian where the Lantern Guild trains its first Scribes. The people of Hollowmere speak plainly, which is why their dialect of the Source reads almost like English.",
    careers: ["Backend Developer", "Data Analyst", "Automation Engineer", "ML Engineer"],
    chapters: ["Basics: Output, Variables & Decisions", "Functions", "Lists & Dictionaries", "Classes & Objects", "Files & Errors", "Working with APIs"],
    missions: [
      {
        title: "First Words", xp: 50,
        lore: "The Guild's lanterns only light for a Scribe who can speak to them. Say hello.",
        lesson: `<p><code>print()</code> shows text on screen. Text (a <em>string</em>) goes inside quotes.</p>${code(`print("I am awake")`)}`,
        task: `Print exactly <code>Hello, Hero!</code>`,
        starter: `# Write your code below\n`,
        checks: [{ re: /print\s*\(\s*["']Hello, Hero!["']\s*\)/, msg: 'print("Hello, Hero!") is called' }],
        hints: ["Use print( ... ) with the text in quotes.", "Watch the comma and the exclamation mark: Hello, Hero!"]
      },
      {
        title: "The Satchel", xp: 50,
        lore: "Scribes keep what they find in labeled satchels. In code, a labeled satchel is called a variable.",
        lesson: `<p>Create a variable with <code>name = value</code>. Then use its name anywhere.</p>${code(`potions = 3\nprint(potions)`)}`,
        task: `Create a variable <code>gold</code> set to <code>50</code>, then print it.`,
        starter: `# Store your gold\n`,
        checks: [{ re: /^\s*gold\s*=\s*50\b/m, msg: "gold is set to 50" }, { re: /print\s*\(\s*gold\s*\)/, msg: "gold is printed" }],
        hints: ["First line: gold = 50", "Second line: print(gold) — no quotes, or you'd print the word itself."]
      },
      {
        title: "The Bridge at Reedfall", xp: 60,
        lore: "The old bridge creaks under your boots. Your code decides: press on or turn back.",
        lesson: `<p><code>if</code> runs code only when a condition is true. <code>else</code> handles the rest. Indentation matters!</p>${code(`if mana > 10:\n    print("Cast!")\nelse:\n    print("Rest")`)}`,
        task: `Set <code>hp = 25</code>. If <code>hp &lt; 30</code> print <code>"Retreat!"</code>, otherwise print <code>"Attack!"</code>.`,
        starter: `hp = 25\n`,
        checks: [{ re: /hp\s*=\s*25/, msg: "hp is 25" }, { re: /if\s+hp\s*<\s*30\s*:/, msg: "if hp < 30: condition" }, { re: /print\s*\(\s*["']Retreat!["']\s*\)/, msg: 'prints "Retreat!"' }, { re: /else\s*:\s*\n\s+print\s*\(\s*["']Attack!["']\s*\)/, msg: 'else branch prints "Attack!"' }],
        hints: ["Start with: if hp < 30:", "Indent the print under the if with 4 spaces, then write else: on its own line."]
      },
      {
        title: "BOSS: Sumbrand, the Tallykeeper", xp: 150, boss: true,
        lore: "Sumbrand is a bog spirit who heals any wound nobody bothered to count. Total every blow and he can no longer hide the damage.",
        lesson: `<p>A <code>for</code> loop visits each item in a list. Functions are defined with <code>def</code> and send results back with <code>return</code>.</p>${code(`def count(items):\n    total = 0\n    for item in items:\n        total += 1\n    return total`)}`,
        task: `Write <code>def damage_total(hits):</code> that loops over <code>hits</code>, adds each value to a total, and returns it.`,
        starter: `def damage_total(hits):\n    total = 0\n    # loop and add\n`,
        checks: [{ re: /def\s+damage_total\s*\(\s*hits\s*\)\s*:/, msg: "function damage_total(hits) defined" }, { re: /for\s+\w+\s+in\s+hits\s*:/, msg: "loops over hits" }, { re: /total\s*(\+=|=\s*total\s*\+)\s*\w+/, msg: "adds each hit to total" }, { re: /return\s+total/, msg: "returns total" }],
        hints: ["for h in hits:", "Inside the loop: total += h. After the loop (less indented): return total"]
      }
    ]
  },
  /* ===================== JAVASCRIPT ===================== */
  {
    id: "js", name: "JavaScript", region: "Lanternwick", mono: "JS", level: "Beginner", hours: 6, prereq: [], aliases: ["javascript", "web"], color: "#c9a227", lang: "javascript", runnable: true,
    blurb: "The language every browser runs. Required for nearly every web job.",
    story: "A city of ten thousand lanterns that switch on the moment something happens: a knock, a footstep, a dropped key. Lanternwick runs on events, and JavaScript is how the city listens.",
    careers: ["Frontend Developer", "Full-Stack Developer", "Web Developer"],
    chapters: ["Basics", "Functions & Arrow Functions", "Arrays & Objects", "The DOM", "Async & Promises", "Build a Small App"],
    missions: [
      {
        title: "Strike the First Lantern", xp: 50,
        lore: "Lanternwick's lamplighters test every new Scribe with a single signal. Send it.",
        lesson: `<p><code>console.log()</code> prints to the console. This mission <b>actually runs</b> your code!</p>${code(`console.log("Signal online");`)}`,
        task: `Log exactly <code>Hello, Hero!</code>`,
        starter: `// Your code here\n`,
        checks: [{ re: /console\.log\s*\(/, msg: "console.log is used" }],
        expect: "Hello, Hero!",
        hints: ["console.log(\"...\")", "The output must be exactly: Hello, Hero!"]
      },
      {
        title: "Fixed Names, Moving Numbers", xp: 50,
        lore: "Street names in Lanternwick never change (const). A lamplighter's rank does (let).",
        lesson: `<p><code>const</code> can't be reassigned; <code>let</code> can. Template literals use backticks and <code>\${}</code>.</p>${code("const name = \"Rin\";\nlet level = 1;\nlevel++;\nconsole.log(`${name} is level ${level}`);")}`,
        task: `Make <code>const name = "Ayla"</code> and <code>let level = 1</code>, increase level by 1, then log <code>Ayla is level 2</code>.`,
        starter: `const name = "Ayla";\n`,
        checks: [{ re: /const\s+name\s*=/, msg: "const name declared" }, { re: /let\s+level\s*=\s*1/, msg: "let level = 1" }],
        expect: "Ayla is level 2",
        hints: ["level++ or level += 1 increases it.", "console.log(`${name} is level ${level}`)"]
      },
      {
        title: "The Apothecary's Recipe", xp: 60,
        lore: "The apothecary wants a healing recipe anyone can reuse. A reusable recipe is a function.",
        lesson: `<p>Functions package code you can reuse. They can take parameters and return values.</p>${code(`function shout(word) {\n  return word.toUpperCase();\n}\nconsole.log(shout("hi")); // HI`)}`,
        task: `Write <code>heal(hp)</code> that returns <code>hp + 20</code>, then log <code>heal(50)</code>.`,
        starter: `function heal(hp) {\n  \n}\n`,
        checks: [{ re: /(function\s+heal\s*\(|const\s+heal\s*=)/, msg: "heal is defined" }, { re: /return/, msg: "heal returns a value" }],
        expect: "70",
        hints: ["Inside: return hp + 20;", "Then: console.log(heal(50));"]
      },
      {
        title: "BOSS: Filtra, the Sifting Moth", xp: 150, boss: true,
        lore: "Filtra feeds on clutter. She swallows every worthless trinket in the night market and grows larger with each one. Starve her: keep only what's worth more than 10 gold.",
        lesson: `<p><code>.filter()</code> keeps items that pass a test. <code>.join(",")</code> turns an array into a string.</p>${code(`[1, 2, 3, 4].filter(n => n % 2 === 0) // [2, 4]`)}`,
        task: `Given <code>const loot = [5, 12, 40, 3, 25];</code> log the values greater than 10, joined with commas: <code>12,40,25</code>.`,
        starter: `const loot = [5, 12, 40, 3, 25];\n`,
        checks: [{ re: /\.filter\s*\(/, msg: "uses .filter()" }, { re: />\s*10/, msg: "compares with > 10" }],
        expect: "12,40,25",
        hints: ["loot.filter(x => x > 10)", "console.log(loot.filter(x => x > 10).join(\",\"))"]
      }
    ]
  },
  /* ===================== JAVA ===================== */
  {
    id: "java", name: "Java", region: "Castellane", mono: "Jv", level: "Beginner", hours: 8, prereq: [], aliases: [], color: "#c0674a", lang: "java",
    blurb: "Runs banks, Android apps and huge backends. One of the most in-demand languages in enterprise jobs.",
    story: "A walled city that runs on paperwork. Every citizen carries a declared type and every door has a guard. Castellane is slow to enter and almost impossible to break, which is why the banks of Meridian live here.",
    careers: ["Backend Developer", "Android Developer", "Enterprise Software Engineer"],
    chapters: ["Program Structure", "Methods & Types", "Classes & Objects", "Collections", "Exceptions", "Streams"],
    missions: [
      {
        title: "The Main Gate", xp: 50,
        lore: "Every visitor to Castellane enters through the same gate, and the gate is called main.",
        lesson: `<p>Java code lives in classes. The program starts in <code>public static void main(String[] args)</code>.</p>${code(`public class Main {\n    public static void main(String[] args) {\n        System.out.println("Gate open");\n    }\n}`)}`,
        task: `Inside <code>main</code>, print <code>Hello, Hero!</code>`,
        starter: `public class Main {\n    public static void main(String[] args) {\n        \n    }\n}\n`,
        checks: [{ re: /public\s+static\s+void\s+main\s*\(\s*String\s*\[\]\s*\w+\s*\)/, msg: "main method present" }, { re: /System\.out\.println\s*\(\s*"Hello, Hero!"\s*\)\s*;/, msg: 'System.out.println("Hello, Hero!");' }],
        hints: ["System.out.println(\"...\");", "Java needs a semicolon at the end of the statement."]
      },
      {
        title: "Declared at the Door", xp: 50,
        lore: "Castellane's guards let nothing through without a label. Java's compiler works the same way.",
        lesson: `<p>Java variables declare their type: <code>int</code>, <code>double</code>, <code>boolean</code>, <code>String</code>.</p>${code(`int arrows = 12;\nboolean ready = true;`)}`,
        task: `Declare <code>int gold = 100;</code>, <code>double speed = 1.5;</code> and <code>String name = "Kael";</code>`,
        starter: `// declare your variables\n`,
        checks: [{ re: /int\s+gold\s*=\s*100\s*;/, msg: "int gold = 100;" }, { re: /double\s+speed\s*=\s*1\.5\s*;/, msg: "double speed = 1.5;" }, { re: /String\s+name\s*=\s*"Kael"\s*;/, msg: 'String name = "Kael";' }],
        hints: ["Type first, then name, then value.", "String starts with a capital S."]
      },
      {
        title: "The Doubling Writ", xp: 60,
        lore: "The magistrate wants a writ that doubles any reward. Write it once and it can be used forever.",
        lesson: `<p>Methods declare a return type and parameter types.</p>${code(`static int triple(int n) {\n    return n * 3;\n}`)}`,
        task: `Write <code>static int doubleXp(int xp)</code> that returns <code>xp * 2</code>.`,
        starter: ``,
        checks: [{ re: /static\s+int\s+doubleXp\s*\(\s*int\s+xp\s*\)/, msg: "signature static int doubleXp(int xp)" }, { re: /return\s+(xp\s*\*\s*2|2\s*\*\s*xp)\s*;/, msg: "returns xp * 2" }],
        hints: ["static int doubleXp(int xp) { ... }", "return xp * 2;"]
      },
      {
        title: "BOSS: Sir Encapsul, the Sealed Knight", xp: 150, boss: true,
        lore: "Sir Encapsul's armor has no seams. You can't touch his health directly, only through the methods he chooses to expose.",
        lesson: `<p>Classes bundle data and behavior. <code>private</code> fields are hidden; public methods change them safely.</p>${code(`class Chest {\n    private int coins = 0;\n    public void add(int n) { coins += n; }\n}`)}`,
        task: `Write <code>class Hero</code> with <code>private int hp = 100;</code> and a <code>public void takeDamage(int amount)</code> method that subtracts <code>amount</code> from <code>hp</code>.`,
        starter: `class Hero {\n    \n}\n`,
        checks: [{ re: /class\s+Hero/, msg: "class Hero" }, { re: /private\s+int\s+hp\s*=\s*100\s*;/, msg: "private int hp = 100;" }, { re: /public\s+void\s+takeDamage\s*\(\s*int\s+amount\s*\)/, msg: "public void takeDamage(int amount)" }, { re: /hp\s*(-=\s*amount|=\s*hp\s*-\s*amount)/, msg: "hp is reduced by amount" }],
        hints: ["Inside the method: hp -= amount;", "Make sure the field and method are both inside the class braces."]
      }
    ]
  },
  /* ===================== C# ===================== */
  {
    id: "csharp", name: "C#", region: "Glasshaven", mono: "C#", level: "Intermediate", hours: 8, prereq: ["python"], aliases: ["c#", "unity"], color: "#8a6cc0", lang: "csharp",
    blurb: "The language of Unity games and Microsoft's .NET. Strong in game studios and enterprise.",
    story: "A harbor of glass workshops where engineers build tools, machines and games. If something in Meridian has a window and buttons, it was probably blown in Glasshaven.",
    careers: ["Game Developer (Unity)", ".NET Backend Developer", "Desktop App Developer"],
    chapters: ["Basics", "Types & Strings", "Collections", "Classes & Properties", "LINQ", "Unity Scripting"],
    missions: [
      {
        title: "Spark the Furnace", xp: 50,
        lore: "Glasshaven's furnaces light only for a written command.",
        lesson: `<p><code>Console.WriteLine()</code> prints a line. Modern C# lets you write statements at the top level.</p>${code(`Console.WriteLine("Crystal glows");`)}`,
        task: `Print <code>Hello, Hero!</code>`,
        starter: ``,
        checks: [{ re: /Console\.WriteLine\s*\(\s*"Hello, Hero!"\s*\)\s*;/, msg: 'Console.WriteLine("Hello, Hero!");' }],
        hints: ["Capital C, W and L: Console.WriteLine", "End with a semicolon."]
      },
      {
        title: "Names in the Glass", xp: 50,
        lore: "Glassblowers stamp names into their work. C# stamps variables straight into strings.",
        lesson: `<p>Prefix a string with <code>$</code> to put variables in <code>{braces}</code>.</p>${code(`int mana = 30;\nConsole.WriteLine($"Mana: {mana}");`)}`,
        task: `Declare <code>string name = "Vex";</code> and <code>int level = 3;</code> then print <code>$"{name} reached level {level}"</code>.`,
        starter: ``,
        checks: [{ re: /string\s+name\s*=\s*"Vex"\s*;/, msg: 'string name = "Vex";' }, { re: /int\s+level\s*=\s*3\s*;/, msg: "int level = 3;" }, { re: /Console\.WriteLine\s*\(\s*\$"\{name\} reached level \{level\}"\s*\)/, msg: "prints interpolated string" }],
        hints: ["The $ goes right before the opening quote.", "Console.WriteLine($\"{name} reached level {level}\");"]
      },
      {
        title: "The Growing Crate", xp: 60,
        lore: "A crate that grows as you fill it. In C#, that's a List.",
        lesson: `<p><code>List&lt;T&gt;</code> is a resizable collection. Use <code>.Add()</code> to insert.</p>${code(`var keys = new List<string>();\nkeys.Add("Brass Key");`)}`,
        task: `Create <code>var bag = new List&lt;string&gt;();</code> and add <code>"Potion"</code> and <code>"Sword"</code>.`,
        starter: `using System.Collections.Generic;\n\n`,
        checks: [{ re: /new\s+List<string>\s*\(\s*\)/, msg: "new List<string>()" }, { re: /\.Add\s*\(\s*"Potion"\s*\)/, msg: 'adds "Potion"' }, { re: /\.Add\s*\(\s*"Sword"\s*\)/, msg: 'adds "Sword"' }],
        hints: ["var bag = new List<string>();", "bag.Add(\"Potion\"); bag.Add(\"Sword\");"]
      },
      {
        title: "BOSS: Manathrax, the Drain", xp: 150, boss: true,
        lore: "Manathrax drinks the energy of any spell cast without a check. Build a Spell that refuses to fire when its mana runs low.",
        lesson: `<p>Properties expose data with <code>{ get; set; }</code>. Methods can return <code>bool</code>.</p>${code(`class Door {\n    public bool Locked { get; set; }\n    public bool Open() { return !Locked; }\n}`)}`,
        task: `Write <code>class Spell</code> with <code>public int Mana { get; set; }</code> and <code>public bool Cast()</code> that returns <code>true</code> when <code>Mana &gt;= 10</code>.`,
        starter: `class Spell\n{\n    \n}\n`,
        checks: [{ re: /class\s+Spell/, msg: "class Spell" }, { re: /public\s+int\s+Mana\s*\{\s*get;\s*set;\s*\}/, msg: "Mana property" }, { re: /public\s+bool\s+Cast\s*\(\s*\)/, msg: "public bool Cast()" }, { re: /Mana\s*>=\s*10/, msg: "checks Mana >= 10" }],
        hints: ["public bool Cast() { return Mana >= 10; }"]
      }
    ]
  },
  /* ===================== C++ ===================== */
  {
    id: "cpp", name: "C++", region: "Ironvein Deep", mono: "C++", level: "Intermediate", hours: 10, prereq: ["python"], aliases: ["c++"], color: "#4a86b0", lang: "cpp",
    blurb: "Raw speed and full control of memory. Game engines, browsers, trading systems and devices.",
    story: "Mines that run beneath all of Meridian. Every tunnel has an address and every cart holds a block of memory. Miners here work closer to the machine than anyone else.",
    careers: ["Game Engine Developer", "Systems Programmer", "Embedded Engineer", "Quant / High-Performance Developer"],
    chapters: ["Basics", "References & Pointers", "Memory Management", "Classes & RAII", "The Standard Library", "Templates"],
    missions: [
      {
        title: "First Light Below", xp: 50,
        lore: "Deep in Ironvein, the first thing a miner does is check that the lamp still answers.",
        lesson: `<p>Include <code>&lt;iostream&gt;</code> and stream text to <code>std::cout</code>.</p>${code(`#include <iostream>\n\nint main() {\n    std::cout << "Spark!" << std::endl;\n    return 0;\n}`)}`,
        task: `Write a full program that prints <code>Hello, Hero!</code>`,
        starter: `#include <iostream>\n\nint main() {\n    \n    return 0;\n}\n`,
        checks: [{ re: /#include\s*<iostream>/, msg: "#include <iostream>" }, { re: /int\s+main\s*\(\s*\)/, msg: "int main()" }, { re: /(std::)?cout\s*<<\s*"Hello, Hero!"/, msg: 'std::cout << "Hello, Hero!"' }],
        hints: ["std::cout << \"Hello, Hero!\" << std::endl;"]
      },
      {
        title: "The Echo Chamber", xp: 50,
        lore: "Shout into an echo chamber and the cavern shouts back. A reference is that echo: change it and the original changes too.",
        lesson: `<p><code>int&amp; r = x;</code> makes <code>r</code> another name for <code>x</code>.</p>${code(`int mana = 50;\nint& m = mana;\nm += 5; // mana is now 55`)}`,
        task: `Make <code>int hp = 100;</code>, a reference <code>int&amp; ref = hp;</code>, then subtract 10 through <code>ref</code>.`,
        starter: ``,
        checks: [{ re: /int\s+hp\s*=\s*100\s*;/, msg: "int hp = 100;" }, { re: /int\s*&\s*ref\s*=\s*hp\s*;/, msg: "int& ref = hp;" }, { re: /ref\s*(-=\s*10|=\s*ref\s*-\s*10)/, msg: "ref -= 10" }],
        hints: ["int& ref = hp;", "ref -= 10;"]
      },
      {
        title: "Cart Numbers", xp: 60,
        lore: "Every mine cart has its address painted on the side. A pointer is that address.",
        lesson: `<p><code>&amp;x</code> gets an address. <code>*p</code> follows the pointer to the value.</p>${code(`int keys = 1;\nint* p = &keys;\n*p = 2; // keys is now 2`)}`,
        task: `With <code>int gold = 5;</code>, make <code>int* p = &amp;gold;</code> and set gold to <code>999</code> through the pointer.`,
        starter: `int gold = 5;\n`,
        checks: [{ re: /int\s*\*\s*p\s*=\s*&\s*gold\s*;/, msg: "int* p = &gold;" }, { re: /\*\s*p\s*=\s*999\s*;/, msg: "*p = 999;" }],
        hints: ["Dereference with *p", "*p = 999;"]
      },
      {
        title: "BOSS: Vectorus, the Hoarding Golem", xp: 150, boss: true,
        lore: "Vectorus swallows ore into a belly that grows as it eats. Count everything it has taken before it buries the shaft.",
        lesson: `<p><code>std::vector</code> grows with <code>push_back</code>. A range-for visits each element.</p>${code(`#include <vector>\nstd::vector<int> v;\nv.push_back(3);\nfor (int x : v) { /* ... */ }`)}`,
        task: `Include <code>&lt;vector&gt;</code>, create <code>std::vector&lt;int&gt; loot</code>, <code>push_back</code> some values, and sum them with a range-based for loop into <code>int total</code>.`,
        starter: `#include <iostream>\n\nint main() {\n    \n}\n`,
        checks: [{ re: /#include\s*<vector>/, msg: "#include <vector>" }, { re: /(std::)?vector\s*<\s*int\s*>\s+loot/, msg: "std::vector<int> loot" }, { re: /loot\.push_back\s*\(/, msg: "uses push_back" }, { re: /for\s*\(\s*(const\s+)?(int|auto)\s*&?\s*\w+\s*:\s*loot\s*\)/, msg: "range-for over loot" }, { re: /total\s*\+=/, msg: "adds into total" }],
        hints: ["for (int x : loot) total += x;", "Declare int total = 0; before the loop."]
      }
    ]
  },
  /* ===================== RUST ===================== */
  {
    id: "rust", name: "Rust", region: "The Saltglass Barrens", mono: "Rs", level: "Advanced", hours: 12, prereq: ["cpp"], aliases: [], color: "#c27140", lang: "rust",
    blurb: "Memory-safe systems programming without a garbage collector. Fast-growing in infrastructure and security work.",
    story: "A salt desert where nothing is shared without a contract. Every object has exactly one owner, and the Borrow Court enforces that law with no exceptions.",
    careers: ["Systems Engineer", "Infrastructure / Backend Engineer", "Security-Critical Software"],
    chapters: ["Basics", "Ownership & Borrowing", "Structs & Enums", "Error Handling", "Traits & Generics", "Concurrency"],
    missions: [
      {
        title: "Cross the Salt Line", xp: 50,
        lore: "Travelers announce themselves at the border with a macro, and every macro ends in '!'.",
        lesson: `<p><code>println!</code> is a macro (note the <code>!</code>). Programs start in <code>fn main()</code>.</p>${code(`fn main() {\n    println!("Salt and starlight");\n}`)}`,
        task: `Print <code>Hello, Hero!</code> from <code>main</code>.`,
        starter: `fn main() {\n    \n}\n`,
        checks: [{ re: /fn\s+main\s*\(\s*\)/, msg: "fn main()" }, { re: /println!\s*\(\s*"Hello, Hero!"\s*\)\s*;/, msg: 'println!("Hello, Hero!");' }],
        hints: ["println!(\"Hello, Hero!\");"]
      },
      {
        title: "Frozen by Default", xp: 50,
        lore: "In the Barrens everything is frozen unless you declare it 'mut'.",
        lesson: `<p>Variables are immutable by default. Add <code>mut</code> to change them.</p>${code(`let mut torches = 3;\ntorches += 1;\nprintln!("{}", torches);`)}`,
        task: `Create <code>let mut hp = 100;</code>, subtract 25, and print it with <code>println!("{}", hp);</code>`,
        starter: `fn main() {\n    \n}\n`,
        checks: [{ re: /let\s+mut\s+hp\s*=\s*100\s*;/, msg: "let mut hp = 100;" }, { re: /hp\s*(-=\s*25|=\s*hp\s*-\s*25)/, msg: "hp -= 25" }, { re: /println!\s*\(\s*"(\{\}"\s*,\s*hp|\{hp\}")\s*\)/, msg: "prints hp" }],
        hints: ["hp -= 25;", "println!(\"{}\", hp);"]
      },
      {
        title: "The Borrow Court", xp: 60,
        lore: "Lend your waterskin without giving it away. That's borrowing, and the Court keeps score.",
        lesson: `<p>A <code>&amp;</code> reference lets a function read a value without taking ownership.</p>${code(`fn len_of(s: &String) -> usize { s.len() }\nlet name = String::from("Ferris");\nlen_of(&name); // name still usable`)}`,
        task: `Write <code>fn shout(msg: &amp;String) -> usize</code> returning <code>msg.len()</code>, and call it as <code>shout(&amp;name)</code>.`,
        starter: `fn main() {\n    let name = String::from("Hero");\n    \n}\n`,
        checks: [{ re: /fn\s+shout\s*\(\s*msg\s*:\s*&\s*(String|str)\s*\)\s*->\s*usize/, msg: "fn shout(msg: &String) -> usize" }, { re: /msg\.len\(\)/, msg: "returns msg.len()" }, { re: /shout\s*\(\s*&\s*name\s*\)/, msg: "calls shout(&name)" }],
        hints: ["Define shout outside main.", "The last expression without a semicolon is the return value: msg.len()"]
      },
      {
        title: "BOSS: Dyad, the Two-Bodied", xp: 150, boss: true,
        lore: "Dyad switches between a warrior's body and a mage's. A match that forgets one form leaves you defenseless.",
        lesson: `<p><code>enum</code> defines variants. <code>match</code> must handle each one.</p>${code(`enum Dir { North, South }\nmatch d {\n    Dir::North => println!("up"),\n    Dir::South => println!("down"),\n}`)}`,
        task: `Define <code>enum Class { Warrior, Mage }</code> and a <code>match</code> that prints a different line for <code>Class::Warrior</code> and <code>Class::Mage</code>.`,
        starter: ``,
        checks: [{ re: /enum\s+Class\s*\{[^}]*Warrior[^}]*Mage[^}]*\}/, msg: "enum Class { Warrior, Mage }" }, { re: /match\s+\w+/, msg: "uses match" }, { re: /Class::Warrior\s*=>/, msg: "handles Class::Warrior" }, { re: /Class::Mage\s*=>/, msg: "handles Class::Mage" }],
        hints: ["let c = Class::Mage; match c { ... }", "Each arm: Class::Warrior => println!(\"Smash\"),"]
      }
    ]
  },
  /* ===================== GIT ===================== */
  {
    id: "git", name: "Git", region: "The Clockwork Archive", mono: "Git", level: "Beginner", hours: 3, prereq: [], aliases: ["github", "version control"], color: "#c45a4a", lang: "bash",
    blurb: "Version control. Every software team uses it, and every job interview assumes you know it.",
    story: "A library that keeps every version of every book ever written. Its archivists can step back to any moment, split history into parallel copies, and stitch them together again.",
    careers: ["Required for every developer job", "DevOps Engineer", "Open Source Maintainer"],
    chapters: ["Repositories & Commits", "Branches", "Merging & Conflicts", "Remotes & GitHub", "Rebasing", "Team Workflows"],
    missions: [
      {
        title: "Wind the Archive", xp: 50,
        lore: "The Archive's clocks don't run until someone starts recording. Start one.",
        lesson: `<p><code>git init</code> turns a folder into a Git repository. Type commands in the terminal on the right, one per line.</p>${code(`$ git init\nInitialized empty Git repository`)}`,
        task: `Initialize a new repository.`,
        starter: `$ `,
        checks: [{ re: /git\s+init\b/, msg: "git init" }],
        hints: ["Just two words: git init"]
      },
      {
        title: "Seal a Moment", xp: 50,
        lore: "A commit seals the current moment so you can always come back to it.",
        lesson: `<p>Stage changes with <code>git add</code>, then save with <code>git commit -m "message"</code>.</p>${code(`$ git add .\n$ git commit -m "Add map"`)}`,
        task: `Stage everything and commit with any message.`,
        starter: `$ `,
        checks: [{ re: /git\s+add\s+(\.|-A|--all)/, msg: "git add ." }, { re: /git\s+commit\s+-m\s+["'].+["']/, msg: 'git commit -m "..."' }],
        hints: ["git add .", "git commit -m \"First save\""]
      },
      {
        title: "Fork the Record", xp: 60,
        lore: "A branch lets you rewrite a copy of history while the original stays safe.",
        lesson: `<p>Create and switch to a new branch in one step:</p>${code(`$ git switch -c feature/map\n# older style: git checkout -b feature/map`)}`,
        task: `Create and switch to a branch named <code>feature/dragon</code>.`,
        starter: `$ `,
        checks: [{ re: /git\s+(switch\s+-c|checkout\s+-b)\s+feature\/dragon\b/, msg: "creates feature/dragon branch" }],
        hints: ["git switch -c feature/dragon"]
      },
      {
        title: "BOSS: Ves and Vire, the Paradox Twins", xp: 150, boss: true,
        lore: "Two archivists edited the same page in two timelines. Now the Twins exist twice and the page says two different things. Merge the timelines and settle the truth.",
        lesson: `<p>To merge: switch to the target branch, then <code>git merge</code>. If there's a conflict, edit the files, <code>git add</code> them, and <code>git commit</code>.</p>${code(`$ git switch main\n$ git merge feature/x\nCONFLICT (content): Merge conflict in hero.txt\n# fix hero.txt\n$ git add hero.txt\n$ git commit`)}`,
        task: `Switch to <code>main</code>, merge <code>feature/dragon</code>, then (after fixing <code>dragon.txt</code>) stage it and commit.`,
        starter: `$ `,
        checks: [{ re: /git\s+(switch|checkout)\s+main\b/, msg: "switch to main" }, { re: /git\s+merge\s+feature\/dragon\b/, msg: "merge feature/dragon" }, { re: /git\s+add\s+(dragon\.txt|\.|-A)/, msg: "stage the fixed file" }, { re: /git\s+commit\b/, msg: "commit the merge" }],
        hints: ["Order matters: switch, merge, add, commit.", "git add dragon.txt then git commit -m \"Resolve conflict\""]
      }
    ]
  },
  /* ===================== AI ===================== */
  {
    id: "ai", name: "AI & Machine Learning", region: "The Augur's Observatory", mono: "AI", level: "Intermediate", hours: 10, prereq: ["python"], aliases: ["machine learning", "ml", "llm"], color: "#9a6aa8", lang: "python",
    blurb: "How models learn, measured and trained by you, then put to work with real language models.",
    story: "Astronomers who stopped predicting stars and started predicting everything else. Their instruments aren't told the answer. They learn it from data.",
    careers: ["ML Engineer", "Data Scientist", "AI Application Developer"],
    chapters: ["Models & Loss", "Data & NumPy", "Neural Networks", "Training Loops", "LLMs & Prompting", "Build an AI App"],
    missions: [
      {
        title: "The First Prediction", xp: 50,
        lore: "Every model, however large, is a function that turns inputs into predictions.",
        lesson: `<p>The simplest model is a line: <code>y = w * x + b</code>. "Learning" means finding good <code>w</code> and <code>b</code>.</p>${code(`def model(x):\n    return 3 * x + 2`)}`,
        task: `Write <code>def predict(x):</code> that returns <code>2 * x + 1</code>.`,
        starter: ``,
        checks: [{ re: /def\s+predict\s*\(\s*x\s*\)\s*:/, msg: "def predict(x):" }, { re: /return\s+(2\s*\*\s*x\s*\+\s*1|1\s*\+\s*2\s*\*\s*x)/, msg: "returns 2 * x + 1" }],
        hints: ["return 2 * x + 1"]
      },
      {
        title: "Measuring the Miss", xp: 60,
        lore: "An augur who can't measure how wrong she is will never get better.",
        lesson: `<p><b>Mean squared error</b> averages the squared differences between predictions and targets.</p>${code(`errors = [(p - t) ** 2 for p, t in zip(preds, targets)]\nmse = sum(errors) / len(errors)`)}`,
        task: `Write <code>def mse(preds, targets):</code> returning the mean squared error.`,
        starter: `def mse(preds, targets):\n    `,
        checks: [{ re: /def\s+mse\s*\(\s*preds\s*,\s*targets\s*\)\s*:/, msg: "def mse(preds, targets):" }, { re: /\*\*\s*2/, msg: "squares the error" }, { re: /len\s*\(/, msg: "divides by the count" }, { re: /return/, msg: "returns a value" }],
        hints: ["zip(preds, targets) pairs them up.", "return sum((p - t) ** 2 for p, t in zip(preds, targets)) / len(preds)"]
      },
      {
        title: "Speaking to the Great Engine", xp: 60,
        lore: "The Observatory's great engine reads conversations as a list of messages.",
        lesson: `<p>Chat APIs take a list of messages, each with a <code>role</code> and <code>content</code>.</p>${code(`messages = [\n    {"role": "user", "content": "Explain recursion like I'm a wizard."}\n]`)}`,
        task: `Create <code>messages</code>: a list with one user message asking anything you like.`,
        starter: `messages = `,
        checks: [{ re: /messages\s*=\s*\[/, msg: "messages is a list" }, { re: /["']role["']\s*:\s*["']user["']/, msg: 'has "role": "user"' }, { re: /["']content["']\s*:\s*["'].+["']/, msg: 'has "content"' }],
        hints: ["Each message is a dict: {\"role\": \"user\", \"content\": \"...\"}"]
      },
      {
        title: "BOSS: Gradia, the Falling Star", xp: 150, boss: true,
        lore: "Gradia sits at the top of a mountain made of error. Walk downhill, one gradient step at a time, until she falls.",
        lesson: `<p>Gradient descent nudges a weight against its gradient: <code>w = w - lr * grad</code>, repeated many times.</p>${code(`for step in range(100):\n    grad = 2 * (w * x - y) * x\n    w = w - lr * grad`)}`,
        task: `Write a loop <code>for step in range(...)</code> that computes <code>grad</code> and updates <code>w = w - lr * grad</code>.`,
        starter: `w = 0.0\nlr = 0.01\nx, y = 3, 6\n`,
        checks: [{ re: /for\s+\w+\s+in\s+range\s*\(/, msg: "loop over range()" }, { re: /grad\s*=/, msg: "computes grad" }, { re: /w\s*(=\s*w\s*-\s*lr\s*\*\s*grad|-=\s*lr\s*\*\s*grad)/, msg: "w = w - lr * grad" }],
        hints: ["grad = 2 * (w * x - y) * x", "w -= lr * grad"]
      }
    ]
  },
  /* ===================== MINECRAFT MODDING ===================== */
  {
    id: "minecraft", name: "Minecraft Modding", region: "The Cubewild Frontier", mono: "MC", level: "Intermediate", hours: 8, prereq: ["java"], aliases: ["minecraft", "modding", "fabric"], color: "#6c9a4a", lang: "java",
    blurb: "Build real mods with Java and the Fabric toolchain: items, blocks and gameplay.",
    story: "Unclaimed land made entirely of blocks, where settlers don't build with hammers but with mods. Anything that isn't registered simply doesn't exist here.",
    careers: ["Java Developer", "Game Modder / Plugin Developer", "Gameplay Programmer"],
    chapters: ["Your First Mod", "Items & Blocks", "Recipes & Loot", "Entities", "Events & Mixins", "Publishing"],
    missions: [
      {
        title: "Stake a Claim", xp: 50,
        lore: "Every Fabric mod starts with an initializer that the game calls on launch.",
        lesson: `<p>A Fabric mod's entry point implements <code>ModInitializer</code> and overrides <code>onInitialize()</code>. (Examples use Fabric for Minecraft 1.21-style APIs.)</p>${code(`public class MyMod implements ModInitializer {\n    @Override\n    public void onInitialize() {\n        // runs when the game loads\n    }\n}`)}`,
        task: `Write <code>public class QuestMod implements ModInitializer</code> with an <code>onInitialize()</code> method.`,
        starter: `import net.fabricmc.api.ModInitializer;\n\n`,
        checks: [{ re: /class\s+QuestMod\s+implements\s+ModInitializer/, msg: "QuestMod implements ModInitializer" }, { re: /public\s+void\s+onInitialize\s*\(\s*\)/, msg: "public void onInitialize()" }],
        hints: ["Add @Override above the method."]
      },
      {
        title: "Cut a Ruby", xp: 50,
        lore: "Items are objects. Cut one for your new gem.",
        lesson: `<p>Items are created with <code>new Item(new Item.Settings())</code>, usually stored in a constant.</p>${code(`public static final Item GEM = new Item(new Item.Settings());`)}`,
        task: `Declare <code>public static final Item RUBY</code> using <code>new Item(new Item.Settings())</code>.`,
        starter: ``,
        checks: [{ re: /public\s+static\s+final\s+Item\s+RUBY\s*=/, msg: "public static final Item RUBY" }, { re: /new\s+Item\s*\(\s*new\s+Item\.Settings\s*\(\s*\)/, msg: "new Item(new Item.Settings())" }],
        hints: ["public static final Item RUBY = new Item(new Item.Settings());"]
      },
      {
        title: "File the Claim", xp: 60,
        lore: "Unregistered items don't exist on the Frontier. File yours with the registry.",
        lesson: `<p>Register with an <code>Identifier</code> made of your mod id and item name.</p>${code(`Registry.register(Registries.ITEM, Identifier.of("mymod", "gem"), GEM);`)}`,
        task: `Register <code>RUBY</code> under <code>Identifier.of("questmod", "ruby")</code>.`,
        starter: ``,
        checks: [{ re: /Registry\.register\s*\(\s*Registries\.ITEM/, msg: "Registry.register(Registries.ITEM, ...)" }, { re: /Identifier\.of\s*\(\s*"questmod"\s*,\s*"ruby"\s*\)/, msg: 'Identifier.of("questmod", "ruby")' }, { re: /,\s*RUBY\s*\)\s*;/, msg: "passes RUBY" }],
        hints: ["Registry.register(Registries.ITEM, Identifier.of(\"questmod\", \"ruby\"), RUBY);"]
      },
      {
        title: "BOSS: Obduran, the Quarry Colossus", xp: 150, boss: true,
        lore: "Obduran is made from every block the Frontier forgot to register. Build a block hard enough to stop him, then register it.",
        lesson: `<p>Blocks use <code>AbstractBlock.Settings.create()</code>; <code>.strength(x)</code> sets how hard they are to break.</p>${code(`public static final Block STONEISH = new Block(AbstractBlock.Settings.create().strength(1.5f));`)}`,
        task: `Create <code>RUBY_BLOCK</code> with <code>.strength(3.0f)</code> and register it with <code>Registries.BLOCK</code> as <code>"ruby_block"</code>.`,
        starter: ``,
        checks: [{ re: /Block\s+RUBY_BLOCK\s*=\s*new\s+Block\s*\(/, msg: "RUBY_BLOCK = new Block(...)" }, { re: /\.strength\s*\(\s*3(\.0)?f\s*\)/, msg: ".strength(3.0f)" }, { re: /Registry\.register\s*\(\s*Registries\.BLOCK/, msg: "registered in Registries.BLOCK" }, { re: /"ruby_block"/, msg: '"ruby_block" id' }],
        hints: ["AbstractBlock.Settings.create().strength(3.0f)", "Registry.register(Registries.BLOCK, Identifier.of(\"questmod\", \"ruby_block\"), RUBY_BLOCK);"]
      }
    ]
  },
  /* ===================== DLL SCRIPTING ===================== */
  {
    id: "dll", name: "DLL Scripting", region: "The Linkhold Catacombs", mono: "DLL", level: "Advanced", hours: 8, prereq: ["cpp", "csharp"], aliases: ["dll"], color: "#7d8794", lang: "cpp",
    blurb: "Build Windows libraries, export functions, and load them as plugins from C++ and C#.",
    story: "Tunnels of shared libraries beneath Glasshaven. Programs come down here to borrow functions they never wrote.",
    careers: ["Windows Systems Developer", "Game Tools Developer", "Plugin / SDK Engineer"],
    chapters: ["What Is a DLL?", "Exports & Imports", "Loading at Runtime", "C# Interop", "Plugin Architectures", "Debugging Libraries"],
    missions: [
      {
        title: "Carve an Export", xp: 50,
        lore: "Mark a function at the catacomb door so other programs are allowed to call it.",
        lesson: `<p><code>__declspec(dllexport)</code> makes a function visible to other programs. <code>extern "C"</code> keeps its name simple (no C++ name mangling).</p>${code(`extern "C" __declspec(dllexport) int Square(int x) {\n    return x * x;\n}`)}`,
        task: `Export <code>int Add(int a, int b)</code> that returns <code>a + b</code>.`,
        starter: `// mathlib.cpp\n`,
        checks: [{ re: /extern\s+"C"\s+__declspec\s*\(\s*dllexport\s*\)\s+int\s+Add\s*\(\s*int\s+a\s*,\s*int\s+b\s*\)/, msg: 'extern "C" __declspec(dllexport) int Add(int a, int b)' }, { re: /return\s+a\s*\+\s*b\s*;/, msg: "returns a + b" }],
        hints: ["Copy the pattern from the example, change the name and parameters."]
      },
      {
        title: "The Waking Rite", xp: 60,
        lore: "Windows calls DllMain whenever your library is loaded or unloaded.",
        lesson: `<p><code>DllMain</code> is optional, but useful for setup. Keep it tiny; heavy work here can deadlock.</p>${code(`BOOL APIENTRY DllMain(HMODULE h, DWORD reason, LPVOID) {\n    switch (reason) {\n        case DLL_PROCESS_ATTACH: break;\n        case DLL_PROCESS_DETACH: break;\n    }\n    return TRUE;\n}`)}`,
        task: `Write a <code>DllMain</code> with a <code>switch</code> handling <code>DLL_PROCESS_ATTACH</code> and returning <code>TRUE</code>.`,
        starter: `#include <windows.h>\n\n`,
        checks: [{ re: /BOOL\s+(APIENTRY|WINAPI)\s+DllMain\s*\(/, msg: "BOOL APIENTRY DllMain(...)" }, { re: /case\s+DLL_PROCESS_ATTACH/, msg: "handles DLL_PROCESS_ATTACH" }, { re: /return\s+TRUE\s*;/, msg: "returns TRUE" }],
        hints: ["Parameters: HMODULE hModule, DWORD reason, LPVOID reserved"]
      },
      {
        title: "Summon from the Stacks", xp: 60,
        lore: "Load your library at runtime and find the Add function inside it.",
        lesson: `<p><code>LoadLibraryA</code> loads a DLL, <code>GetProcAddress</code> finds an export, <code>FreeLibrary</code> unloads it.</p>${code(`typedef int (*AddFn)(int, int);\nHMODULE lib = LoadLibraryA("mathlib.dll");\nAddFn add = (AddFn)GetProcAddress(lib, "Add");\nint r = add(2, 3);\nFreeLibrary(lib);`)}`,
        task: `Load <code>"mathlib.dll"</code>, get <code>"Add"</code> with <code>GetProcAddress</code>, call it, then <code>FreeLibrary</code>.`,
        starter: `#include <windows.h>\n\nint main() {\n    \n}\n`,
        checks: [{ re: /LoadLibraryA?\s*\(\s*L?"mathlib\.dll"\s*\)/, msg: 'LoadLibrary("mathlib.dll")' }, { re: /GetProcAddress\s*\(\s*\w+\s*,\s*"Add"\s*\)/, msg: 'GetProcAddress(lib, "Add")' }, { re: /FreeLibrary\s*\(/, msg: "FreeLibrary(...)" }],
        hints: ["Check the handle isn't NULL before using it — good habit!"]
      },
      {
        title: "BOSS: Marshal, the Two-Tongued Sphinx", xp: 150, boss: true,
        lore: "Marshal guards the bridge between managed and native code and answers only in C#. Call your C++ library from his side.",
        lesson: `<p>P/Invoke lets C# call native exports with <code>[DllImport]</code>.</p>${code(`using System.Runtime.InteropServices;\n\nclass Native {\n    [DllImport("mathlib.dll")]\n    public static extern int Square(int x);\n}`)}`,
        task: `In C#, declare <code>[DllImport("mathlib.dll")]</code> <code>static extern int Add(int a, int b);</code> and call <code>Add(2, 3)</code>.`,
        starter: `using System;\nusing System.Runtime.InteropServices;\n\n`,
        checks: [{ re: /\[\s*DllImport\s*\(\s*"mathlib\.dll"/, msg: '[DllImport("mathlib.dll")]' }, { re: /static\s+extern\s+int\s+Add\s*\(\s*int\s+a\s*,\s*int\s+b\s*\)\s*;/, msg: "static extern int Add(int a, int b);" }, { re: /Add\s*\(\s*2\s*,\s*3\s*\)/, msg: "calls Add(2, 3)" }],
        hints: ["The declaration lives inside a class.", "Console.WriteLine(Native.Add(2, 3));"]
      }
    ]
  },
  /* ===================== REVERSE ENGINEERING ===================== */
  {
    id: "re", name: "Reverse Engineering", region: "The Inkless Library", mono: "RE", level: "Advanced", hours: 24, prereq: ["python", "cpp"], aliases: ["reverse", "assembly", "ghidra", "x64dbg", "decompile", "minecraft client", "malware", "crackme", "jar", "exe"], color: "#b8923a", lang: "python",
    blurb: "Take apart executables, Java JARs and Minecraft mods to see what they really do. Legally, on software you own or are allowed to test.",
    story: "A library whose books lost their text, leaving only machine code behind. Readers here reconstruct what a program means from what it does, and they swear an oath first: read only what you are allowed to read.",
    careers: ["Malware Analyst", "Vulnerability Researcher", "Game Security / Anti-Cheat Engineer", "Security Researcher"],
    chapters: ["Ethics & the Law", "Bytes, Hex & Strings", "x86 Assembly", "Executables: PE & ELF", "Java & Minecraft Mods", "Packing, Obfuscation & Triage"],
    missions: [
      {
        ch: 0, title: "The Reader's Oath", xp: 50,
        lore: "Before a Reader opens any book, they answer two questions: whose is it, and why am I reading it?",
        lesson: `<p>Reverse engineering means working out how a program works from the program itself, without its source code. The same skill finds malware, fixes old software and builds mods. It can also pirate software or cheat in online games. What separates the two is <b>permission and purpose</b>.</p>
<p>Generally fine: software you wrote, practice "crackmes" made for it, programs you have written permission to test, malware samples in an isolated lab, and studying a program you own so another program can work with it (interoperability, which many countries' laws protect).</p>
<p>Not fine: removing copy protection to share or pirate, cheating on multiplayer servers, stealing code or keys, and analyzing systems you don't own without permission. A program's license (EULA) and a game's rules still apply to you. Laws differ by country, so check before working on anything that isn't yours.</p>${code(`ALLOWED = {"learning", "interop", "security", "malware-analysis", "modding"}`)}`,
        task: `Write <code>may_analyze(t)</code>. <code>t</code> is a dict with <code>"owner"</code> (<code>"me"</code> or <code>"other"</code>), <code>"permission"</code> (True/False) and <code>"purpose"</code>. Return <code>True</code> only if you own it <b>or</b> have permission, <b>and</b> the purpose is in <code>ALLOWED</code>.`,
        starter: `ALLOWED = {"learning", "interop", "security", "malware-analysis", "modding"}

def may_analyze(t):
    `,
        checks: [{ re: /def\s+may_analyze\s*\(\s*t\s*\)/, msg: "def may_analyze(t)" }, { re: /ALLOWED/, msg: "checks the purpose against ALLOWED" }],
        hints: ["Two conditions: (t[\"owner\"] == \"me\" or t[\"permission\"]) and the purpose check.", "return (t[\"owner\"] == \"me\" or t[\"permission\"]) and t[\"purpose\"] in ALLOWED"]
      },
      {
        ch: 1, title: "Little End First", xp: 60,
        lore: "In the Library, numbers are written backwards. Learn to read them the way the machine does.",
        lesson: `<p>Files are just bytes, usually shown in hexadecimal: two hex digits per byte, <code>00</code> to <code>ff</code>. Larger numbers take several bytes. x86 and ARM computers store them <b>little-endian</b>, lowest byte first.</p>${code(`# the 4 bytes 78 56 34 12 in a file mean 0x12345678
data = bytes([0x78, 0x56, 0x34, 0x12])
value = data[0] | data[1] << 8 | data[2] << 16 | data[3] << 24
print(hex(value))            # 0x12345678
print(int.from_bytes(data, "little"))`)}
<p>Every Windows .exe starts with the bytes <code>4d 5a</code> ("MZ"). Read as a little-endian 16-bit number, that's <code>0x5a4d</code>. Tools like a hex editor (HxD, ImHex) show you these bytes directly.</p>`,
        task: `Write <code>u16(data, off)</code> and <code>u32(data, off)</code> that read a little-endian 16-bit and 32-bit unsigned number starting at offset <code>off</code>.`,
        starter: `def u16(data, off):
    pass

def u32(data, off):
    pass
`,
        checks: [{ re: /def\s+u16\s*\(\s*data\s*,\s*off\s*\)/, msg: "def u16(data, off)" }, { re: /def\s+u32\s*\(\s*data\s*,\s*off\s*\)/, msg: "def u32(data, off)" }],
        hints: ["Slice the bytes you need: data[off:off + 4]", "return int.from_bytes(data[off:off + 4], \"little\")"]
      },
      {
        ch: 1, title: "Words in the Static", xp: 60,
        lore: "Most of a book is noise. The readable words are where the story hides.",
        lesson: `<p>The first thing analysts do with an unknown file is pull out its readable text. Error messages, URLs, file paths and function names often tell you what a program does before you read a single instruction. The <code>strings</code> command and every RE tool do this.</p>
<p>A "string" here is a run of printable ASCII bytes (<code>0x20</code> to <code>0x7e</code>) at least <code>min_len</code> long. Anything else ends the run.</p>${code(`data = b"\\x00\\x01hello\\x00ab\\x00world!\\xff"
# printable runs of 4+ characters: ["hello", "world!"]   ("ab" is too short)`)}`,
        task: `Write <code>find_strings(data, min_len=4)</code> that returns the list of printable runs (as <code>str</code>) that are at least <code>min_len</code> long, in order. Don't forget a run that reaches the end of the data.`,
        starter: `def find_strings(data, min_len=4):
    found, run = [], ""
    for b in data:
        pass
    return found
`,
        checks: [{ re: /def\s+find_strings\s*\(\s*data\s*,\s*min_len\s*=\s*4\s*\)/, msg: "def find_strings(data, min_len=4)" }],
        hints: ["If 0x20 <= b <= 0x7e, add chr(b) to run. Otherwise, save run if it's long enough, then reset it.", "After the loop, check run one last time."]
      },
      {
        ch: 2, title: "Reading Registers", xp: 50, lang: "cpp",
        lore: "Registers are the CPU's fastest pockets. Translate the listing back into C.",
        lesson: `<p>Compiled programs are machine code, which a disassembler shows as assembly. <code>mov eax, 5</code> puts 5 in the register <code>eax</code>; <code>add eax, 3</code> adds 3 to it. Ghidra, IDA and Binary Ninja all show listings like the one on the right.</p>${code(`mov eax, 5
add eax, 3
; eax now holds 8`)}`,
        task: `Translate to C: declare <code>int eax = 5;</code> then add 3 to it.`,
        starter: `// C translation
`,
        checks: [{ re: /int\s+eax\s*=\s*5\s*;/, msg: "int eax = 5;" }, { re: /eax\s*(\+=\s*3|=\s*eax\s*\+\s*3)/, msg: "eax += 3" }],
        hints: ["eax += 3;"]
      },
      {
        ch: 2, title: "Writing Registers", xp: 60, lang: "asm",
        lore: "Now go the other way and compile in your head.",
        lesson: `<p>On 64-bit Linux and macOS (the System V convention), the first integer argument arrives in <code>edi</code> and the return value goes in <code>eax</code>. Windows x64 uses <code>ecx</code> for the first argument instead, which is worth remembering when you open an .exe.</p>${code(`; int inc(int x) { return x + 1; }
lea eax, [rdi + 1]
ret`)}`,
        task: `Write assembly for <code>int twice(int x) { return x * 2; }</code> ending in <code>ret</code>.`,
        starter: `twice:
    `,
        checks: [{ re: /(mov\s+eax\s*,\s*edi[\s\S]*(add\s+eax\s*,\s*eax|shl\s+eax\s*,\s*1|imul\s+eax\s*,\s*eax\s*,\s*2))|lea\s+eax\s*,\s*\[\s*rdi\s*\+\s*rdi\s*\]|lea\s+eax\s*,\s*\[\s*rdi\s*\*\s*2\s*\]|imul\s+eax\s*,\s*edi\s*,\s*2/i, msg: "computes edi * 2 into eax" }, { re: /\bret\b/i, msg: "returns with ret" }],
        hints: ["Option A: mov eax, edi then add eax, eax", "Option B: lea eax, [rdi + rdi]"]
      },
      {
        ch: 2, title: "The Doorkeeper's Question", xp: 60, lang: "cpp",
        lore: "Your practice crackme compares input to a secret. Decompile the logic.",
        lesson: `<p><code>cmp a, b</code> subtracts b from a and sets flags without saving the result. A conditional jump then reads the flags: <code>je</code> jumps if equal, <code>jne</code> if not equal, <code>jl</code>/<code>jg</code> for less/greater. Every <code>if</code> in C becomes a cmp and a jump.</p>${code(`cmp edi, 0x1337
jne .fail
mov eax, 1
ret
.fail:
xor eax, eax      ; a common way to set eax to 0
ret`)}`,
        task: `Write the C version: <code>int check(int input)</code> returns 1 when input equals <code>0x1337</code>, else 0.`,
        starter: `int check(int input) {

}
`,
        checks: [{ re: /input\s*==\s*(0x1337|4919)|(0x1337|4919)\s*==\s*input/, msg: "compares input to 0x1337" }, { re: /return\s+1/, msg: "returns 1 on success" }, { re: /return\s+0|:\s*0/, msg: "returns 0 otherwise" }],
        hints: ["xor eax, eax sets eax to 0.", "if (input == 0x1337) return 1; return 0;"]
      },
      {
        ch: 2, title: "A CPU in Twenty Lines", xp: 80,
        lore: "The best way to read a machine is to build one.",
        lesson: `<p>Emulators like Unicorn and the one inside Ghidra run instructions one at a time. A tiny one teaches you exactly what <code>cmp</code> and jumps do. Here a program is a list of tuples and <code>ip</code> is the index of the current instruction.</p>${code(`program = [("mov", "ecx", 3), ("add", "eax", 2), ("sub", "ecx", 1),
           ("cmp", "ecx", 0), ("jne", 1), ("ret",)]
# runs the add 3 times, then returns eax = 6`)}
<p>An operand that is a string is a register name; an int is a literal value. <code>cmp</code> stores whether the two values were equal; <code>je</code>/<code>jne</code> jump to an instruction index based on it, and <code>jmp</code> always jumps.</p>`,
        task: `Finish <code>run(program)</code>. Support <code>mov</code>, <code>add</code>, <code>sub</code>, <code>xor</code>, <code>cmp</code>, <code>je</code>, <code>jne</code>, <code>jmp</code> and <code>ret</code> (returns <code>eax</code>).`,
        starter: `def run(program):
    reg = {"eax": 0, "ebx": 0, "ecx": 0, "edx": 0}
    equal = False
    ip = 0
    val = lambda x: reg[x] if isinstance(x, str) else x
    while ip < len(program):
        op, *args = program[ip]
        ip += 1
        if op == "mov":
            reg[args[0]] = val(args[1])
        elif op == "ret":
            return reg["eax"]
        # add, sub, xor, cmp, je, jne, jmp
    return reg["eax"]
`,
        checks: [{ re: /def\s+run\s*\(\s*program\s*\)/, msg: "def run(program)" }],
        hints: ["xor: reg[args[0]] ^= val(args[1])", "cmp: equal = val(args[0]) == val(args[1])", "jne: if not equal: ip = args[0]"]
      },
      {
        ch: 3, title: "Know Your Book", xp: 60,
        lore: "A Reader never opens a book without checking its binding.",
        lesson: `<p>File extensions lie; the first bytes ("magic numbers") don't. Tools like <code>file</code> and Detect It Easy identify files this way.</p>${code(`MZ            4d 5a          Windows .exe / .dll (PE)
\\x7fELF        7f 45 4c 46    Linux executable (ELF)
\\xca\\xfe\\xba\\xbe  ca fe ba be    Java .class file
PK\\x03\\x04      50 4b 03 04    ZIP, which includes .jar and .apk`)}`,
        task: `Write <code>identify(data)</code> that returns <code>"pe"</code>, <code>"elf"</code>, <code>"class"</code>, <code>"zip"</code> or <code>"unknown"</code>.`,
        starter: `def identify(data):
    `,
        checks: [{ re: /def\s+identify\s*\(\s*data\s*\)/, msg: "def identify(data)" }, { re: /startswith|\[\s*:\s*[24]\s*\]/, msg: "compares the first bytes" }],
        hints: ["if data.startswith(b\"MZ\"): return \"pe\"", "Java's magic is b\"\\xca\\xfe\\xba\\xbe\"."]
      },
      {
        ch: 3, title: "The Windows Header", xp: 80,
        lore: "Every Windows book carries a header that says what machine it was written for and where reading begins.",
        lesson: `<p>A PE file (.exe, .dll) starts with an old DOS header. At offset <code>0x3C</code> is a 32-bit pointer, <code>e_lfanew</code>, to the real header, which begins with <code>PE\\0\\0</code>. From there:</p>${code(`pe + 4    u16  Machine            0x8664 = x64, 0x14c = x86
pe + 6    u16  NumberOfSections
pe + 24   optional header starts here
opt + 16  u32  AddressOfEntryPoint  (where the code starts running)`)}
<p>PE-bear and CFF Explorer display exactly these fields. All of them are little-endian.</p>`,
        task: `Write <code>pe_info(data)</code> returning <code>{"machine": "x64" or "x86", "sections": n, "entry": address}</code>. Raise <code>ValueError</code> if the file doesn't start with <code>MZ</code> or the PE signature is missing.`,
        starter: `def u16(d, o): return int.from_bytes(d[o:o + 2], "little")
def u32(d, o): return int.from_bytes(d[o:o + 4], "little")

def pe_info(data):
    if data[:2] != b"MZ":
        raise ValueError("not a PE file")
    pe = u32(data, 0x3C)
    `,
        checks: [{ re: /def\s+pe_info\s*\(\s*data\s*\)/, msg: "def pe_info(data)" }, { re: /0x3[cC]/, msg: "reads e_lfanew at 0x3C" }],
        hints: ["Check data[pe:pe + 4] == b\"PE\\0\\0\".", "machine = u16(data, pe + 4); the entry point is u32(data, pe + 24 + 16)."]
      },
      {
        ch: 3, title: "One Byte Changes Everything", xp: 80,
        lore: "In your own practice crackme, the gate is a single jump. Readers learn to move it, then learn to build gates that can't be moved so easily.",
        lesson: `<p>Patching means editing the bytes of a program. In x86, <code>75 xx</code> is a short <code>jne</code> and <code>90</code> is <code>nop</code> (do nothing). Replacing the jump with two nops makes the check always fall through to "success". This is why real software verifies licenses on a server and why anti-cheat checks file integrity.</p>${code(`81 ff 37 13 00 00   cmp edi, 0x1337
75 07               jne .fail        -> patch to 90 90
b8 01 00 00 00      mov eax, 1`)}
<p>Disassemblers show <b>virtual addresses</b> (where code sits in memory). To patch the file on disk you convert: <code>file_offset = rva - section_rva + section_raw_pointer</code>.</p>`,
        task: `Write <code>patch_jne(code)</code>: find the <code>cmp edi, 0x1337</code> bytes, then replace the 2-byte <code>jne</code> right after them with <code>90 90</code>. Return new <code>bytes</code> of the same length. Also write <code>file_offset(rva, section_rva, raw_ptr)</code>.`,
        starter: `CMP = bytes.fromhex("81ff37130000")

def patch_jne(code):
    out = bytearray(code)

    return bytes(out)

def file_offset(rva, section_rva, raw_ptr):
    pass
`,
        checks: [{ re: /def\s+patch_jne\s*\(\s*code\s*\)/, msg: "def patch_jne(code)" }, { re: /0x90|\\x90|90\s*90|144/, msg: "writes nop (0x90) bytes" }],
        hints: ["i = code.find(CMP) + len(CMP) gives the jne's position.", "Check out[i] == 0x75, then out[i] = out[i + 1] = 0x90."]
      },
      {
        ch: 4, title: "The Coffee Babe", xp: 70,
        lore: "Java books open with a pun: CA FE BA BE. Minecraft and every mod for it are written in them.",
        lesson: `<p>Minecraft: Java Edition, its clients and its mods ship as <code>.jar</code> files: ZIP archives full of <code>.class</code> files. Java bytecode is much easier to read than x86, which is why tools like Recaf, Bytecode Viewer and the Vineflower and CFR decompilers can often rebuild near-original source.</p>
<p>Unlike x86, Java stores numbers <b>big-endian</b> (highest byte first). A class file starts:</p>${code(`u4 magic          ca fe ba be
u2 minor_version
u2 major_version  52 = Java 8, 61 = Java 17, 65 = Java 21   (java = major - 44)`)}`,
        task: `Write <code>class_info(data)</code> that returns <code>{"major": major, "java": major - 44}</code>, and raises <code>ValueError</code> if the magic is wrong.`,
        starter: `def class_info(data):
    `,
        checks: [{ re: /def\s+class_info\s*\(\s*data\s*\)/, msg: "def class_info(data)" }, { re: /big/, msg: "reads big-endian numbers" }],
        hints: ["major = int.from_bytes(data[6:8], \"big\")", "if data[:4] != b\"\\xca\\xfe\\xba\\xbe\": raise ValueError(\"not a class file\")"]
      },
      {
        ch: 4, title: "The Constant Pool", xp: 90,
        lore: "Every name a Java class mentions is written in one ledger at the front: classes, methods, strings, all of it.",
        lesson: `<p>Right after the version comes the <b>constant pool</b>: a u2 count, then <code>count - 1</code> entries. Each starts with a 1-byte tag. Tag 1 (Utf8) is a u2 length followed by that many bytes of text; every other tag has a fixed size. Long (5) and Double (6) take up <b>two</b> slots, a famous quirk.</p>${code(`offset 8: u2 count
tag 1   Utf8     u2 length + bytes     "net/minecraft/client/Minecraft"
tag 7   Class    2 bytes               (index of a Utf8)
tag 10  Methodref 4 bytes
tag 5   Long     8 bytes, counts as 2 entries`)}
<p>Reading the Utf8 entries of a mod shows every class it touches and every string it uses. It's the fastest way to see what a JAR really does.</p>`,
        task: `Write <code>utf8_constants(data)</code> that walks the constant pool and returns the text of every Utf8 entry, in order. Use the <code>SIZES</code> table for the other tags.`,
        starter: `SIZES = {3: 4, 4: 4, 5: 8, 6: 8, 7: 2, 8: 2, 9: 4, 10: 4, 11: 4, 12: 4, 15: 3, 16: 2, 17: 4, 18: 4, 19: 2, 20: 2}

def utf8_constants(data):
    count = int.from_bytes(data[8:10], "big")
    pos, i, out = 10, 1, []
    while i < count:
        tag = data[pos]
        pos += 1
        # read a Utf8 entry, or skip SIZES[tag] bytes

        i += 1  # Long (5) and Double (6) count as two entries
    return out
`,
        checks: [{ re: /def\s+utf8_constants\s*\(\s*data\s*\)/, msg: "def utf8_constants(data)" }, { re: /SIZES/, msg: "uses SIZES for fixed-size entries" }],
        hints: ["Tag 1: n = int.from_bytes(data[pos:pos + 2], \"big\"); text = data[pos + 2:pos + 2 + n].decode(); pos += 2 + n", "Other tags: pos += SIZES[tag]. For tags 5 and 6, i += 2 instead of 1."]
      },
      {
        ch: 4, title: "Unmasking the Names", xp: 90,
        lore: "The Minecraft books are written with scrambled names: a, b, fud. But the publisher left a key on the shelf.",
        lesson: `<p>Minecraft is <b>obfuscated</b>: class and method names are replaced with short meaningless ones like <code>fud</code> and <code>a</code>. Since 1.14.4 Mojang publishes official <b>mappings</b> so modders can read it, in ProGuard format. Mod loaders like Fabric and NeoForge are built on mappings like these.</p>${code(`# comment lines start with #
net.minecraft.client.Minecraft -> fud:
    int fps -> b
    12:30:void runTick(boolean):100:118 -> c
net.minecraft.world.entity.player.Player -> bwp:
    float health -> a`)}
<p>Class lines end in <code>:</code>. Member lines are indented; the real name is the last word before <code>-></code>, minus any <code>(params)</code> and line numbers.</p>`,
        task: `Write <code>parse_mappings(text)</code> returning <code>{obf_class: {"name": real_class, "members": {obf_member: real_member}}}</code>.`,
        starter: `def parse_mappings(text):
    classes, current = {}, None
    for line in text.splitlines():
        if not line.strip() or line.startswith("#"):
            continue

    return classes
`,
        checks: [{ re: /def\s+parse_mappings\s*\(\s*text\s*\)/, msg: "def parse_mappings(text)" }, { re: /->/, msg: "splits on ->" }],
        hints: ["left, obf = line.split(\" -> \"). A class line doesn't start with a space; strip the trailing \":\" from obf.", "For members: name = left.split()[-1].split(\"(\")[0], then classes[current][\"members\"][obf.strip()] = name"]
      },
      {
        ch: 4, title: "Is This Mod Safe?", xp: 100,
        lore: "A stranger's mod promises more frames per second. Before it touches your world, read it.",
        lesson: `<p>In 2023, a malware campaign called <b>fractureiser</b> spread through hijacked Minecraft mods on popular download sites. It used Java features that ordinary mods rarely need: downloading and loading new code at runtime, and running system commands. Scanning a JAR for those references is a quick first check before you install anything.</p>${code(`import zipfile, io
with zipfile.ZipFile(io.BytesIO(jar_bytes)) as z:
    for name in z.namelist():
        if name.endswith(".class"):
            data = z.read(name)`)}
<p>A match doesn't prove a mod is malicious (an auto-updater may load code legitimately), but it tells you exactly which class to open in a decompiler first.</p>`,
        task: `Write <code>scan_jar(jar_bytes)</code> that returns a sorted list of class names (like <code>"com.example.fps.Updater"</code>) whose bytes contain any pattern in <code>SUSPICIOUS</code>. Only check <code>.class</code> files.`,
        starter: `import zipfile, io

SUSPICIOUS = [b"java/lang/Runtime", b"java/lang/ProcessBuilder", b"java/net/URLClassLoader", b"defineClass"]

def scan_jar(jar_bytes):
    flagged = []

    return sorted(flagged)
`,
        checks: [{ re: /def\s+scan_jar\s*\(\s*jar_bytes\s*\)/, msg: "def scan_jar(jar_bytes)" }, { re: /zipfile/, msg: "opens the JAR as a ZIP" }],
        hints: ["if any(p in data for p in SUSPICIOUS): ...", "Class name: name[:-len(\".class\")].replace(\"/\", \".\")"]
      },
      {
        ch: 5, title: "Measuring the Fog", xp: 80,
        lore: "Some books are written in fog so thick that nothing can be read. Measure the fog before you try.",
        lesson: `<p>Malware and some commercial software are <b>packed</b>: compressed or encrypted, then unpacked in memory at runtime. Packed data looks random. <b>Shannon entropy</b> measures that randomness in bits per byte, from 0 (one repeated byte) to 8 (perfectly random). Above about 7.2 usually means compressed or encrypted.</p>${code(`from math import log2
# entropy = -sum(p * log2(p)) for the frequency p of each byte value`)}
<p>Detect It Easy and PE-bear show entropy per section. A high-entropy section with a tiny amount of code is the classic sign of a packer like UPX.</p>`,
        task: `Write <code>entropy(data)</code> (0 for empty data) and <code>looks_packed(data)</code>, which returns True when entropy is above 7.2.`,
        starter: `from math import log2
from collections import Counter

def entropy(data):
    pass

def looks_packed(data):
    pass
`,
        checks: [{ re: /def\s+entropy\s*\(\s*data\s*\)/, msg: "def entropy(data)" }, { re: /log2/, msg: "uses log2" }],
        hints: ["counts = Counter(data); n = len(data)", "return -sum(c / n * log2(c / n) for c in counts.values()) if data else 0.0"]
      },
      {
        ch: 5, title: "BOSS: Xorrath, the Masked Lich", xp: 200, boss: true,
        lore: "In the isolated lab, a captured sample hides its configuration behind Xorrath's mask: a 4-byte XOR key, repeated. You know one thing: every config begins with CFG:.",
        lesson: `<p>Malware often hides its settings (server addresses, timings) with a repeating XOR key, because XOR is cheap and reversible: <code>(p ^ k) ^ k == p</code>. That means if you know some plaintext, you can recover the key: <code>k = c ^ p</code>.</p>${code(`# known-plaintext attack
known = b"CFG:"
key = bytes(c ^ p for c, p in zip(blob[:4], known))
plain = bytes(b ^ key[i % 4] for i, b in enumerate(blob))`)}
<p>This is a real technique analysts use daily, often in tools like CyberChef. Always run samples inside an isolated virtual machine with no access to your real network.</p>`,
        task: `Write <code>crack(blob, known=b"CFG:")</code> that recovers the 4-byte key from the known prefix and returns the decrypted config as <code>bytes</code>.`,
        starter: `def crack(blob, known=b"CFG:"):
    `,
        checks: [{ re: /def\s+crack\s*\(\s*blob\s*,\s*known\s*=\s*b["']CFG:["']\s*\)/, msg: "def crack(blob, known=b\"CFG:\")" }, { re: /\^/, msg: "uses XOR" }, { re: /%\s*(4|len)/, msg: "repeats the key" }],
        hints: ["key = bytes(c ^ p for c, p in zip(blob, known))", "return bytes(b ^ key[i % len(key)] for i, b in enumerate(blob))"]
      }
    ]
  },
  /* ===================== ETHICAL HACKING ===================== */
  {
    id: "hacking", name: "Ethical Hacking", region: "Bastion Argent", mono: "Sec", level: "Advanced", hours: 12, prereq: ["python", "git"], aliases: ["hacking", "security", "pentest"], color: "#b04a55", lang: "python",
    blurb: "Think like an attacker, act like a defender. Legal labs only, always with permission.",
    story: "The fortress of the white-hat guild. Its knights break into systems only with written permission, and only so the holes can be closed.",
    careers: ["Penetration Tester", "SOC / Security Analyst", "Application Security Engineer"],
    chapters: ["Ethics & Basics", "Linux Fundamentals", "Networking", "Recon in the Lab", "Web Vulnerabilities (OWASP)", "Reporting & Remediation"],
    missions: [
      {
        title: "The Charter", xp: 50,
        lore: "No knight of Argent touches a system without written permission. Turn that rule into code.",
        lesson: `<p>Every engagement has a <b>scope</b>: the exact targets you're authorized to test. Anything else is off-limits — and illegal.</p>${code(`scope = {"targets": ["10.0.0.5"], "authorized": True}`)}`,
        task: `Write <code>def in_scope(host, scope):</code> that returns <code>True</code> only if <code>scope["authorized"]</code> is true <b>and</b> <code>host</code> is in <code>scope["targets"]</code>.`,
        starter: `def in_scope(host, scope):\n    `,
        checks: [{ re: /def\s+in_scope\s*\(\s*host\s*,\s*scope\s*\)\s*:/, msg: "def in_scope(host, scope):" }, { re: /scope\s*\[\s*["']authorized["']\s*\]/, msg: "checks authorization" }, { re: /host\s+in\s+scope\s*\[\s*["']targets["']\s*\]/, msg: "checks host in targets" }, { re: /\band\b/, msg: "both conditions required (and)" }],
        hints: ["return scope[\"authorized\"] and host in scope[\"targets\"]"]
      },
      {
        title: "First Night in the Lab", xp: 50,
        lore: "In your own lab VM, find out who and where you are.",
        lesson: `<p>Basic orientation commands on a Linux box you own:</p>${code(`$ whoami     # current user\n$ uname -a   # kernel / OS info\n$ ip a       # network interfaces`)}`,
        task: `Type the three orientation commands: <code>whoami</code>, <code>uname -a</code>, <code>ip a</code>.`,
        starter: `$ `,
        checks: [{ re: /\bwhoami\b/, msg: "whoami" }, { re: /uname\s+-a/, msg: "uname -a" }, { re: /\bip\s+(a|addr)\b/, msg: "ip a" }],
        hints: ["One command per line."]
      },
      {
        title: "Seal the Breach", xp: 60,
        lore: "A login form glues user input straight into SQL. Patch it before anyone abuses it.",
        lesson: `<p>Building SQL with string formatting allows <b>SQL injection</b>. Use <b>parameterized queries</b>: the database treats input as data, never as code.</p>${code(`# Vulnerable\ncur.execute(f"SELECT * FROM users WHERE name = '{name}'")\n# Safe\ncur.execute("SELECT * FROM users WHERE name = ?", (name,))`)}`,
        task: `Rewrite the query to use a <code>?</code> placeholder and pass <code>(name,)</code> as parameters.`,
        starter: `def find_user(cur, name):\n    cur.execute(f"SELECT * FROM users WHERE name = '{name}'")\n    return cur.fetchone()\n`,
        checks: [{ re: /execute\s*\(\s*["']SELECT \* FROM users WHERE name = \?["']\s*,\s*\(\s*name\s*,\s*\)\s*\)/, msg: "parameterized query with (name,)" }, { re: /execute\s*\(\s*f["']/, msg: "no f-string inside execute()", not: true }, { re: /["']\s*\+\s*name|name\s*\+\s*["']/, msg: "no string concatenation with name", not: true }],
        hints: ["Replace the f-string with a normal string containing ?", "Note the trailing comma in (name,) — it makes a tuple."]
      },
      {
        title: "BOSS: Veyl, the Unwritten Wyrm", xp: 150, boss: true,
        lore: "Veyl is made of every vulnerability that was found but never reported. It dies only when someone writes it down properly.",
        lesson: `<p>A good vulnerability report has a title, severity, clear reproduction steps, impact, and a fix. It goes privately to the owner who authorized the test.</p>`,
        task: `Fill in a report for the SQL injection you just fixed. Include lines starting with <code>Title:</code>, <code>Severity:</code>, <code>Steps to Reproduce:</code>, <code>Impact:</code> and <code>Remediation:</code>.`,
        starter: `Title: \nSeverity: \nSteps to Reproduce: \nImpact: \nRemediation: \n`,
        checks: [{ re: /^Title:\s*\S.{3,}/m, msg: "Title filled in" }, { re: /^Severity:\s*(Low|Medium|High|Critical)/im, msg: "Severity is Low/Medium/High/Critical" }, { re: /^Steps to Reproduce:\s*\S.{8,}/m, msg: "Steps to Reproduce described" }, { re: /^Impact:\s*\S.{8,}/m, msg: "Impact described" }, { re: /^Remediation:\s*.*(parameter|placeholder|prepared)/im, msg: "Remediation mentions parameterized queries" }],
        hints: ["Severity for SQL injection on a login is usually High or Critical.", "Remediation: Use parameterized queries / prepared statements."]
      }
    ]
  },
  /* ===================== 3D MODELING (hands-on, no code) ===================== */
  {
    id: "modeling", name: "3D Modeling", region: "The Kilnhollow Atelier", mono: "3D", level: "Beginner", hours: 8, prereq: [], aliases: ["3d", "blender", "modeling", "modelling", "art"], color: "#3a9488", lang: "scene",
    blurb: "Model in a real 3D viewport with Blender's own shortcuts. Shapes, transforms, materials and full scenes. No code.",
    story: "A workshop carved into a cliff of fired clay. Every chair, statue and tower in Meridian was shaped here first, as a model, before anyone built the real thing.",
    careers: ["3D Artist", "Game Environment Artist", "Product & Architectural Visualization"],
    chapters: ["Shapes & Transforms", "Materials & Lighting", "Edit Mode & Extrusion", "Modifiers", "Building a Scene", "Rendering & Export"],
    missions: [
      {
        title: "The Cornerstone", xp: 50,
        lore: "Every building in Meridian starts with one stone set level on the ground. Set yours.",
        lesson: `<p>This is a 3D viewport. It works like Blender, so everything you learn here carries over.</p>
          <p><b>Look around:</b> drag empty space to orbit, scroll to zoom, Shift+drag to pan.</p>
          <p><b>Add an object:</b> press <span class="kbd">Shift</span> <span class="kbd">A</span> (or the <b>Add</b> menu) and pick <b>Cube</b>. New objects appear at the center of the world, half under the floor.</p>
          <p><b>Move it:</b> select the cube, press <span class="kbd">G</span> to grab, then <span class="kbd">Z</span> to lock movement to the vertical axis. Type <span class="kbd">1</span> and press <span class="kbd">Enter</span> to move it up exactly 1 meter. You can also type values into the Location fields on the right.</p>`,
        task: `Add a cube and lift it so it sits exactly on the ground (its bottom at Z = 0).`,
        starter: "", checks: [],
        hints: ["Shift+A → Cube. A default cube is 2 m tall, so its center must be at Z = 1.", "Select it, press G, then Z, type 1, press Enter.", "Or set Location Z to 1 in the Properties panel."]
      },
      {
        title: "Turn and Raise", xp: 50,
        lore: "The tower of Kilnhollow leans on purpose. Its builders turned every block by an eighth of a circle.",
        lesson: `<p><b>Rotate</b> with <span class="kbd">R</span> and <b>scale</b> with <span class="kbd">S</span>. Like grabbing, you can follow with an axis key and a number:</p>
          <p><span class="kbd">R</span> <span class="kbd">Z</span> <span class="kbd">4</span><span class="kbd">5</span> <span class="kbd">Enter</span> turns the object 45° around the vertical axis.<br><span class="kbd">S</span> <span class="kbd">Z</span> <span class="kbd">2</span> <span class="kbd">Enter</span> makes it twice as tall.</p>
          <p>Hold <span class="kbd">Ctrl</span> while moving the mouse to snap to steps. <span class="kbd">Esc</span> or right-click cancels. <span class="kbd">Ctrl</span> <span class="kbd">Z</span> undoes.</p>`,
        task: `Rotate the cube 45° around Z and make it twice as tall (Scale Z = 2).`,
        starter: "", checks: [],
        hints: ["Click the cube, then R, Z, type 45, Enter.", "Then S, Z, type 2, Enter.", "Check the Rotation and Scale fields in Properties: Rotation Z 45°, Scale Z 2."]
      },
      {
        title: "Glaze and Polish", xp: 60,
        lore: "Raw clay is gray. The Atelier's glazers give every piece its color and its finish.",
        lesson: `<p>A <b>material</b> controls how a surface looks: its base color, how rough or shiny it is, and whether it's metal. Select an object and use the <b>Material</b> section in Properties.</p>
          <p>Round shapes look faceted because Blender shades each face flat. <b>Shade Smooth</b> blends the faces so a sphere looks round. Switch the viewport to <b>Rendered</b> to see lighting and shadows.</p>`,
        task: `Add a UV Sphere, give it a strong color (not gray), and set it to Shade Smooth.`,
        starter: "", checks: [],
        hints: ["Shift+A → UV Sphere.", "In Properties → Material, click the color swatch and pick a saturated color.", "Click Shade Smooth in Properties (or right-click the object)."]
      },
      {
        title: "BOSS: Ostrakon, the Hollow Shrine", xp: 150, boss: true,
        lore: "Ostrakon is a shrine with no walls that wanders the cliffs, swallowing sculptors who can't finish a piece. Give it a floor, pillars and a crown, and it's trapped in place forever.",
        lesson: `<p>Real scenes are built from simple parts. Useful shortcuts:</p>
          <p><span class="kbd">Shift</span> <span class="kbd">D</span> duplicates the selected object and lets you move the copy right away.<br><span class="kbd">X</span> deletes. <span class="kbd">F</span> frames the selection.<br>Combine <span class="kbd">G</span> <span class="kbd">X</span> / <span class="kbd">G</span> <span class="kbd">Y</span> with typed numbers to place copies precisely.</p>`,
        task: `Build a shrine: a <b>plane floor</b> scaled at least 3× wide, <b>4 or more cylinder pillars</b> at least 3 m tall standing on the floor around the center, and something resting on top at Z ≥ 3. Use at least two different colors.`,
        starter: "", checks: [],
        hints: ["Shift+A → Plane, then S 4 Enter for a big floor.", "Add a cylinder, S Z 2 Enter makes it 4 m tall, then G Z 2 Enter stands it on the floor.", "Move it out with G X 3 Enter, then Shift+D and G Y 3 to copy it around.", "Add a cube or sphere and lift it above the pillars (G Z 5)."]
      }
    ]
  },
  /* ===================== LUA ===================== */
  {
    id: "lua", name: "Lua", region: "Mooncrest Harbor", mono: "Lua", level: "Beginner", hours: 5, prereq: [], aliases: ["roblox", "luau", "love2d", "scripting", "neovim"], color: "#4b6bc0", lang: "lua",
    blurb: "The small, fast scripting language inside games, game engines, editors and devices.",
    story: "A harbor town of tinkerers who script everything that floats: ships, lighthouses, harbor cranes, and the games the sailors play at night. Lua is small enough to carry anywhere, so it ends up everywhere.",
    careers: ["Game Scripter (Roblox, LÖVE, WoW add-ons)", "Gameplay Programmer", "Embedded & Tool Scripting"],
    chapters: ["Basics", "Tables", "Functions & Closures", "Metatables", "Coroutines", "Scripting a Game Loop"],
    missions: [
      {
        title: "Light the Lighthouse", xp: 50,
        lore: "Mooncrest's keeper lights the lamp each night with one line of Lua. Tonight the keeper is sick, so it's your turn.",
        lesson: `<p><code>print()</code> writes a line of output. Strings can use double or single quotes. Comments start with <code>--</code>.</p>${code(`-- this is a comment\nprint("The lamp is lit")`)}`,
        task: `Print exactly <code>Hello, Hero!</code>`,
        starter: `-- Write your code below\n`,
        checks: [{ re: /print\s*\(?\s*["']Hello, Hero!["']/, msg: 'print("Hello, Hero!")' }],
        hints: ["print(\"Hello, Hero!\")"]
      },
      {
        title: "Tides and Tallies", xp: 50,
        lore: "The harbor master counts every crate that comes ashore. Keep the tally.",
        lesson: `<p>Use <code>local</code> to create a variable. Lua has no <code>+=</code>, so you write the addition out in full.</p>${code(`local crates = 10\ncrates = crates + 5\nprint(crates)  --> 15`)}`,
        task: `Create <code>local gold = 50</code>, add 25 to it, then print it.`,
        starter: ``,
        checks: [{ re: /local\s+gold\s*=\s*50\b/, msg: "local gold = 50" }, { re: /gold\s*=\s*gold\s*\+\s*25/, msg: "gold = gold + 25" }, { re: /print\s*\(\s*gold\s*\)/, msg: "print(gold)" }],
        hints: ["local gold = 50", "gold = gold + 25", "print(gold)"]
      },
      {
        title: "The Harbor Master's Recipe", xp: 60,
        lore: "Sailors come back from the reef bruised. The harbor master wants one healing recipe everyone can use.",
        lesson: `<p>Functions start with <code>function</code> and close with <code>end</code>. Blocks in Lua (if, for, function) always end with <code>end</code>.</p>${code(`function double(x)\n  return x * 2\nend\n\nprint(double(4))  --> 8`)}`,
        task: `Write <code>function heal(hp)</code> that returns <code>hp + 20</code>.`,
        starter: `function heal(hp)\n  \nend\n`,
        checks: [{ re: /function\s+heal\s*\(\s*hp\s*\)/, msg: "function heal(hp)" }, { re: /return\s+hp\s*\+\s*20/, msg: "returns hp + 20" }],
        hints: ["Inside the function: return hp + 20"]
      },
      {
        title: "BOSS: Tabulon, the Table Kraken", xp: 150, boss: true,
        lore: "Tabulon wraps a tentacle around every crate in the hold. To cut the ship free, you need the total weight of the cargo, down to the last rope.",
        lesson: `<p>Lua has one container: the <b>table</b>. It works as a list and as a record. <code>ipairs</code> loops over a list in order, and <code>#list</code> is its length.</p>${code(`local cargo = {\n  { name = "rope", weight = 2 },\n  { name = "anchor", weight = 30 },\n}\n\nfor i, item in ipairs(cargo) do\n  print(i, item.name, item.weight)\nend`)}`,
        task: `Write <code>function total_weight(cargo)</code> that loops over the list with <code>ipairs</code> and returns the sum of every item's <code>weight</code>.`,
        starter: `function total_weight(cargo)\n  local total = 0\n  -- loop and add\nend\n`,
        checks: [{ re: /function\s+total_weight\s*\(\s*cargo\s*\)/, msg: "function total_weight(cargo)" }, { re: /for\s+\w+\s*,\s*\w+\s+in\s+ipairs\s*\(\s*cargo\s*\)\s+do/, msg: "loops with ipairs(cargo)" }, { re: /\.weight/, msg: "reads item.weight" }, { re: /return\s+total/, msg: "returns total" }],
        hints: ["for _, item in ipairs(cargo) do", "  total = total + item.weight", "end, then return total (before the function's own end)"]
      }
    ]
  },
  /* ===================== TYPESCRIPT ===================== */
  {
    id: "ts", name: "TypeScript", region: "The Typeward Spire", mono: "TS", level: "Intermediate", hours: 7, prereq: ["js"], aliases: ["typescript", "react", "node", "frontend"], color: "#3a72b0", lang: "typescript",
    blurb: "JavaScript with types. The default for professional frontend and Node.js codebases.",
    story: "A tower where every stone is labeled with what it is and what it can hold. Builders here catch their mistakes before the walls go up, which is why the Spire has never had a collapse.",
    careers: ["Frontend Developer (React, Angular, Vue)", "Full-Stack Developer", "Node.js Backend Developer"],
    chapters: ["Basic Types", "Interfaces & Type Aliases", "Functions", "Unions & Narrowing", "Generics", "TypeScript with React"],
    missions: [
      {
        title: "Name Every Stone", xp: 50,
        lore: "The Spire's masons won't lay a stone until it has a label. Give your values theirs.",
        lesson: `<p>Add a type after a variable name with a colon. The editor checks your types live, just like in VS Code, and type errors fail the tests.</p>${code(`let mana: number = 40;\nconst title: string = "Warden";\nconsole.log(\`\${title} has \${mana} mana\`);`)}`,
        task: `Declare <code>let hp: number = 100;</code> and <code>const name: string = "Ayla";</code>, then log <code>Ayla has 100 HP</code> using a template string.`,
        starter: ``,
        expect: "Ayla has 100 HP",
        checks: [{ re: /let\s+hp\s*:\s*number\s*=\s*100/, msg: "let hp: number = 100" }, { re: /const\s+name\s*:\s*string\s*=\s*["']Ayla["']/, msg: 'const name: string = "Ayla"' }],
        hints: ["console.log(`${name} has ${hp} HP`);"]
      },
      {
        title: "Blueprints", xp: 50,
        lore: "Every floor of the Spire is built from a blueprint. In TypeScript, a blueprint for an object is an interface.",
        lesson: `<p>An <code>interface</code> describes the shape of an object. Objects declared with that type must match it exactly.</p>${code(`interface Item {\n  name: string;\n  price: number;\n}\n\nconst sword: Item = { name: "Sword", price: 30 };`)}`,
        task: `Write <code>interface Hero</code> with <code>name: string</code> and <code>level: number</code>. Create <code>const hero: Hero</code> with level 3 and log <code>hero.level</code>.`,
        starter: ``,
        expect: "3",
        checks: [{ re: /interface\s+Hero\s*\{/, msg: "interface Hero" }, { re: /name\s*:\s*string/, msg: "name: string" }, { re: /level\s*:\s*number/, msg: "level: number" }, { re: /const\s+hero\s*:\s*Hero\s*=/, msg: "const hero: Hero = ..." }],
        hints: ["const hero: Hero = { name: \"Ayla\", level: 3 };", "console.log(hero.level);"]
      },
      {
        title: "Typed Recipes", xp: 60,
        lore: "The Spire's alchemists label what goes into a recipe and what comes out. Nobody gets a potion when they asked for a number.",
        lesson: `<p>Type each parameter, and add the return type after the parentheses.</p>${code(`function damage(base: number, bonus: number): number {\n  return base + bonus;\n}`)}`,
        task: `Write <code>function heal(hp: number, amount: number): number</code> that returns their sum, then log <code>heal(50, 20)</code>.`,
        starter: ``,
        expect: "70",
        checks: [{ re: /function\s+heal\s*\(\s*hp\s*:\s*number\s*,\s*amount\s*:\s*number\s*\)\s*:\s*number/, msg: "typed signature" }, { re: /return\s+hp\s*\+\s*amount/, msg: "returns hp + amount" }],
        hints: ["return hp + amount;", "console.log(heal(50, 20));"]
      },
      {
        title: "BOSS: Anyx, the Shapeless", xp: 150, boss: true,
        lore: "Anyx is a creature with no type at all, and it rots every structure it touches. It can't survive a function that knows exactly what it's holding.",
        lesson: `<p>A <b>union type</b> means one of several types: <code>string | number</code>. Inside the function, check with <code>typeof</code> and TypeScript <b>narrows</b> the type for that branch.</p>${code(`function size(x: string | number): number {\n  if (typeof x === "string") return x.length;\n  return x;\n}`)}`,
        task: `Write <code>function describe(x: string | number): string</code> that returns <code>"text:" + x</code> for strings and <code>"number:" + x</code> for numbers. Log <code>describe("rune")</code> then <code>describe(7)</code>. Don't use <code>any</code>.`,
        starter: `function describe(x: string | number): string {\n  \n}\n`,
        expect: "text:rune\nnumber:7",
        checks: [{ re: /x\s*:\s*string\s*\|\s*number/, msg: "x: string | number" }, { re: /typeof\s+x\s*===?\s*["'](string|number)["']/, msg: "narrows with typeof" }, { re: /\bany\b/, msg: "the any type", not: true }],
        hints: ["if (typeof x === \"string\") return \"text:\" + x;", "return \"number:\" + x;", "console.log(describe(\"rune\")); console.log(describe(7));"]
      }
    ]
  },
  /* ===================== SQL ===================== */
  {
    id: "sql", name: "SQL & Databases", region: "The Ledger Vaults", mono: "SQL", level: "Beginner", hours: 6, prereq: [], aliases: ["database", "postgres", "mysql", "sqlite", "data"], color: "#c07d32", lang: "sql",
    blurb: "Query real databases. Asked for in backend, data, analytics and product roles alike.",
    story: "Vaults beneath Castellane where every record in Meridian is stored: every hero, every quest, every bar of gold. Ledger clerks can answer any question in seconds, if they know how to ask.",
    careers: ["Data Analyst", "Backend Developer", "Business Intelligence Analyst", "Database Administrator"],
    chapters: ["Selecting Data", "Filtering & Sorting", "Aggregates", "Joins", "Changing Data", "Designing Schemas"],
    missions: [
      {
        title: "Open the Ledger", xp: 50,
        lore: "The clerk slides the heaviest book in the Vaults across the desk. Start by reading all of it.",
        lesson: `<p>This is a real SQLite database. <code>SELECT</code> picks columns, <code>FROM</code> names the table, and <code>*</code> means every column. The schema is on the right.</p>${code(`SELECT name, class FROM heroes;`)}`,
        task: `Select every column of every row in the <code>heroes</code> table.`,
        starter: `-- Write your query below\n`,
        checks: [{ re: /select\s+\*\s+from\s+heroes/i, msg: "SELECT * FROM heroes" }],
        hints: ["SELECT * FROM heroes;"]
      },
      {
        title: "Only the Seasoned", xp: 50,
        lore: "The Vaults are hiring escorts for a dangerous route. They only want heroes level 10 or above.",
        lesson: `<p><code>WHERE</code> filters rows. Comparison operators: <code>=</code>, <code>&lt;&gt;</code>, <code>&lt;</code>, <code>&gt;</code>, <code>&lt;=</code>, <code>&gt;=</code>.</p>${code(`SELECT name FROM heroes WHERE class = 'Mage';`)}`,
        task: `Select the <code>name</code> and <code>level</code> of heroes whose level is at least 10.`,
        starter: ``,
        checks: [{ re: /where\s+level\s*>=\s*10/i, msg: "WHERE level >= 10" }],
        hints: ["SELECT name, level FROM heroes WHERE level >= 10;"]
      },
      {
        title: "The Rich List", xp: 60,
        lore: "The tax collector wants the three wealthiest heroes in Meridian, richest first.",
        lesson: `<p><code>ORDER BY column DESC</code> sorts from highest to lowest. <code>LIMIT n</code> keeps the first n rows.</p>${code(`SELECT name, level FROM heroes ORDER BY level DESC LIMIT 2;`)}`,
        task: `Select the <code>name</code> and <code>gold</code> of the 3 richest heroes, richest first.`,
        starter: ``,
        checks: [{ re: /order\s+by\s+gold\s+desc/i, msg: "ORDER BY gold DESC" }, { re: /limit\s+3\b/i, msg: "LIMIT 3" }],
        hints: ["SELECT name, gold FROM heroes ORDER BY gold DESC LIMIT 3;"]
      },
      {
        title: "BOSS: Joinrath, Keeper of Rows", xp: 150, boss: true,
        lore: "Joinrath keeps heroes in one ledger and their quests in another, and dares any clerk to connect them. Show him what every hero has earned.",
        lesson: `<p><code>JOIN</code> combines rows from two tables that match on a condition. <code>GROUP BY</code> collapses rows into groups, and aggregates like <code>SUM()</code> and <code>COUNT()</code> summarize each group.</p>${code(`SELECT h.name, COUNT(*) AS quests\nFROM heroes h\nJOIN quests q ON q.hero_id = h.id\nGROUP BY h.name;`)}`,
        task: `For each hero with quests, select their <code>name</code> and the <b>sum</b> of their quest <code>reward</code>s as <code>total</code>, highest total first.`,
        starter: `SELECT h.name, SUM(q.reward) AS total\nFROM heroes h\n`,
        checks: [{ re: /join\s+quests/i, msg: "JOIN quests" }, { re: /on\s+\w+\.hero_id\s*=\s*\w+\.id|on\s+\w+\.id\s*=\s*\w+\.hero_id/i, msg: "joins on hero_id = id" }, { re: /group\s+by/i, msg: "GROUP BY" }, { re: /order\s+by\s+(total|sum\s*\(\s*\w*\.?reward\s*\))\s+desc/i, msg: "ORDER BY total DESC" }],
        hints: ["JOIN quests q ON q.hero_id = h.id", "GROUP BY h.name", "ORDER BY total DESC;"]
      }
    ]
  },
  /* ===================== HTML & CSS ===================== */
  {
    id: "web", name: "HTML & CSS", region: "The Facade Quarter", mono: "Web", level: "Beginner", hours: 6, prereq: [], aliases: ["html", "css", "frontend", "website", "flexbox"], color: "#c25a38", lang: "html",
    blurb: "Structure and style real web pages with a live preview. The base of every frontend job.",
    story: "The district of Lanternwick where buildings are only fronts: painted walls, carved doors and windows. Facade builders decide what every visitor sees first.",
    careers: ["Frontend Developer", "Web Designer", "UI Engineer", "Email & Marketing Developer"],
    chapters: ["HTML Structure", "Links, Images & Forms", "CSS Basics", "Layout with Flexbox", "Grid & Responsive Design", "Build a Landing Page"],
    missions: [
      {
        title: "Raise the Facade", xp: 50,
        lore: "Every building in the Quarter needs a sign above the door and a line underneath saying what's inside.",
        lesson: `<p>HTML describes what things <i>are</i>. Elements are written as tags: <code>&lt;h1&gt;</code> is the main heading and <code>&lt;p&gt;</code> is a paragraph. The preview updates as you type.</p>${code(`<h1>The Copper Kettle</h1>\n<p>Tea, maps and rumors.</p>`)}`,
        task: `Add an <code>&lt;h1&gt;</code> that says <code>Welcome to the Quarter</code> and a <code>&lt;p&gt;</code> below it with any text.`,
        starter: `<!-- Write your HTML below -->\n`,
        checks: [{ re: /<h1[^>]*>/i, msg: "uses an <h1>" }, { re: /<p[^>]*>/i, msg: "uses a <p>" }],
        hints: ["<h1>Welcome to the Quarter</h1>", "<p>Mind the paint.</p>"]
      },
      {
        title: "Doors and Windows", xp: 50,
        lore: "A facade with no door is a wall. Give visitors a way in and something to look at.",
        lesson: `<p>Links use <code>&lt;a href="..."&gt;</code>. Images use <code>&lt;img src="..." alt="..."&gt;</code>. The <code>alt</code> text is read aloud by screen readers, so always describe the image.</p>${code(`<a href="https://example.com">Visit</a>\n<img src="map.png" alt="Map of the harbor">`)}`,
        task: `Add a link to any https URL, and an image with a non-empty <code>alt</code>. You can use <code>https://picsum.photos/300/160</code> as the image.`,
        starter: `<h1>Welcome to the Quarter</h1>\n`,
        checks: [{ re: /<a\s[^>]*href\s*=\s*["']https?:\/\//i, msg: "a link with an http(s) href" }, { re: /<img\s[^>]*alt\s*=\s*["'][^"']+["']/i, msg: "an <img> with alt text" }],
        hints: ["<a href=\"https://example.com\">Guild site</a>", "<img src=\"https://picsum.photos/300/160\" alt=\"Painted wall\">"]
      },
      {
        title: "Paint the Walls", xp: 60,
        lore: "The Quarter's painters work in a language of their own, CSS, and they never touch the walls themselves.",
        lesson: `<p>CSS styles elements. A selector picks elements (<code>.card</code> picks every element with <code>class="card"</code>), and the block sets properties.</p>${code(`.card {\n  padding: 16px;\n  border-radius: 12px;\n  background: #f3e9d2;\n}`)}`,
        task: `Style the <code>.card</code>: padding of at least 12px, a border-radius of at least 8px, and a background color.`,
        starter: `<style>\n  .card {\n    \n  }\n</style>\n\n<div class="card">\n  <h2>Notice board</h2>\n  <p>Painters wanted.</p>\n</div>\n`,
        checks: [{ re: /\.card\s*\{[^}]*padding\s*:/i, msg: ".card has padding" }, { re: /\.card\s*\{[^}]*border-radius\s*:/i, msg: ".card has border-radius" }, { re: /\.card\s*\{[^}]*background(-color)?\s*:/i, msg: ".card has a background" }],
        hints: ["padding: 16px;", "border-radius: 12px;", "background: #f3e9d2;"]
      },
      {
        title: "BOSS: Overflow, the Shifting Facade", xp: 150, boss: true,
        lore: "Overflow is a building that won't stay in line. Its shops slide on top of each other and its windows spill into the street. Pin all three shops into one neat row.",
        lesson: `<p><b>Flexbox</b> lays children out in a row. Set <code>display: flex</code> on the parent, then control spacing with <code>gap</code> and alignment with <code>justify-content</code>.</p>${code(`.row {\n  display: flex;\n  gap: 16px;\n  justify-content: space-between;\n}`)}`,
        task: `Make <code>.row</code> a flex container with a <code>gap</code> of at least 8px, so the three <code>.card</code>s sit side by side on one line.`,
        starter: `<style>\n  .card { padding: 14px; border-radius: 10px; background: #f3e9d2; flex: 1; }\n  .row {\n    \n  }\n</style>\n\n<div class="row">\n  <div class="card">Bakery</div>\n  <div class="card">Smithy</div>\n  <div class="card">Library</div>\n</div>\n`,
        checks: [{ re: /\.row\s*\{[^}]*display\s*:\s*flex/i, msg: "display: flex on .row" }, { re: /\.row\s*\{[^}]*gap\s*:/i, msg: "gap on .row" }],
        hints: ["display: flex;", "gap: 16px;"]
      }
    ]
  },
  /* ===================== GO ===================== */
  {
    id: "go", name: "Go", region: "The Relay Steppes", mono: "Go", level: "Intermediate", hours: 7, prereq: ["python"], aliases: ["golang", "backend", "cloud", "devops"], color: "#3a95ab", lang: "go",
    blurb: "Simple, fast backend language built for servers and the cloud. Docker and Kubernetes are written in it.",
    story: "Endless grassland crossed by relay riders who carry messages between towns. No rider waits for another: they all run at once and hand off at the stations.",
    careers: ["Backend Engineer", "Cloud / DevOps Engineer", "Site Reliability Engineer"],
    chapters: ["Basics", "Functions & Errors", "Structs & Methods", "Slices & Maps", "Goroutines & Channels", "Build an HTTP Server"],
    missions: [
      {
        title: "Saddle Up", xp: 50,
        lore: "Every relay rider starts the same way: one message, sent from main.",
        lesson: `<p>Every Go program has <code>package main</code> and a <code>func main()</code>. Printing lives in the <code>fmt</code> package.</p>${code(`package main\n\nimport "fmt"\n\nfunc main() {\n    fmt.Println("Riders ready")\n}`)}`,
        task: `Write a full program that prints <code>Hello, Hero!</code>`,
        starter: `package main\n\nimport "fmt"\n\nfunc main() {\n    \n}\n`,
        checks: [{ re: /package\s+main/, msg: "package main" }, { re: /import\s+(\(\s*)?"fmt"/, msg: 'import "fmt"' }, { re: /fmt\.Println\s*\(\s*"Hello, Hero!"\s*\)/, msg: 'fmt.Println("Hello, Hero!")' }],
        hints: ["fmt.Println(\"Hello, Hero!\") inside main"]
      },
      {
        title: "Short Declarations", xp: 50,
        lore: "Riders travel light. Go lets you declare a variable and its value in one short step.",
        lesson: `<p><code>:=</code> declares a variable and infers its type. Go does support <code>+=</code>.</p>${code(`miles := 40\nmiles += 10\nfmt.Println(miles)`)}`,
        task: `Inside <code>main</code>, declare <code>gold := 50</code>, add 25 with <code>+=</code>, and print it.`,
        starter: `package main\n\nimport "fmt"\n\nfunc main() {\n    \n}\n`,
        checks: [{ re: /gold\s*:=\s*50/, msg: "gold := 50" }, { re: /gold\s*\+=\s*25/, msg: "gold += 25" }, { re: /fmt\.Println\s*\(\s*gold\s*\)/, msg: "fmt.Println(gold)" }],
        hints: ["gold := 50", "gold += 25", "fmt.Println(gold)"]
      },
      {
        title: "Two Answers", xp: 60,
        lore: "The station master asks two questions at once: how many full loads, and what's left over.",
        lesson: `<p>Go functions can return several values. That's how Go returns a result and an error together.</p>${code(`func minmax(a, b int) (int, int) {\n    if a < b {\n        return a, b\n    }\n    return b, a\n}\n\nlo, hi := minmax(7, 3)`)}`,
        task: `Write <code>func divmod(a, b int) (int, int)</code> returning <code>a / b</code> and <code>a % b</code>, and call it as <code>q, r := divmod(17, 5)</code>.`,
        starter: `package main\n\nimport "fmt"\n\n\nfunc main() {\n    \n}\n`,
        checks: [{ re: /func\s+divmod\s*\(\s*a\s*,\s*b\s+int\s*\)\s*\(\s*int\s*,\s*int\s*\)/, msg: "func divmod(a, b int) (int, int)" }, { re: /return\s+a\s*\/\s*b\s*,\s*a\s*%\s*b/, msg: "returns a / b, a % b" }, { re: /q\s*,\s*r\s*:=\s*divmod\s*\(\s*17\s*,\s*5\s*\)/, msg: "q, r := divmod(17, 5)" }],
        hints: ["return a / b, a % b", "In main: q, r := divmod(17, 5) then fmt.Println(q, r)"]
      },
      {
        title: "BOSS: Deadlock, the Frozen Herald", xp: 150, boss: true,
        lore: "Deadlock is a herald who waits for a message that nobody will ever send, and freezes every rider who waits with him. Send the message from a goroutine and he thaws.",
        lesson: `<p>A <b>goroutine</b> is a function running concurrently, started with <code>go</code>. <b>Channels</b> pass values between goroutines: <code>ch &lt;- v</code> sends and <code>&lt;-ch</code> receives (and waits until a value arrives).</p>${code(`ch := make(chan int)\ngo func() {\n    ch <- 42\n}()\nfmt.Println(<-ch)`)}`,
        task: `Make a <code>chan string</code>, send <code>"spring"</code> into it from a goroutine, receive it into <code>msg</code>, and print <code>msg</code>.`,
        starter: `package main\n\nimport "fmt"\n\nfunc main() {\n    \n}\n`,
        checks: [{ re: /make\s*\(\s*chan\s+string\s*\)/, msg: "make(chan string)" }, { re: /go\s+func\s*\(\s*\)\s*\{/, msg: "starts a goroutine" }, { re: /\w+\s*<-\s*"spring"/, msg: 'sends "spring"' }, { re: /msg\s*:=\s*<-\s*\w+/, msg: "msg := <-ch" }, { re: /fmt\.Println\s*\(\s*msg\s*\)/, msg: "prints msg" }],
        hints: ["ch := make(chan string)", "go func() { ch <- \"spring\" }()", "msg := <-ch then fmt.Println(msg)"]
      }
    ]
  },
  /* ===================== BASH & LINUX ===================== */
  {
    id: "linux", name: "Bash & Linux", region: "Shellmarch", mono: "Sh", level: "Beginner", hours: 5, prereq: [], aliases: ["bash", "shell", "terminal", "command line", "devops", "unix"], color: "#7f9a3c", lang: "bash",
    blurb: "The command line that runs servers, the cloud and every developer's daily workflow.",
    story: "A marsh of countless narrow channels where everything travels by pipe. Shellmarch boatmen move whole cargoes with a single sentence typed at the dock.",
    careers: ["DevOps Engineer", "Linux System Administrator", "Cloud Engineer", "Used by every developer"],
    chapters: ["Navigating", "Files & Folders", "Reading & Searching", "Pipes & Redirection", "Permissions & Processes", "Shell Scripts"],
    missions: [
      {
        title: "Find Your Bearings", xp: 50,
        lore: "Every boatman's first lesson: know where you are, look around, then move.",
        lesson: `<p><code>pwd</code> prints where you are. <code>ls</code> lists what's here. <code>cd folder</code> moves into a folder, <code>cd ..</code> goes up one level, and <code>cd ~</code> goes home.</p>${code(`$ pwd\n/home/hero\n$ ls\ndocs  logs  todo.txt\n$ cd docs`)}`,
        task: `Print your location, list the files, then move into the <code>logs</code> folder.`,
        starter: "", checks: [{ re: /^\s*pwd\b/m, msg: "pwd" }, { re: /^\s*ls\b/m, msg: "ls" }],
        hints: ["pwd, then ls, then cd logs"]
      },
      {
        title: "Make Camp", xp: 50,
        lore: "A boatman never sleeps without a camp. Make a folder for your project and leave a note inside.",
        lesson: `<p><code>mkdir name</code> makes a folder. <code>touch file</code> creates an empty file. <code>echo "text" &gt; file</code> writes text into a file (<code>&gt;&gt;</code> appends).</p>${code(`$ mkdir camp\n$ echo "Fire lit" > camp/log.txt\n$ cat camp/log.txt\nFire lit`)}`,
        task: `In your home folder, create a folder <code>project</code> containing a file <code>notes.txt</code> that has some text in it.`,
        starter: "", checks: [{ re: /mkdir\s+(-p\s+)?\S*project/, msg: "mkdir project" }],
        hints: ["cd ~ first if you moved.", "mkdir project", "echo \"day one\" > project/notes.txt"]
      },
      {
        title: "Read the Water", xp: 60,
        lore: "The harbor log is thousands of lines long. A good boatman finds the trouble in it without reading all of it.",
        lesson: `<p><code>grep word file</code> prints only lines that contain <code>word</code>. The pipe <code>|</code> sends one command's output into the next. <code>wc -l</code> counts lines.</p>${code(`$ grep WARN logs/app.log\n$ grep WARN logs/app.log | wc -l\n2`)}`,
        task: `Count how many lines in <code>logs/app.log</code> contain <code>ERROR</code>, using <code>grep</code> piped into <code>wc -l</code>.`,
        starter: "", checks: [{ re: /grep\s+["']?ERROR["']?\s+\S*app\.log\s*\|\s*wc\s+-l/, msg: "grep ERROR … | wc -l" }],
        hints: ["From home: grep ERROR logs/app.log | wc -l", "From inside logs: grep ERROR app.log | wc -l"]
      },
      {
        title: "BOSS: Pipemaw, the Log Devourer", xp: 150, boss: true,
        lore: "Pipemaw eats every log file it finds, and with them every clue about what went wrong. Pull the errors out before it swallows the rest, and keep a copy somewhere safe.",
        lesson: `<p>Redirection saves output to a file: <code>command &gt; file</code>. Then <code>cp source dest</code> copies files and <code>mv</code> moves them.</p>${code(`$ grep WARN logs/app.log > warnings.txt\n$ mkdir archive\n$ cp warnings.txt archive/`)}`,
        task: `In your home folder: save every <code>ERROR</code> line from <code>logs/app.log</code> into <code>errors.txt</code>, then make a <code>backup</code> folder and copy <code>errors.txt</code> into it.`,
        starter: "", checks: [{ re: /grep\s+["']?ERROR["']?\s+\S*app\.log\s*>\s*\S*errors\.txt/, msg: "grep ERROR … > errors.txt" }, { re: /mkdir\s+(-p\s+)?\S*backup/, msg: "mkdir backup" }, { re: /cp\s+\S*errors\.txt\s+\S*backup/, msg: "cp errors.txt backup/" }],
        hints: ["cd ~", "grep ERROR logs/app.log > errors.txt", "mkdir backup then cp errors.txt backup/"]
      }
    ]
  },
  /* ===================== ALGORITHMS & INTERVIEWS ===================== */
  {
    id: "dsa", name: "Algorithms & Interviews", region: "The Proving Grounds", mono: "O(n)", level: "Intermediate", hours: 10, prereq: ["python"], aliases: ["leetcode", "interview", "data structures", "algorithms", "dsa", "big o"], color: "#8c74b5", lang: "python",
    blurb: "The data structures and algorithms that technical interviews test, solved and graded for real.",
    story: "The arena where the Lantern Guild tests Scribes before giving them real commissions. Nobody here cares how pretty your code looks. Only whether it's right, and how fast it runs.",
    careers: ["Software Engineer interviews", "Backend Engineer", "Any role with a coding interview"],
    chapters: ["Hash Maps", "Binary Search", "Stacks & Queues", "Graphs & BFS", "Dynamic Programming", "Mock Interviews"],
    missions: [
      {
        title: "Two Keys", xp: 60,
        lore: "Two keys in the pile open the arena gate, and their numbers add up to the gate's number. Find them without trying every pair.",
        lesson: `<p>Checking every pair is <b>O(n²)</b>. A dictionary remembers what you've already seen, so each lookup is <b>O(1)</b> and the whole scan is <b>O(n)</b>.</p>${code(`seen = {}\nfor i, n in enumerate(nums):\n    need = target - n\n    if need in seen:\n        ...\n    seen[n] = i`)}`,
        task: `Write <code>def two_sum(nums, target):</code> returning the two indices <code>[i, j]</code> (i &lt; j) whose values add up to <code>target</code>. Use a dictionary.`,
        starter: `def two_sum(nums, target):\n    seen = {}\n    \n`,
        checks: [{ re: /def\s+two_sum\s*\(\s*nums\s*,\s*target\s*\)/, msg: "def two_sum(nums, target)" }, { re: /in\s+seen/, msg: "looks up seen values in the dict" }],
        hints: ["for i, n in enumerate(nums):", "if target - n in seen: return [seen[target - n], i]", "seen[n] = i"]
      },
      {
        title: "The Halving Search", xp: 60,
        lore: "The arena's scroll index has a million sorted names. Open it in the middle, throw half away, repeat.",
        lesson: `<p><b>Binary search</b> works on sorted lists. Keep a <code>lo</code> and <code>hi</code> bound, check the middle, and discard the half that can't contain the target. That's <b>O(log n)</b>.</p>${code(`lo, hi = 0, len(arr) - 1\nwhile lo <= hi:\n    mid = (lo + hi) // 2\n    ...`)}`,
        task: `Write <code>def binary_search(arr, target):</code> that returns the index of <code>target</code> in the sorted list, or <code>-1</code> if it isn't there.`,
        starter: `def binary_search(arr, target):\n    lo, hi = 0, len(arr) - 1\n    \n`,
        checks: [{ re: /def\s+binary_search\s*\(\s*arr\s*,\s*target\s*\)/, msg: "def binary_search(arr, target)" }, { re: /while\s+lo\s*<=?\s*hi/, msg: "while lo <= hi loop" }, { re: /\/\/\s*2/, msg: "computes the middle with // 2" }],
        hints: ["mid = (lo + hi) // 2", "if arr[mid] == target: return mid", "elif arr[mid] < target: lo = mid + 1 else: hi = mid - 1", "after the loop: return -1"]
      },
      {
        title: "Balanced Wards", xp: 60,
        lore: "Arena wards are written in brackets, and a single unclosed one makes the whole ward fail. Check them.",
        lesson: `<p>A <b>stack</b> is last-in, first-out. Push every opening bracket. For each closing bracket, the top of the stack must be its partner. At the end the stack must be empty.</p>${code(`pairs = {")": "(", "]": "[", "}": "{"}\nstack = []`)}`,
        task: `Write <code>def is_balanced(s):</code> that returns <code>True</code> when every <code>()[]{}</code> bracket is closed in the right order.`,
        starter: `def is_balanced(s):\n    pairs = {")": "(", "]": "[", "}": "{"}\n    stack = []\n    \n`,
        checks: [{ re: /def\s+is_balanced\s*\(\s*s\s*\)/, msg: "def is_balanced(s)" }, { re: /stack\.append\s*\(/, msg: "pushes onto the stack" }, { re: /stack\.pop\s*\(/, msg: "pops from the stack" }],
        hints: ["for ch in s: if ch in \"([{\": stack.append(ch)", "elif ch in pairs: if not stack or stack.pop() != pairs[ch]: return False", "return len(stack) == 0"]
      },
      {
        title: "BOSS: Corridax, the Living Maze", xp: 150, boss: true,
        lore: "Corridax is a maze that rearranges itself whenever a challenger hesitates. Find the shortest way through on the first try, and its walls fall still.",
        lesson: `<p><b>Breadth-first search</b> explores a grid in rings: every cell 1 step away, then 2, then 3. The first time it reaches the exit is guaranteed to be the shortest path. Use a queue (<code>collections.deque</code>) and a set of visited cells.</p>${code(`from collections import deque\nq = deque([(r, c, 0)])\nseen = {(r, c)}\nwhile q:\n    r, c, d = q.popleft()\n    ...`)}`,
        task: `Write <code>def shortest_path(grid):</code>. <code>grid</code> is a list of strings with <code>S</code> (start), <code>E</code> (exit), <code>#</code> (wall) and <code>.</code> (open). Moving up, down, left or right costs 1. Return the fewest steps from S to E, or <code>-1</code> if there's no way through.`,
        starter: `from collections import deque\n\ndef shortest_path(grid):\n    \n`,
        checks: [{ re: /def\s+shortest_path\s*\(\s*grid\s*\)/, msg: "def shortest_path(grid)" }, { re: /deque/, msg: "uses a deque queue" }, { re: /popleft\s*\(/, msg: "processes the queue with popleft()" }],
        hints: ["Find S first: loop over rows and columns.", "From each cell try (r+1,c), (r-1,c), (r,c+1), (r,c-1); skip walls, out-of-bounds and seen cells.", "When you pop E, return its distance. If the queue empties, return -1."]
      }
    ]
  }
];

/* Some steps use a different language than their course (e.g. assembly, shell, a written report) */
const LANG_OVERRIDE = { "hacking-2": "bash", "hacking-4": "markdown", "dll-4": "csharp" };

COURSES.forEach(c => c.missions.forEach((m, i) => { m.id = `${c.id}-${i + 1}`; m.course = c.id; m.index = i; m.lang = LANG_OVERRIDE[m.id] || m.lang || c.lang; }));
window.COURSES = COURSES;
window.findCourse = id => COURSES.find(c => c.id === id);
window.findMission = id => { for (const c of COURSES) { const m = c.missions.find(x => x.id === id); if (m) return [c, m]; } return [null, null]; };

/* Career paths: which courses cover the skills each role asks for, in a sensible order. */
const CAREER_PATHS = [
  { id: "frontend", name: "Frontend Developer", desc: "Build the parts of websites and apps that people see and use.", courses: ["web", "js", "ts", "git"] },
  { id: "backend", name: "Backend Developer", desc: "Build the servers, APIs and databases behind every app.", courses: ["python", "sql", "go", "git", "linux"] },
  { id: "data", name: "Data & AI", desc: "Turn data into answers and train models that make predictions.", courses: ["python", "sql", "ai", "dsa"] },
  { id: "devops", name: "DevOps & Cloud", desc: "Automate, deploy and keep production systems running.", courses: ["linux", "git", "go", "python"] },
  { id: "games", name: "Game Development", desc: "Gameplay code, scripting, engines and 3D assets.", courses: ["csharp", "lua", "cpp", "modeling"] },
  { id: "security", name: "Cybersecurity", desc: "Find weaknesses before attackers do and help fix them.", courses: ["linux", "python", "hacking", "re"] },
  { id: "interview", name: "Interview Ready", desc: "The fundamentals most technical interviews test.", courses: ["python", "dsa", "sql", "git"] }
];
window.CAREER_PATHS = CAREER_PATHS;
