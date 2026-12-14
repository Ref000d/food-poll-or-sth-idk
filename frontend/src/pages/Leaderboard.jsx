import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import SlowLoadingStatus from '@/components/SlowLoadingStatus';
import { Input } from '@/components/ui/input';
import FoodDetailsDialog from '@/components/FoodDetailsDialog';

function Leaderboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const [allFoods, setAllFoods] = useState([]);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [hasLoaded, setHasLoaded] = useState(false);
  const selectedFoodId = location.state?.foodDetailsModal;
  const selectedFood = allFoods.find((food) => food.food_id === selectedFoodId) ?? null;
  const selectedFoodRank = selectedFood
    ? allFoods.findIndex((food) => food.food_id === selectedFood.food_id) + 1
    : null;
  const loading = !hasLoaded;

  const normalizedQuery = query.trim().toLowerCase();
  const visibleFoods = allFoods
    .map((food, index) => ({ food, ranking: index + 1 }))
    .filter(({ food }) => food.food_name.toLowerCase().includes(normalizedQuery));
  const [totalVotes, setTotalVotes] = useState(-1);

  useEffect(() => {
    const controller = new AbortController();

    async function loadLeaderboard() {
      try {
        const response = await fetch('/api/leaderboard', {
          signal: controller.signal,
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error ?? `Request failed: ${response.status}`);
        }
        if (!Array.isArray(data.ranking)) {
          throw new Error('The server returned an invalid leaderboard.');
        }

        setError('');
        setAllFoods(data.ranking);
        setTotalVotes(data.totalVotes[0].count);
      } catch (fetchError) {
        if (!controller.signal.aborted) {
          setError(fetchError instanceof Error ? fetchError.message : 'Could not load the leaderboard.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setHasLoaded(true);
        }
      }
    }

    void loadLeaderboard();
    return () => controller.abort();
  }, []);

  const openFoodDetails = (food) => {
    const currentState =
      location.state && typeof location.state === 'object' && !Array.isArray(location.state)
        ? location.state
        : {};
    navigate(`${location.pathname}${location.search}${location.hash}`, {
      state: { ...currentState, foodDetailsModal: food.food_id },
    });
  };

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <Card className="overflow-hidden">
        <CardHeader className="flex flex-col gap-4 border-b sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1.5">
            <CardTitle className="text-2xl font-extrabold normal-case tracking-normal">
              Leaderboard
            </CardTitle>
            <CardDescription>
              {loading
                ? 'Loading leaderboard stats...'
                : `Amjonota has decided. A total of ${totalVotes} votes casted.`}
            </CardDescription>
          </div>
          <div className="flex w-full items-center gap-3 sm:w-auto">
            <Input
              type="search"
              aria-label="Search foods by name"
              placeholder="Search foods..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="sm:w-64"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div>
              <div className="px-4 py-3">
                <SlowLoadingStatus message="Loading leaderboard..." />
              </div>
              <Table aria-hidden="true">
                <TableHeader>
                  <TableRow className="bg-muted/30 hover:bg-muted/30">
                    <TableHead className="w-20">Ranking</TableHead>
                    <TableHead>Food</TableHead>
                    <TableHead className="text-right">Matchups</TableHead>
                    <TableHead className="text-right">Wins</TableHead>
                    <TableHead className="text-right">Losses</TableHead>
                    <TableHead className="text-right">Rating</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Array.from({ length: 6 }, (_, index) => (
                    <TableRow key={index} className="hover:bg-transparent">
                      <TableCell>
                        <Skeleton className="h-5 w-7" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-5 w-36" />
                      </TableCell>
                      {Array.from({ length: 4 }, (_, cellIndex) => (
                        <TableCell key={cellIndex} className="text-right">
                          <Skeleton className="ml-auto h-5 w-12" />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : error ? (
            <div role="alert" className="p-8 text-center">
              <p className="font-semibold text-destructive">Couldn’t load the leaderboard.</p>
              <p className="mt-2 text-sm text-muted-foreground">{error}</p>
            </div>
          ) : allFoods.length === 0 ? (
            <p className="p-8 text-center text-sm text-muted-foreground">
              No foods to rank yet.
            </p>
          ) : visibleFoods.length === 0 ? (
            <p className="p-8 text-center text-sm text-muted-foreground">
              No foods match “{query.trim()}”.
            </p>
          ) : (
            <Table aria-label="Food leaderboard">
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead className="w-20">Ranking</TableHead>
                  <TableHead>Food Item</TableHead>
                  <TableHead className="text-right">Matchups</TableHead>
                  <TableHead className="text-right">Wins</TableHead>
                  <TableHead className="text-right">Losses</TableHead>
                  <TableHead className="text-right">Rating</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleFoods.map(({ food, ranking }) => (
                  <TableRow
                    key={food.food_id}
                    onClick={() => openFoodDetails(food)}
                    className={`cursor-pointer focus-within:bg-muted/60 ${
                      ranking === 1 ? 'bg-primary/[0.1]' : ''
                    }`}
                  >
                    <TableCell className="font-semibold tabular-nums text-muted-foreground">
                      {ranking === 1 ? '👑 ' : ranking}
                    </TableCell>
                    <TableCell>
                      <button
                        type="button"
                        aria-haspopup="dialog"
                        onClick={(event) => {
                          event.stopPropagation();
                          openFoodDetails(food);
                        }}
                        className="rounded-sm text-left font-semibold hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        {food.food_name}
                      </button>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {food.matchups}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{food.wins}</TableCell>
                    <TableCell className="text-right tabular-nums">{food.losses}</TableCell>
                    <TableCell className="text-right">
                      <Badge
                        className={`rounded-full px-3 py-1 tabular-nums ${
                          food.rating > 0
                            ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                            : food.rating < 0
                              ? 'bg-red-500/10 text-red-700 dark:text-red-400'
                              : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {food.rating}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
      <FoodDetailsDialog
        food={selectedFood}
        rank={selectedFoodRank}
        onClose={() => navigate(-1)}
      />
    </main>
  );
}

export default Leaderboard;
