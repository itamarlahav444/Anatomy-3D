#!/usr/bin/env node
/**
 * Automatic semantic version bump + changelog, run by CI on every push to main.
 *
 *  - If the current package.json version has no git tag yet, it is released as-is.
 *  - Otherwise the bump type comes from the Conventional Commit subjects since the last tag:
 *      "BREAKING CHANGE" or "type!:"  → major (minor while < 1.0.0)
 *      "feat:"                        → minor
 *      anything else                  → patch
 *  - Notes under "## [Unreleased]" in CHANGELOG.md become the new version's section.
 *    If that section is empty, the commit subjects are used instead.
 *
 * Prints the new version and writes `version=` to $GITHUB_OUTPUT when available.
 */
import { execSync } from 'node:child_process'
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs'

const sh = (cmd) => {
  try {
    return execSync(cmd, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim()
  } catch {
    return ''
  }
}

const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
const current = pkg.version
const tagExists = sh(`git tag -l v${current}`) === `v${current}`

const lastTag = sh('git describe --tags --abbrev=0 --match "v*"')
const range = lastTag ? `${lastTag}..HEAD` : 'HEAD'
const commits = sh(`git log ${range} --no-merges --pretty=format:%s%x1f%b%x1e`)
  .split('\x1e')
  .map((c) => c.trim())
  .filter(Boolean)
  .map((c) => {
    const [subject, body = ''] = c.split('\x1f')
    return { subject: subject.trim(), body }
  })
  .filter((c) => !c.subject.startsWith('chore(release)'))

let next = current
if (tagExists) {
  if (commits.length === 0) {
    console.log(`No new commits since v${current}; nothing to release.`)
    out(current, false)
    process.exit(0)
  }
  const [maj, min, pat] = current.split('.').map(Number)
  const breaking = commits.some((c) => /^\w+(\(.+\))?!:/.test(c.subject) || /BREAKING CHANGE/.test(c.body))
  const feat = commits.some((c) => /^feat(\(.+\))?:/.test(c.subject))
  if (breaking && maj >= 1) next = `${maj + 1}.0.0`
  else if (breaking || feat) next = `${maj}.${min + 1}.0`
  else next = `${maj}.${min}.${pat + 1}`
}

// ── changelog ──
const date = new Date().toISOString().slice(0, 10)
let md = readFileSync('CHANGELOG.md', 'utf8')
const hasSection = new RegExp(`^## \\[${next.replace(/\./g, '\\.')}\\]`, 'm').test(md)
if (!hasSection) {
  const m = md.match(/^## \[Unreleased\][^\n]*\n([\s\S]*?)(?=^## \[|(?![\s\S]))/m)
  let notes = m ? m[1].trim() : ''
  if (!notes) {
    notes = commits
      .map((c) => c.subject.replace(/^\w+(\(.+?\))?!?:\s*/, ''))
      .map((s) => `- ${s}`)
      .join('\n')
  }
  const section = `## [Unreleased]\n\n## [${next}] - ${date}\n\n${notes || '- Maintenance release'}\n\n`
  md = m ? md.replace(m[0], section) : md.replace(/^(# .*\n(?:[^#].*\n|\n)*)/, `$1${section}`)
  writeFileSync('CHANGELOG.md', md)
}

if (next !== current) {
  pkg.version = next
  writeFileSync('package.json', JSON.stringify(pkg, null, 2) + '\n')
  try {
    const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'))
    lock.version = next
    if (lock.packages?.['']) lock.packages[''].version = next
    writeFileSync('package-lock.json', JSON.stringify(lock, null, 2) + '\n')
  } catch {
    /* no lockfile */
  }
}

console.log(`Release v${next} (previous v${current}${tagExists ? '' : ', untagged'})`)
out(next, true)

function out(version, release) {
  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(process.env.GITHUB_OUTPUT, `version=${version}\nrelease=${release}\n`)
  }
}
