import { useParams } from 'react-router-dom';
import { Stretch } from '../site/Stretch';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { hasPlay, Play } from '../site/Plays';
import { WorldLink } from '../site/Travel';
import { WORLDS, worldPath, worldStyle, type World } from '../site/work';
import NotFoundPage from './NotFoundPage';

function Pipeline({ world }: { world: World }) {
  return (
    <figure className="pipe" data-built="Semantic HTML diagram, no image">
      <ol>
        {world.steps!.map((s) => (
          <li key={s.name} data-key={s.key}>
            <strong>{s.name}</strong>
            <span>{s.detail}</span>
          </li>
        ))}
      </ol>
      {world.loop ? <figcaption>{world.loop}</figcaption> : null}
    </figure>
  );
}

function Project({ world }: { world: World }) {
  const next = WORLDS[(WORLDS.indexOf(world) + 1) % WORLDS.length];
  useDocumentMeta({
    title: world.name,
    description: world.intro,
    canonicalPath: worldPath(world),
    ogType: 'article',
    ogImage: `/og/${world.id}.png`,
    ogImageAlt: `${world.name}: ${(world.headline ?? world.verb).replace('\n', ' ')}`,
  });
  return (
    <article>
      <div className="band project-top world" data-world={world.id} style={worldStyle(world)}>
        <div className="wrap">
          <Stretch as="h1" onLoad text={world.name} />
          <div className="project-intro">
            <p className="lead">{world.intro}</p>
            <div className="links">
              {world.live ? <a className="button" href={world.live}>{world.liveLabel ?? 'Open the live app'}</a> : null}
              {world.video ? <a className="button" href={world.video}>Watch the walkthrough</a> : null}
              <a className="button" href={world.code}>Read the code</a>
            </div>
            {world.id === 'academix' ? (
              <p className="note">The live app sleeps when nobody is using it. Give it 20 to 30 seconds, or watch the walkthrough while it wakes.</p>
            ) : null}
          </div>
          {hasPlay(world.id) ? <h2 className="sr">Try it</h2> : null}
          <Play id={world.id} />
        </div>
      </div>
      <div className="wrap project-body">
        {world.steps ? (
          <section>
            <h2>How it works</h2>
            <Pipeline world={world} />
          </section>
        ) : null}
        {world.broke ? <section>
          <h2>What broke, and what I did</h2>
          <div className="broke">
            {world.broke.map((b) => (
              <div key={b.problem}>
                <p>{b.problem}</p>
                <p>{b.fix}</p>
              </div>
            ))}
          </div>
        </section> : null}
        <section className="project-facts">
          {world.limits ? (
            <div>
              <h2>What it can’t do</h2>
              <p>{world.limits}</p>
            </div>
          ) : null}
          <div>
            <h2>Built with</h2>
            <p>{world.stack.join(', ')}</p>
          </div>
        </section>
      </div>
      <WorldLink to={next.id} className="next world">
        <span>Next project</span>
        <strong>{next.name}</strong>
      </WorldLink>
    </article>
  );
}

export default function ProjectPage() {
  const { slug } = useParams();
  const world = WORLDS.find((w) => w.slug === slug);
  return world ? <Project key={world.id} world={world} /> : <NotFoundPage />;
}

