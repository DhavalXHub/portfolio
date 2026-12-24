import { Link } from 'react-router-dom';
import { Stretch } from '../site/Stretch';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { WorldLink } from '../site/Travel';
import { ME, WORLDS } from '../site/work';

const BEST = [
  { id: 'academix', line: 'Live college system with three roles and real-time updates.' },
  { id: 'paventra', line: 'Computer vision, fuzzy logic and a full web app in one system. 49 automated tests.' },
  { id: 'rolevani', line: 'Live internship and job search for India, by voice or typing, on Next.js, FastAPI and Postgres.' },
] as const;

export default function RecruiterPage() {
  useDocumentMeta({
    title: 'For recruiters',
    description: 'Dhaval Thakor in 60 seconds: best projects, skills and contact details.',
    canonicalPath: '/recruiter',
  });
  return (
    <div className="wrap brief">
      <header>
        <Stretch as="h1" onLoad text={'Dhaval in\n60 seconds'} />
        <p className="lead">
          B.Tech Computer Science (AI and ML), Adani University, 2023 to 2027. Looking for an internship in AI, machine learning or
          full-stack development.
        </p>
        <div className="links">
          <Link className="button" to="/resume">Read my resume</Link>
          <a className="button" href={ME.resume} download>Download it</a>
          <a className="button" href={`mailto:${ME.email}`}>Email me</a>
          <a className="button" href={ME.github}>GitHub</a>
          <a className="button" href={ME.linkedin}>LinkedIn</a>
        </div>
      </header>
      <ul className="brief-work">
        {BEST.map((b) => {
          const w = WORLDS.find((x) => x.id === b.id)!;
          return (
            <li key={b.id}>
              <WorldLink to={w.id} className="brief-card world">
                <strong>{w.name}</strong>
                <span>{b.line}</span>
              </WorldLink>
            </li>
          );
        })}
      </ul>
      <dl className="brief-skills">
        <div>
          <dt>AI and data</dt>
          <dd>Python, PyTorch, scikit-learn, YOLOv8, LoRA fine-tuning, Pandas, PySpark</dd>
        </div>
        <div>
          <dt>Web</dt>
          <dd>TypeScript, React, Node.js, Express, FastAPI, Socket.IO, Tailwind CSS</dd>
        </div>
        <div>
          <dt>Data and tools</dt>
          <dd>MongoDB, SQL, Firebase, Docker, Git, Pytest</dd>
        </div>
      </dl>
    </div>
  );
}
