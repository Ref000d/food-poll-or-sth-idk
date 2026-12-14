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
            <li>🐒🔄 Monkey repeat</li> 
          </ul>
          Great job! Now do it 99 more times :)
          <br />
          <br />
          You can go the the ranking page afterwards to see a global leaderboard of all foods, voted by others.
          {/* <p className="text-sm text-muted-foreground">
            Browse the choices, cast your vote, and see which dish comes out on
            top.
          </p> */}
        </CardContent>
      </Card>
      <Card className="about-page-card-rule">
        <CardHeader>
          <CardTitle className="text-2xl">What is this?</CardTitle>
        </CardHeader>
        <CardContent>
            The idea behind this project is heavily inspired (more like, copied) from a 2020 <a className="text-green-600" target="_blank" href="https://www.youtube.com/watch?v=ALy6e7GbDRQ">YouTube video</a> by Tom Scott.
            <br />
            The question is simple: "What is the best food item according to the general public?"
            <br />
            <br />
            On every reload, the website matches up two random food items from a "carefully curated" <i>(*coughing sound)</i> list, from which user picks one as the matchup winner.
            After each matchup, the winner's rating goes up, loser's rating goes down. And we hope that after enough head to head comparisons, we get a somewhat accurate ranking of the favorite items of everyone.
        </CardContent>
      </Card>
      <Card className="about-page-card-rule">
        <CardHeader>
          <CardTitle className="text-2xl">Technical details</CardTitle>
        </CardHeader>
        <CardContent>
            For the rating we are using the Elo model, widely used in chess and football to determine rankings. 
            Each food item starts at an initial elo of 800, except "ফলের রাজা বাঙ্গি", which starts at 900 (being ফলের রাজা has its own privileges).
            <br />
            Here, we are using a standard scale factor of 400, logistic base of 10 (also standard). The K-factor is set to 128, which is a bit high, but it helps maximise chaos 🗿.
            <br /><br />
            If you have no idea what any of this means, congratulations! You are still a sane person. And that's also why I placed this at the very bottom so nobody would read it.
            <br /><br /> {/* reminds me of brbr deng ngl */}
            Here is a <a className="text-green-600" target="_blank" href="https://github.com/Ref000d/food-poll-or-sth-idk">guthib</a> link if you want to poke around.
            <br />
            Almost all the images you see are yoinked from <a className="text-green-600" target="_blank" href="https://www.wikipedia.org/">Wikipedia</a>.
        </CardContent>
      </Card>
    </main>
  );
}

export default About;
