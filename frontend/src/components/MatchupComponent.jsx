import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import './matchup-component.css';

function MatchupComponent() {
  const [selectedId, setSelectedId] = useState(null);

  const matchups = [
    { id: 1, name: 'Bangi', desc: '"ফলের রাজা বাঙ্গি"', imgurl: 'https://upload.wikimedia.org/wikipedia/commons/0/0c/Korean_melon-Chamoe-01.jpg?utm_source=bn.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled' },
    { id: 2, name: 'Pizza', desc: 'Just a normal pizza. (Without pineapples tho).', imgurl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/Pizza-3007395.jpg/1920px-Pizza-3007395.jpg?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail'}
  ];

  return (
    <>
      <h1 className="h1-title text-center text-3xl font-extrabold">
        Would you rather have...
      </h1>
      <div className="matchup-grid">
        {matchups.map((item) => {
          const isSelected = selectedId === item.id;

          return (
              <Card
                key={item.id}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                onClick={() => setSelectedId(item.id)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    setSelectedId(item.id);
                  }
                }}
                className={`max-w-sm cursor-pointer border-2 transition-all duration-200 ease-out hover:scale-[1.02] hover:bg-accent/30 hover:shadow-md focus-visible:outline-2 focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/30 motion-reduce:transition-none motion-reduce:hover:scale-100 ${
                  isSelected ? 'border-primary' : 'border-transparent'
                }`}
              >
                <CardHeader>
                  <CardTitle className="text-3xl font-extrabold">
                    {item.name}
                  </CardTitle>
                  <CardDescription>{item.desc}</CardDescription>
                </CardHeader>
                <CardContent>
                  <img src={item.imgurl} />
                </CardContent>
                <span
                  aria-hidden="true"
                  className={cn(
                    buttonVariants({
                      variant: isSelected ? 'default' : 'secondary',
                    }),
                    'button mt-auto',
                  )}
                >
                  {isSelected ? 'Selected' : 'Select'}
                </span>
              </Card>
          );
        })}
      </div>
      <div className="vote-submit">
        <Button
          size="lg"
          className="w-48 text-base font-bold normal-case tracking-normal disabled:opacity-100"
          type="button"
          disabled={selectedId === null}
          variant={selectedId === null ? 'secondary' : 'default'}
        >
          Submit Vote
        </Button>
      </div>
    </>
  )
}

export default MatchupComponent;

