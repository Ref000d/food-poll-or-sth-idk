import { useEffect, useState } from 'react';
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

function Leaderboard() {
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadLeaderboard() {
      try {
        const response = await fetch('http://localhost:3001/api/leaderboard', {
          signal: controller.signal,
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error ?? `Request failed: ${response.status}`);
        }
        if (!Array.isArray(data)) {
          throw new Error('The server returned an invalid leaderboard.');
        }

        setFoods(data);
      } catch (fetchError) {
        if (!controller.signal.aborted) {
          setError(fetchError instanceof Error ? fetchError.message : 'Could not load the leaderboard.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadLeaderboard();
    return () => controller.abort();
  }, []);

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <Card className="overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between gap-4 border-b">
          <div className="space-y-1.5">
            <CardTitle className="text-2xl font-extrabold normal-case tracking-normal">
              Leaderboard
            </CardTitle>
            <CardDescription>
              Foods ranked by rating, highest first.
            </CardDescription>
          </div>
          {!loading && !error && (
            <Badge
              variant="secondary"
              className="rounded-full bg-secondary px-3 py-1 normal-case tracking-normal"
            >
              {foods.length} {foods.length === 1 ? 'food' : 'foods'}
            </Badge>
          )}
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div role="status">
              <span className="sr-only">Loading leaderboard...</span>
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
          ) : foods.length === 0 ? (
            <p className="p-8 text-center text-sm text-muted-foreground">
              No foods to rank yet.
            </p>
          ) : (
            <Table aria-label="Food leaderboard">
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
                {foods.map((food, index) => (
                  <TableRow
                    key={food.food_id}
                    className={index === 0 ? 'bg-primary/[0.03]' : undefined}
                  >
                    <TableCell className="font-semibold tabular-nums text-muted-foreground">
                      {index === 0 ? (
                        <Badge className="rounded-full bg-primary/10 px-2.5 py-1 text-primary">
                          1
                        </Badge>
                      ) : (
                        index + 1
                      )}
                    </TableCell>
                    <TableCell>
                      <span className="font-semibold">{food.food_name}</span>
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
    </main>
  );
}

export default Leaderboard;
