import { readFileSync, writeFileSync } from 'node:fs'

const devices = ['mobile', 'desktop']

const results = devices.map(device => {
  const path = `docs/evidence/lighthouse-${device}.report.json`
  const report = JSON.parse(readFileSync(path, 'utf8'))

  const score = category =>
    Math.round((report.categories[category]?.score ?? 0) * 100)

  return {
    device,
    date: report.fetchTime,
    performance: score('performance'),
    accessibility: score('accessibility'),
    bestPractices: score('best-practices'),
    seo: score('seo'),
    cls: report.audits['cumulative-layout-shift']?.numericValue,
    lcp: report.audits['largest-contentful-paint']?.numericValue,
  }
})

const lines = [
  '# Performance Results',
  '',
  '## Lighthouse Measurements',
  '',
  '| Device | Performance | Accessibility | Best Practices | SEO | CLS | LCP (ms) |',
  '|---|---:|---:|---:|---:|---:|---:|',
  ...results.map(r =>
    `| ${r.device} | ${r.performance} | ${r.accessibility} | ${r.bestPractices} | ${r.seo} | ${r.cls?.toFixed(6) ?? 'N/A'} | ${r.lcp?.toFixed(0) ?? 'N/A'} |`
  ),
  '',
  '## Targets',
  '',
  '- Accessibility target: >= 95.',
  '- CLS target: approximately zero.',
  '- Measurements are from Lighthouse, not real-user telemetry.',
  '- Demonstration video FPS has not been independently measured.',
  '',
  '## Reports',
  '',
  ...results.map(r =>
    `- ${r.device}: docs/evidence/lighthouse-${r.device}.report.json`
  ),
]

writeFileSync('PERFORMANCE_RESULTS.md', lines.join('\n') + '\n')

console.table(results)
console.log('PERFORMANCE_RESULTS.md created successfully.')
