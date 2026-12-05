function RatingCalc({ winnerRating, loserRating }) {
  const K = 50;

  // Expected probability of outcome
  const expScore = 1 / (1 + Math.pow(10, (loserRating - winnerRating) / 400));

  const newWinnerRating = Math.round(winnerRating + K * (1 - expScore));
  const newLoserRating = Math.round(loserRating - K * (1 - expScore));

  return {
    newWinnerRating,
    newLoserRating,
  };
}

export default RatingCalc;
