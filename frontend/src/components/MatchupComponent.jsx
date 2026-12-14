import { useState, useEffect, useRef } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button, buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import SlowLoadingStatus from '@/components/SlowLoadingStatus';
import { cn } from '@/lib/utils';
import { useLocation } from 'react-router-dom';

const notFoundImages = [
  '/not_found_1.jpg',
  '/not_found_2.jpg',
  '/not_found_3.jpg',
  '/not_found_4.jpg',
];

function MatchupComponent() {
  const location = useLocation();
  const [selectedId, setSelectedId] = useState(null);
  const [matchups, setMatchups] = useState([]);
  const [pairToken, setPairToken] = useState(null);
  const [error, setError] = useState('');
  const [voteError, setVoteError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [completedRequestKey, setCompletedRequestKey] = useState(null);
  const requestControllerRef = useRef(null);
  const requestKey = `${location.key}:${refreshVersion}`;
  const latestRequestKeyRef = useRef(requestKey);
  const isLoading = completedRequestKey !== requestKey;

  // Randomized Strings
  const [headingText, setHeadingText] = useState('');
  const [submitButtonText, setSubmitButtonText] = useState('');

  function randomize_texts() {
    const headingTexts = [
      'Would you rather have...',
      'Have one',
      'Choose your champion',
      'Make your tastebuds proud',
      'Hungry? Not my concern tho',
      'Crave one of these?',
      'Want one?',
      'Pick your favorite',
      'You are free to Eat'
    ];
    const submitButtonTexts = [
      'Submit vote',
      'Abar jigay',
      'Yes, 100%',
      'Confirm choice',
      'Lock it in',
      'Let it cook',
      'Smash it',
      'Rooting for it'
    ];

    setHeadingText(headingTexts[Math.floor(Math.random() * headingTexts.length)]);
    setSubmitButtonText(submitButtonTexts[Math.floor(Math.random() * submitButtonTexts.length)]);
  }
  

  useEffect(() => {
    latestRequestKeyRef.current = requestKey;
    if (requestControllerRef.current) return undefined;

    const controller = new AbortController();
    requestControllerRef.current = controller;
    const requestStartedAt = performance.now();

    fetch('/api/matchup/next', {
      signal: controller.signal,
    })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? `Request failed: ${response.status}`);
        if (
          !Array.isArray(data?.foods) ||
          data.foods.length !== 2 ||
          typeof data.token !== 'string'
        ) {
          throw new Error('Expected two foods and a pair token.');
        }
        return data;
      })
      .then(async (data) => {
        const remainingLoadingTime = 500 - (performance.now() - requestStartedAt);
        if (remainingLoadingTime > 0) {
          await new Promise((resolve) => setTimeout(resolve, remainingLoadingTime));
        }
        if (controller.signal.aborted) return;

        setError('');
        setVoteError('');
        randomize_texts();
        setMatchups(
          data.foods.map((food) => {
            if (typeof food.img_url === 'string' && food.img_url.trim()) return food;

            const randomImage = notFoundImages[Math.floor(Math.random() * notFoundImages.length)];
            return { ...food, img_url: randomImage };
          }),
        );
        setPairToken(data.token);
        setSelectedId(null);
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : 'Could not load a matchup.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted && requestControllerRef.current === controller) {
          requestControllerRef.current = null;
          setCompletedRequestKey(latestRequestKeyRef.current);
        }
      });
  }, [requestKey]);

  useEffect(
    () => () => {
      requestControllerRef.current?.abort();
      requestControllerRef.current = null;
    },
    [],
  );

  async function submitVote() {
    if (!selectedId || !pairToken || isSubmitting) return;

    setIsSubmitting(true);
    setVoteError('');
    try {
      const response = await fetch('/api/submitvote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json'},
        body: JSON.stringify({
          token: pairToken,
          winnerId: selectedId,
        })
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error ?? result.message ?? `Request failed: ${response.status}`);
      }

      setPairToken(null);
      setRefreshVersion((version) => version + 1);
    } catch(err) {
      setVoteError(err instanceof Error ? err.message : 'Could not submit your vote.');
    } finally {
      setIsSubmitting(false);
    }
  }


  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
      <h1 className="mb-3 text-center text-2xl font-extrabold sm:mb-4 sm:text-3xl">
        {headingText || 'Getting your matchup ready...'}
      </h1>
      <p className="mb-6 text-center text-sm text-muted-foreground">
        {isLoading ? 'We’re finding two items for you to compare.' : 'Tap an item to choose it, then submit your pick.'}
      </p>
      {isLoading ? (
        <div className="grid grid-cols-1 justify-items-center gap-4 sm:grid-cols-2 sm:gap-6">
          <div className="col-span-full">
            <SlowLoadingStatus message="Loading matchups..." />
          </div>
          {Array.from({ length: 2 }, (_, index) => (
            <Card key={index} aria-hidden="true" className="w-full max-w-sm">
              <CardHeader>
                <Skeleton className="h-9 w-3/4" />
                <Skeleton className="mt-2 h-4 w-full" />
                <Skeleton className="mt-2 h-4 w-2/3" />
              </CardHeader>
              <CardContent>
                <Skeleton className="aspect-[4/3] w-full" />
              </CardContent>
              <Skeleton className="mx-6 mb-6 h-10" />
            </Card>
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="mx-auto my-8 max-w-xl border border-destructive/30 bg-destructive/10 px-4 py-5 text-center sm:px-6"
        >
          <p className="font-semibold text-destructive">Couldn’t show data from server.</p>
          <p className="mt-2 text-sm text-muted-foreground">{error}</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 justify-items-center gap-4 sm:grid-cols-2 sm:gap-6">
            {matchups.map((item) => {
              const isSelected = selectedId === item.food_id;

              return (
                <Card
                  key={item.food_id}
                  role="button"
                  tabIndex={0}
                  aria-label={`${item.food_name}${isSelected ? ', selected' : ''}`}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedId(item.food_id)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      setSelectedId(item.food_id);
                    }
                  }}
                  className={`w-full max-w-sm cursor-pointer border-2 transition-all duration-200 ease-out sm:hover:scale-[1.02] hover:bg-accent/30 hover:shadow-md focus-visible:outline-2 focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/30 motion-reduce:transition-none motion-reduce:hover:scale-100 ${
                    isSelected ? 'border-primary' : 'border-transparent'
                  }`}
                >
                  <CardHeader>
                    <CardTitle className="break-words text-2xl font-extrabold leading-tight sm:text-3xl">
                      {item.food_name}
                    </CardTitle>
                    <CardDescription>{item.food_desc}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-1 flex-col justify-end">
                    <img
                      src={item.img_url}
                      alt={item.food_name}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[4/3] w-full object-cover"
                    />
                  </CardContent>
                  <span
                    aria-hidden="true"
                    className={cn(
                      buttonVariants({
                        variant: isSelected ? 'default' : 'secondary',
                      }),
                      'mx-6 mb-2 mt-auto w-[calc(100%-3rem)] justify-center',
                    )}
                  >
                    {isSelected ? 'Selected' : 'Select'}
                  </span>
                </Card>
              );
            })}
          </div>
          <div className="mt-4 mb-6 flex justify-center px-0 sm:mt-6">
            {voteError ? (
              <div
                role="alert"
                className="flex w-full max-w-sm flex-col items-center gap-3 border border-destructive/30 bg-destructive/10 p-4 text-center text-sm text-destructive"
              >
                <p>{voteError}</p>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setVoteError('');
                    setPairToken(null);
                    setRefreshVersion((version) => version + 1);
                  }}
                >
                  Get a new matchup
                </Button>
              </div>
            ) : (
              <div className="flex w-full flex-col items-center gap-3">
                {isSubmitting ? (
                  <SlowLoadingStatus message="Submitting your vote..." />
                ) : null}
                <Button
                  onClick={submitVote}
                  size="lg"
                  className="w-full max-w-sm text-base font-bold normal-case tracking-normal transition-transform enabled:hover:scale-[1.05] disabled:opacity-100 motion-reduce:transition-none sm:w-48"
                  type="button"
                  disabled={selectedId === null || !pairToken || isSubmitting}
                  variant={selectedId === null || isSubmitting ? 'secondary' : 'default'}
                >
                  {isSubmitting ? 'Submitting…' : submitButtonText}
                </Button>
              </div>
            )}
          </div>
        </>
      )}
    </main>
  )
}

export default MatchupComponent;

