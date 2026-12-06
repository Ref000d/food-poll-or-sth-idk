import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

function About() {


  return (
    <main className="mx-auto w-full max-w-3xl p-6">
      <Card className="about-page-card-rule">
        <CardHeader>
          <CardTitle className="text-2xl">What is this?</CardTitle>
          <CardDescription>
            Good question.
          </CardDescription>
        </CardHeader>
        <CardContent>
          Hello world
          {/* <p className="text-sm text-muted-foreground">
            Browse the choices, cast your vote, and see which dish comes out on
            top.
          </p> */}
        </CardContent>
      </Card>
      <Card className="about-page-card-rule">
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
