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
          <CardTitle className="text-2xl">What to do?</CardTitle>
          <CardDescription>
            Good question.
          </CardDescription>
        </CardHeader>
        <CardContent>
          If everything works as intended, in the voting page, you will be given two random food items to choose from.
          <br />
          Your task is to select the one you think you like more over the other, then submit and reload.
          <br />
          Simply - 
          <br />
          <ul className="list-disc pl-6">
            <li>🐵👀 Monkey see </li> 
            <li>🐵👉 Monkey pick </li> 
            <li>🐒🔄 Monkey repeat. 100 times. Not kidding. </li> 
          </ul>
          <br />
          You can go the the ranking page afterwards to see a global leaderboard of all foods, voted for and against by others.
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
