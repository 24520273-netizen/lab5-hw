let drafts = Object.freeze([])
let nextId = 0
const listeners = new Set()

function notifyListeners() {
  for (const listener of listeners) {
    listener()
  }
}

export function listStagedAppeals() {
  return drafts
}

export function subscribeStagedAppeals(listener) {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

export function stageAppealPayload({
  reelId,
  verifiedData,
  evidence,
}) {
  const draft = Object.freeze({
    id: `draft-${++nextId}`,
    reelId,
    summary: verifiedData.summary,
    sources: Object.freeze([...verifiedData.sources]),
    sourceType: evidence.sourceType,
    sourceVerified: evidence.source.verified,
    status: 'staged',
    createdAt: new Date().toISOString(),
    disclaimer: 'A staged draft is not verified proof of misconduct.',
  })

  drafts = Object.freeze([...drafts, draft])
  notifyListeners()

  return draft
}

export function resetStagedAppeals() {
  drafts = Object.freeze([])
  nextId = 0
  notifyListeners()
}
