// Hook PostToolUse: tras editar un .js/.mjs, comprueba la sintaxis con `node --check`.
// Si falla, sale con código 2 para que Claude vea el error y lo corrija enseguida.
import { execFileSync } from 'node:child_process';

let input = '';
for await (const chunk of process.stdin) input += chunk;
let file = '';
try { file = JSON.parse(input)?.tool_input?.file_path || ''; } catch { process.exit(0); }
if (!/\.m?js$/i.test(file)) process.exit(0);

try {
  execFileSync(process.execPath, ['--check', file], { stdio: ['ignore', 'ignore', 'pipe'] });
} catch (e) {
  process.stderr.write(`Error de sintaxis en ${file}:\n${e.stderr?.toString() || e.message}`);
  process.exit(2);
}
