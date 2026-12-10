import { executeTelemetryQuery } from './telemetryTool.js'
import { executeTimelineComparison } from './timelineTool.js'

const reelIdPattern = /\b[a-fA-F0-9]{24}\b/

function describeFailure(result) {
  if (result.status === 'rate_limited') {
    return 'Rate limit reached. Please retry later.'
  }

  if (result.status === 'canceled') {
    return 'The query was canceled.'
  }

  return `Query failed: ${result.status || 'unknown_error'}.`
}

export async function getReadOnlyCopilotReply(message, { signal } = {}) {
  const text = typeof message === 'string' ? message.trim() : ''

  if (!text) {
    return 'Please enter a question.'
  }

  if (text.length > 1000) {
    return 'The question is too long. Maximum length: 1000 characters.'
  }

  if (/^(help|commands|\?)$/i.test(text)) {
    return [
      'Supported read-only commands:',
      'telemetry <24-character reel ID>',
      'timeline <24-character reel ID>',
      'This local helper does not use an LLM.',
    ].join('\n')
  }

  if (/\b(appeal|draft|approve|approval|publish|submit|post)\b/i.test(text)) {
    return [
      'Read-only mode: I cannot create or approve an appeal.',
      'The draftCommunityAppeal WebMCP tool has a separate consent boundary.',
      'No mutation was performed.',
    ].join(' ')
  }

  const reelId = text.match(reelIdPattern)?.[0]

  if (/\b(telemetry|fps|recoil|sync|desync)\b/i.test(text)) {
    if (!reelId) {
      return 'Telemetry needs a valid 24-character hexadecimal reel ID.'
    }

    const result = JSON.parse(
      await executeTelemetryQuery({ reelId }, { signal })
    )

    if (!result.ok) return describeFailure(result)

    const data = result.telemetry

    return [
      `Reel: ${data.reelId}`,
      `FPS: ${data.fps} FPS (${data.fpsStability})`,
      `Vertical recoil: ${data.verticalRecoilDeg} degrees`,
      `Sync offset: ${data.syncOffsetMs} ms`,
      `Frame delta: ${data.frameDeltaMs ?? 'unknown'} ms`,
      `Source: ${data.sourceType}; verified: ${data.source.verified}`,
      'Telemetry is descriptive, not proof of misconduct.',
    ].join('\n')
  }

  if (/\b(timeline|ban|timestamp|handcam)\b/i.test(text)) {
    if (!reelId) {
      return 'Timeline needs a valid 24-character hexadecimal reel ID.'
    }

    const result = JSON.parse(
      await executeTimelineComparison({ reelId }, { signal })
    )

    if (!result.ok) return describeFailure(result)

    const data = result.timeline

    return [
      `Reel: ${data.reelId}`,
      `Timestamp difference: ${data.timeDifferenceMs} ms`,
      `Ban events: ${data.banEvents.length}`,
      `Handcam events: ${data.handcamEvents.length}`,
      `Source: ${data.sourceType}; verified: ${data.source.verified}`,
      'A timestamp difference alone does not establish wrongdoing.',
    ].join('\n')
  }

  return [
    'This is a local read-only evidence helper, not a generative AI model.',
    'Type help to see supported telemetry and timeline commands.',
    'No tools were executed.',
  ].join(' ')
}
