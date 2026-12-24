import { useState } from 'react';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { trackEvent } from '../services/analytics';
import resume from '../site/resume.json';
import { Stretch } from '../site/Stretch';
import { ME } from '../site/work';

/** Shows the resume as images, because many phones can't display a PDF inside a page. */
export default function ResumePage() {
  const [zoom, setZoom] = useState(false);
  useDocumentMeta({ title: 'Resume', description: 'Read or download Dhaval Thakor’s resume.', canonicalPath: '/resume' });
  return (
    <div className="wrap cv">
      <Stretch as="h1" onLoad text="Resume" />
      <div className="links">
        <a
          className="button"
          href={ME.resume}
          download
          onClick={() => trackEvent('resume_download', { fileName: 'Dhaval_Thakor_Resume.pdf' })}
        >
          Download PDF
        </a>
        <a className="button" href={ME.resume} target="_blank" rel="noopener">
          Open PDF in a new tab
        </a>
        <button type="button" className="button cv-zoom" aria-pressed={zoom} onClick={() => setZoom(!zoom)}>
          {zoom ? 'Fit to screen' : 'Zoom in'}
        </button>
      </div>
      <div className="cv-view" data-zoom={zoom} tabIndex={0} role="region" aria-label="Resume preview">
        {resume.pages.map((page, i) => (
          <div className="cv-page" key={i}>
            <img
              src={`/resume/page-${i + 1}-1800.webp`}
              srcSet={`/resume/page-${i + 1}-900.webp 900w, /resume/page-${i + 1}-1800.webp 1800w`}
              sizes={zoom ? '56rem' : '(max-width: 64rem) 92vw, 60rem'}
              width={page.width}
              height={page.height}
              alt={`Page ${i + 1} of my resume. The full text follows.`}
            />
            <p className="cv-text">{page.text}</p>
            {page.links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                aria-label={/^(live|code)$/i.test(l.text) ? `${l.text}: ${new URL(l.href).host}${new URL(l.href).pathname}` : l.text}
                style={{ left: `${l.box[0]}%`, top: `${l.box[1]}%`, width: `${l.box[2]}%`, height: `${l.box[3]}%` }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
