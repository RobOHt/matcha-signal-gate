import Chat from "./Chat";
import Compare from "./Compare";
import Feed from "./Feed";
import Remote from "./Remote";
import Scores from "./Scores";

const REPO = "https://github.com/RobOHt/matcha-signal-gate";

export default function App() {
  return (
    <div className="page">
      <header>
        <h1>Matcha Signal Gate</h1>
        <p className="lede">
          I used Matcha to look for remote work from Canada and ran into three things. Each one is below, with a small working
          fix you can try on your own text.
        </p>
        <p className="byline">
          Robin Zhong, December 2026 · <a href={REPO}>Code and tests</a> · <a href="https://matcha.fm">matcha.fm</a>
        </p>
        <nav aria-label="On this page">
          <a href="#copies">One job, five cards</a>
          <a href="#remote">Remote with office days</a>
          <a href="#chat">The chat asked twice</a>
          <a href="#scores">How often the rules are right</a>
        </nav>
      </header>

      <main>
        <Feed />
        <Compare />
        <Remote />
        <Chat />
        <Scores />

        <section id="small">
          <h2>Two small ones</h2>
          <ul>
            <li>
              On the <a href="https://matcha.fm/jobs/full-stack-engineer/ca">full stack jobs in Canada</a> page, the India chip
              goes to all jobs in India and loses the role. The other countries keep it.
            </li>
            <li>
              The same page said 54 jobs, showed 24 cards and then offered “+32 more”. It looks like the two blurred cards are
              not being counted, so the number runs 2 high.
            </li>
          </ul>
        </section>

        <section id="limits">
          <h2>What this leaves out</h2>
          <p>
            I have not seen Matcha’s code, so nothing here is a patch for it. These are plain rules that run before any model
            does, and they only cover the easy part. Finding the jobs in the first place and judging whether one really fits a
            person are the hard parts, and they are what I would like to work on.
          </p>
          <p>
            The first version of this page, from December 22, had mistakes that I have fixed. Its SQL counted a job again on
            every crawl, its chat fix was only tested on the messages it was written for, and it copied listings from Matcha
            that are now links.
          </p>
        </section>
      </main>

      <footer>
        <a href={REPO}>github.com/RobOHt/matcha-signal-gate</a>
        <span>
          Not affiliated with Matcha. Questions to <a href="https://github.com/RobOHt">Robin Zhong</a>.
        </span>
      </footer>
    </div>
  );
}
