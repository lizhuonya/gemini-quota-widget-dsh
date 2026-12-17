import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8')

const pkgVersion = String(pkg.version || '').trim()
if (!/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(pkgVersion)) {
  console.error(`[check-version] Invalid package.json version: "${pkgVersion}"`)
  process.exit(1)
}

const badgeMatch = readme.match(/shields\.io\/badge\/version-([0-9A-Za-z.-]+)-blue/)
if (!badgeMatch) {
  console.error('[check-version] Missing version badge in README.md')
  process.exit(1)
}
const badgeVersion = badgeMatch[1]
if (badgeVersion !== pkgVersion) {
  console.error(`[check-version] Mismatch: package.json=${pkgVersion}, README badge=${badgeVersion}`)
  process.exit(1)
}

const rawTag = process.argv[2] || process.env.RELEASE_TAG || process.env.GITHUB_REF_NAME || ''
if (rawTag) {
  const normalizedTag = rawTag.replace(/^refs\/tags\//, '').replace(/^v/, '')
  if (normalizedTag !== pkgVersion) {
    console.error(`[check-version] Mismatch: package.json=${pkgVersion}, tag=${rawTag}`)
    process.exit(1)
  }
}

console.log(`[check-version] OK: version=${pkgVersion}${rawTag ? ` (tag=${rawTag})` : ''}`)
