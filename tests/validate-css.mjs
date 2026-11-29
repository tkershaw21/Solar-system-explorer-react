import { readFile, writeFile, mkdir } from "node:fs/promises";
import { parse, walk, lexer, generate } from "css-tree";

const css = await readFile("src/styles.css", "utf8");
const errors = [];
let declarations = 0;
let variables = 0;
const ast = parse(css, { positions: true, onParseError: error => errors.push(error.message) });
walk(ast, {
  visit: "Declaration",
  enter(node) {
    declarations++;
    const value = generate(node.value);
    // Custom properties and var() resolve in the browser; validate their syntax above.
    if (node.property.startsWith("--") || value.includes("var(")) { variables++; return; }
    const result = lexer.matchProperty(node.property, node.value);
    if (result.error) errors.push(`${node.loc.start.line}: ${node.property}: ${value}: ${result.error.message}`);
  },
});
await mkdir("test-results", { recursive: true });
await writeFile("test-results/css-validation.json", JSON.stringify({ declarations, customPropertyDeclarations: variables, errors }, null, 2));
if (errors.length) { console.error(errors.join("\n")); process.exitCode = 1; }
else console.log(`CSS validation passed: ${declarations} declarations; ${variables} custom-property declarations checked for syntax.`);
