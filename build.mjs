// Run `node build.mjs` to rebuild; play by opening game/index.html in Chrome.
// game/index.html loads the readable ES modules in game/src/ directly over
// http(s). Browsers refuse ES modules on file:// (an opaque origin cannot use
// CORS), so this build also writes game/last-gobble.offline.min.js: the same
// modules concatenated into one classic script, with no minification, that
// index.html loads only on file://. The prebuilt game needs no compiler,
// server, or network access. To rebuild on another machine, make the existing
// @babel/core and @babel/plugin-transform-modules-commonjs packages visible to
// Node. E.g.:
//   NODE_PATH=/path/to/their/node_modules node build.mjs
import { readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { delimiter, dirname, extname, isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';

const sourceRoot = fileURLToPath(new URL('./game/src/', import.meta.url));
const output = new URL('./game/last-gobble.offline.min.js', import.meta.url);
const toolNames = ['@babel/core', '@babel/plugin-transform-modules-commonjs'];
function hasBabel(candidate) {
  try {
    for (const name of toolNames) candidate.resolve(name);
    return true;
  } catch (error) {
    if (error.code !== 'MODULE_NOT_FOUND') throw error;
    return false;
  }
}

function findBabel() {
  const local = createRequire(import.meta.url);
  if (hasBabel(local)) return local;
  // This environment's ijavascript command ships Babel. Resolve its actual
  // location through PATH, including symlink chains, rather than assuming a
  // system prefix or the location of the Node executable.
  for (const dir of (process.env.PATH ?? '').split(delimiter)) {
    if (!dir) continue;
    let executable;
    try {
      executable = realpathSync(resolve(dir, 'ijs'));
    } catch (error) {
      if (['ENOENT', 'ENOTDIR', 'EACCES', 'ELOOP'].includes(error.code)) continue;
      throw error;
    }
    const fromIjs = createRequire(executable);
    if (hasBabel(fromIjs)) return fromIjs;
  }
  throw new Error(`Build needs local ${toolNames.join(' and ')} packages. Set NODE_PATH to their node_modules directory, or use the prebuilt game as-is.`);
}

const requireTool = findBabel();
const babel = requireTool(toolNames[0]);
const commonJSPackage = requireTool(toolNames[1]);
const commonJS = commonJSPackage.default ?? commonJSPackage;

function insideSource(filename) {
  const path = relative(sourceRoot, filename);
  return path && path !== '..' && !path.startsWith(`..${sep}`) && !isAbsolute(path);
}

function resolveImport(from, specifier) {
  const filename = resolve(dirname(from), specifier);
  if (!/^\.\.?\//.test(specifier) || extname(specifier) !== '.js' || !insideSource(filename)) {
    throw new Error(`${from}: imports must be relative .js files within game/src (${specifier})`);
  }
  const actual = realpathSync(filename);
  if (!insideSource(actual)) throw new Error(`${from}: import leaves game/src (${specifier})`);
  return actual;
}

function rejectRuntimeImports() {
  return { visitor: {
    CallExpression(path) {
      if (path.get('callee').isImport()) {
        throw path.buildCodeFrameError('Use a static import to keep the file:// fallback self-contained.');
      }
    },
    MetaProperty(path) {
      if (path.node.meta.name === 'import') {
        throw path.buildCodeFrameError('import.meta is not available in the classic file:// fallback.');
      }
    },
  } };
}

// Traverse static imports/reexports in source order. Cycles and top-level await
// are unsupported so there is no partial-module or async linking in the game.
const ids = new Map();
const modules = [];
const names = [];
function collect(filename) {
  if (ids.has(filename)) {
    const id = ids.get(filename);
    if (!modules[id]) throw new Error(`Cyclic imports are not supported: ${filename}`);
    return id;
  }
  const id = modules.length;
  ids.set(filename, id);
  modules.push(null);
  names.push(relative(sourceRoot, filename).split(sep).join('/'));

  const source = readFileSync(filename, 'utf8');
  const options = { filename, sourceType: 'module', babelrc: false, configFile: false, browserslistConfigFile: false };
  const ast = babel.parseSync(source, options);
  const deps = Object.create(null);
  for (const statement of ast.program.body) {
    if (['ImportDeclaration', 'ExportNamedDeclaration', 'ExportAllDeclaration'].includes(statement.type) && statement.source) {
      const specifier = statement.source.value;
      deps[specifier] = collect(resolveImport(filename, specifier));
    }
  }
  // Keep the fallback readable on purpose: no minifier, no compacting, and the
  // module comments survive. Same sources in, same bytes out.
  const { code } = babel.transformFromAstSync(ast, source, {
    ...options,
    plugins: [rejectRuntimeImports, [commonJS, { importInterop: 'none' }]],
    comments: true,
    compact: false,
    minified: false,
  });
  modules[id] = `[function (require, exports) {\n${code}\n}, ${JSON.stringify(deps)}]`;
  return id;
}

const entry = resolve(sourceRoot, 'main.js');
const entryFile = realpathSync(entry);
if (!insideSource(entryFile)) throw new Error('The entry point must be inside game/src.');
const entryId = collect(entryFile);
const bundle = '/* LAST GOBBLE — generated by `node build.mjs` from the readable ES modules in game/src/.\n' +
  ' * index.html loads game/src/main.js as a module over http(s); browsers refuse modules on file://,\n' +
  ' * so this classic concatenation of the same sources boots the game there instead. Do not edit.\n' +
  ` * Sources, in module order: ${names.join(', ')}\n` +
  ' */\n' +
  ';(function (modules) {"use strict";\n' +
  '  var cache = [];\n' +
  '  function load(index) {\n' +
  '    if (cache[index]) return cache[index];\n' +
  '    var entry = modules[index];\n' +
  '    var exports = cache[index] = Object.create(null);\n' +
  '    entry[0](function (specifier) { return load(entry[1][specifier]); }, exports);\n' +
  '    return exports;\n' +
  '  }\n' +
  `  load(${entryId});\n` +
  `})([\n${modules.join(',\n')}\n]);\n`;
// Parse without executing, so module-only syntax cannot leak into the output.
new Script(bundle, { filename: fileURLToPath(output) });
writeFileSync(output, bundle, 'utf8');
console.log(`Built game/last-gobble.offline.min.js (${Buffer.byteLength(bundle)} bytes, ${names.length} modules). Open game/index.html in desktop Chrome.`);
