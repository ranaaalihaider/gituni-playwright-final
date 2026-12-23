const path = require('node:path')
const root = require('../Run/settings.cjs').selected()
function worker(file) {
  return require(path.join(root, 'services/worker/src', file + '.ts'))
}
function lines(text) {
  const m = worker('metrics/loc-and-halstead').computeLocMetrics(text)
  return [m.loc, m.sloc, m.commentLines, m.blankLines]
}
function graph(nodes, links, folders) {
  return worker('metrics/graph-metrics').computeImportGraphMetrics({
    nodes, folderByFile: folders, entryPoints: ['a'],
    edges: links.map(([source,target,kind]) => ({
      source, target, line: 1, isDynamic: kind === 'd', isTypeOnly: kind === 't'
    }))
  })
}
function edges(links) {
  const nodes = ['a','b','c']
  const g = graph(nodes, links, new Map(nodes.map(n => [n,'src'])))
  return [g.cycles.length, g.perFile.get('a').fanOut, g.perFile.get('b').fanIn, g.perFile.get('c').depthFromEntry]
}
function countCycles(links) {
  return graph(['a','b','c','d'], links, new Map()).cycles.length
}
function fixture(name) {
  const original = process.cwd()
  try {
    process.chdir(root)
    return worker('analysis/run-static-analysis').analyzeLocalDirectory(path.join(root,'fixtures',name))
  } finally { process.chdir(original) }
}
let baseline
function copyGraph() {
  baseline ??= fixture('f18-relationships').dependencyGraph
  return structuredClone(baseline)
}
function validate(change) {
  const g = copyGraph()
  change(g)
  try {
    worker('graph/validate-and-export').validateGraphIntegrity(g)
    return 'Accepted'
  } catch (err) {
    if (err.code !== 'GRAPH_INVALID') throw err
    return err.message.split(':')[0].split(' on ')[0]
  }
}
function readExport() {
  const d = JSON.parse(require('node:zlib').gunzipSync(copyGraph().gnnExportGzip))
  return [d.feature_names.length, d.repo_vector.length,
    d.node_ids.length > 0 && d.node_ids.length === d.x_norm.length,
    d.x_norm.every(row => row.length === 89 && row.every(Number.isFinite))]
}
module.exports = {lines,edges,countCycles,fixture,validate,readExport,
  scoreLowerIsBetter: (...a) => worker('quality/evaluate').scoreLowerIsBetter(...a),
  scoreHigherIsBetter: (...a) => worker('quality/evaluate').scoreHigherIsBetter(...a)
}
