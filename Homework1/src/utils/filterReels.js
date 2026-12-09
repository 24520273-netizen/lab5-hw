export function filterReels(reels, playerFilter, stageFilter) {
  return reels.filter((reel) => {
    const matchesPlayer =
      playerFilter === 'all' || reel.player === playerFilter

    const matchesStage =
      stageFilter === 'all' || reel.tournamentStage === stageFilter

    return matchesPlayer && matchesStage
  })
}
