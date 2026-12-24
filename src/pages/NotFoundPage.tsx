import { Link } from 'react-router-dom';
import { Stretch } from '../site/Stretch';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export default function NotFoundPage() {
  useDocumentMeta({ title: 'Page not found', noIndex: true });
  return (
    <div className="wrap lost">
      <Stretch as="h1" onLoad text="Nothing here." />
      <p className="lead">This page moved or never existed. The projects are all on the front page.</p>
      <Link className="button" to="/">
        Go to the front page
      </Link>
    </div>
  );
}
