import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

function About() {
  return (
    <main className="mx-auto w-full max-w-2xl p-6">
      <Card>
        <CardHeader>
          <CardTitle>About FoodPoll</CardTitle>
          <CardDescription>
            A simple way to decide what everyone should eat.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Browse the choices, cast your vote, and see which dish comes out on
            top.
          </p>
        </CardContent>
      </Card>
    </main>
  );
}

export default About;
