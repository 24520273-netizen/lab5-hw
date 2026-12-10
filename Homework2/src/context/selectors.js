export function selectEvidenceView(state) {
  const {
    reels,
    playerFilter,
    stageFilter,
    page,
    pageSize,
  } = state

  const filtered = reels.filter(reel => {
    const matchesPlayer =
      playerFilter === 'all' || reel.player === playerFilter

    const matchesStage =
      stageFilter === 'all' || reel.tournamentStage === stageFilter

    return matchesPlayer && matchesStage
  })

  const total = filtered.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const currentPage = Math.max(1, Math.min(page, totalPages))
  const start = (currentPage - 1) * pageSize

  return {
    items: filtered.slice(start, start + pageSize),
    total,
    page: currentPage,
    totalPages,
  }
}
