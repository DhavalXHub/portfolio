import { Link } from 'react-router-dom';
import { siteConfig } from '../config/site';
import { NameLight } from '../hero/NameLight';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { Contact } from '../site/Contact';
import { Stretch } from '../site/Stretch';
import { WorldLink } from '../site/Travel';
import { WorkList } from '../site/WorkList';
import { FILMS, ME, STORIES, worldById } from '../site/work';

const personData = [
  {
    id: 'person',
    data: {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: ME.name,
      description: siteConfig.defaultDescription,
      affiliation: { '@type': 'CollegeOrUniversity', name: 'Adani University' },
      sameAs: [ME.github, ME.linkedin],
    },
  },
];

export default function HomePage() {
  useDocumentMeta({ canonicalPath: '/', structuredData: personData });
  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <NameLight />
        <p className="hero-line">I’m a computer science student learning AI by building with it.</p>
      </section>

      <section id="about" className="me" aria-labelledby="about-title">
        <div className="wrap me-grid">
          <img
            src="/me/dhaval.webp"
            srcSet="/me/dhaval-660.webp 660w, /me/dhaval.webp 1320w"
            sizes="(max-width: 60rem) 100vw, 44rem"
            width={1320}
            height={1390}
            loading="lazy"
            alt="Dhaval smiling with arms crossed, in a black shirt on a sports ground at night"
          />
          <div className="me-text">
            <Stretch as="h2" id="about-title" text={'Hi, I’m\nDhaval.'} />
            <p className="lead">I study computer science with AI and machine learning at Adani University, and I graduate in 2027.</p>
            <p>AI is the field I want to grow in. I learn it by making things people can use, then fixing what breaks. After college I want a job doing the same.</p>
            <p>
              Away from code, it’s 8 ball pool and movies. The light on the front page borrows from film titles, and the movies turn up again in{' '}
              <WorldLink to="movie">Hit or Flop</WorldLink>, a model that guesses which films make money.
            </p>
            <div className="links">
              <Link className="button" to="/resume">Read my resume</Link>
              <a className="button" href={ME.resume} download>Download it</a>
            </div>
          </div>
        </div>
      </section>

      <section id="work" className="work" aria-labelledby="work-title">
        <div className="wrap">
          <Stretch as="h2" id="work-title" text="Things I’ve built" />
        </div>
        <WorkList />
      </section>

      <section className="wrap stories" aria-labelledby="stories-title">
        <Stretch as="h2" id="stories-title" text={'Things that\nwent wrong'} />
        <div className="broke">
          {STORIES.map(({ world, index }) => {
            const w = worldById(world);
            const story = w.broke![index];
            return (
              <div key={story.problem}>
                <p>{story.problem}</p>
                <p>
                  {story.fix} <WorldLink to={w.id}>See {w.name}</WorldLink>
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="credits" aria-labelledby="credits-title">
        <Stretch as="h2" id="credits-title" text="Films I like" />
        <ul>
          {FILMS.map((f) => (
            <li key={f.title}>
              <strong>{f.title}</strong>
              <span>{f.by}</span>
            </li>
          ))}
        </ul>
      </section>
      <Contact />
    </>
  );
}
