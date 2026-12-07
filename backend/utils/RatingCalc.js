function RatingCalc({ winnerRating, loserRating }) {
  // K-Factor
  const K = 128;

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
