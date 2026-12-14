import { lazy, Suspense, useEffect, useState } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import SlowLoadingStatus from '@/components/SlowLoadingStatus';

const RatingHistoryChart = lazy(() => import('@/components/RatingHistoryChart'));

function FoodDetailsDialog({ food, rank = null, onClose }) {
  const [details, setDetails] = useState(null);
  const [error, setError] = useState('');
  const [completedFoodId, setCompletedFoodId] = useState(null);
  const foodId = food?.food_id;

  useEffect(() => {
    if (!foodId) return undefined;

    const controller = new AbortController();

    async function loadFoodDetails() {
      try {
        const response = await fetch(`/api/leaderboard/${foodId}`, {
          signal: controller.signal,
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error ?? `Request failed: ${response.status}`);
        }
        if (
          !data?.food ||
          !Array.isArray(data.history) ||
          !Object.hasOwn(data, 'archNemesis')
        ) {
          throw new Error('The server returned invalid food details.');
        }

        setError('');
        setDetails(data);
      } catch (fetchError) {
        if (!controller.signal.aborted) {
          setError(fetchError instanceof Error ? fetchError.message : 'Could not load food details.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setCompletedFoodId(foodId);
        }
      }
    }

    void loadFoodDetails();
    return () => controller.abort();
  }, [foodId]);

  const open = food !== null;
  const isLoading = open && completedFoodId !== food.food_id;
  const selectedDetails = details?.food.food_id === food?.food_id ? details : null;
  const winPercentage = selectedDetails?.food.matchups
    ? ((Number(selectedDetails.food.wins) / Number(selectedDetails.food.matchups)) * 100).toFixed(1)
    : '0.0';
  const lossPercentage = selectedDetails?.food.matchups
    ? ((Number(selectedDetails.food.losses) / Number(selectedDetails.food.matchups)) * 100).toFixed(1)
    : '0.0';
  const closeDialog = () => {
    setCompletedFoodId(null);
    onClose();
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          closeDialog();
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity data-[starting-style]:opacity-0 data-[ending-style]:opacity-0" />
        <Dialog.Viewport className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <Dialog.Popup className="max-h-[90dvh] w-full max-w-3xl overflow-y-auto border border-border bg-background text-foreground shadow-2xl outline-none">
            <div className="flex items-start justify-between gap-4 border-b p-6">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Dialog.Title className="text-2xl font-bold">
                    {food?.food_name ?? 'Food details'}
                  </Dialog.Title>
                  {rank !== null ? (
                    <Badge
                      className="shrink-0 rounded-full bg-emerald-500/10 px-3 py-1 tabular-nums text-emerald-700 dark:text-emerald-400"
                    >
                      #{rank}
                    </Badge>
                  ) : null}
                </div>
                <Dialog.Description className="text-sm text-muted-foreground">
                  Details and rating history from recorded matchups.
                </Dialog.Description>
              </div>
              <Dialog.Close
                aria-label="Close food details"
                className="flex size-9 shrink-0 items-center justify-center rounded-none border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className="size-4"
                >
                  <path d="m18 6-12 12M6 6l12 12" />
                </svg>
              </Dialog.Close>
            </div>

            <div className="space-y-6 p-6">
              {isLoading ? (
                <div className="space-y-4">
                  <SlowLoadingStatus message="Loading food details..." />
                  <Skeleton className="h-48 w-full" />
                  <Skeleton className="h-7 w-1/2" />
                  <Skeleton className="h-64 w-full" />
                </div>
              ) : error ? (
                <div role="alert" className="rounded-md border border-destructive/30 bg-destructive/10 p-5">
                  <p className="font-semibold text-destructive">Couldn’t load food details.</p>
                  <p className="mt-2 text-sm text-muted-foreground">{error}</p>
                </div>
              ) : selectedDetails ? (
                <>
                  <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(14rem,0.8fr)]">
                    <Card className="gap-0">
                      <CardHeader>
                        <CardTitle className="text-lg">{selectedDetails.food.food_name}</CardTitle>
                        <CardDescription>
                          {selectedDetails.food.food_desc || 'No description available.'}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="grid grid-cols-2 gap-3 pt-4">
                        <div>
                          <p className="text-xs uppercase tracking-wide text-muted-foreground">Rating</p>
                          <p
                            className={`mt-1 text-2xl font-bold tabular-nums ${
                              selectedDetails.food.rating > 0
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : selectedDetails.food.rating < 0
                                  ? 'text-red-600 dark:text-red-400'
                                  : 'text-muted-foreground'
                            }`}
                          >
                            {selectedDetails.food.rating}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs uppercase tracking-wide text-muted-foreground">Matchups</p>
                          <p className="mt-1 text-2xl font-bold tabular-nums">
                            {selectedDetails.food.matchups}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs uppercase tracking-wide text-muted-foreground">Wins</p>
                          <p className="mt-1 font-semibold tabular-nums">{selectedDetails.food.wins}</p>
                        </div>
                        <div>
                          <p className="text-xs uppercase tracking-wide text-muted-foreground">Losses</p>
                          <p className="mt-1 font-semibold tabular-nums">{selectedDetails.food.losses}</p>
                        </div>
                        <div className="col-span-2">
                          <p className="text-xs uppercase tracking-wide text-muted-foreground">Win / Loss</p>
                          <div className="mt-2 flex items-center gap-3">
                            <p className="shrink-0 font-semibold tabular-nums">
                              <span className="text-emerald-600 dark:text-emerald-400">{winPercentage}%</span>
                              <span className="mx-1 text-muted-foreground">/</span>
                              <span className="text-red-600 dark:text-red-400">{lossPercentage}%</span>
                            </p>
                            <div
                              role="img"
                              aria-label={`${winPercentage}% wins and ${lossPercentage}% losses`}
                              title={`${winPercentage}% wins · ${lossPercentage}% losses`}
                              className="flex h-3 min-w-24 flex-1 overflow-hidden rounded-full bg-muted"
                            >
                              <div
                                className="h-full bg-emerald-500"
                                style={{ width: `${winPercentage}%` }}
                              />
                              <div
                                className="h-full bg-red-400"
                                style={{ width: `${lossPercentage}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {selectedDetails.food.img_url ? (
                      <img
                        src={selectedDetails.food.img_url}
                        alt={selectedDetails.food.food_name}
                        className="h-48 w-full rounded-md border object-cover"
                      />
                    ) : (
                      <div className="flex h-48 items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground">
                        No food image available.
                      </div>
                    )}
                  </div>

                  <section aria-labelledby="rating-history-title" className="space-y-3">
                    <div className="flex flex-wrap items-end justify-between gap-2">
                      <div>
                        <h3 id="rating-history-title" className="text-lg font-semibold">Rating history</h3>
                        <p className="text-sm text-muted-foreground">
                          Rating after each matchup, in chronological order.
                        </p>
                      </div>
                      <Badge variant="secondary">
                        {selectedDetails.history.length}{' '}
                        {selectedDetails.history.length === 1 ? 'matchup' : 'matchups'}
                      </Badge>
                    </div>
                    <Suspense fallback={<Skeleton className="h-60 w-full" />}>
                      <RatingHistoryChart
                        history={selectedDetails.history}
                        foodName={selectedDetails.food.food_name}
                      />
                    </Suspense>
                  </section>

                  <section aria-labelledby="arch-nemesis-title" className="space-y-3">
                    <div>
                      <h3 id="arch-nemesis-title" className="text-lg font-semibold">Arch nemesis</h3>
                      <p className="text-sm text-muted-foreground">
                        Most frequent opponent.
                      </p>
                    </div>
                    {selectedDetails.archNemesis ? (
                      <Card className="gap-0">
                        <CardContent className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex min-w-0 items-center gap-4">
                            {selectedDetails.archNemesis.img_url ? (
                              <img
                                src={selectedDetails.archNemesis.img_url}
                                alt=""
                                className="size-14 shrink-0 rounded-sm border object-cover"
                              />
                            ) : null}
                            <div className="min-w-0 flex-1">
                              <p className="break-words font-semibold">
                                {selectedDetails.archNemesis.food_name}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {selectedDetails.archNemesis.matchups}{' '}
                                {Number(selectedDetails.archNemesis.matchups) === 1 ? 'matchup' : 'matchups'}
                                {' · '}
                                {selectedDetails.archNemesis.wins}{' '}
                                {Number(selectedDetails.archNemesis.wins) === 1 ? 'win' : 'wins'}
                                {' · '}
                                {selectedDetails.archNemesis.losses}{' '}
                                {Number(selectedDetails.archNemesis.losses) === 1 ? 'loss' : 'losses'}
                              </p>
                            </div>
                          </div>
                          <div className="w-full border-t pt-3 sm:w-auto sm:shrink-0 sm:border-t-0 sm:pt-0 sm:text-right">
                            <p className="font-semibold tabular-nums">
                              Rating {selectedDetails.archNemesis.rating}
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    ) : (
                      <p className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
                        No head-to-head matchups have been recorded yet.
                      </p>
                    )}
                  </section>
                </>
              ) : null}
            </div>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default FoodDetailsDialog;
