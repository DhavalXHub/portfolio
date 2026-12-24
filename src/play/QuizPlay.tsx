import { useRef, useState } from 'react';
import { tick } from '../site/sound';

// Four records copied from GenQuiz's own dataset (data/train_sft.jsonl).
const PASSAGES = [
  {
    topic: 'Tokens',
    text: ['Language models do not read raw characters or whole sentences directly. ', 'Text is first split into units from a fixed vocabulary, and each unit is mapped to an integer ID.', ''],
    question: 'In the context of text processing by an LLM, what is a token?',
    options: [
      'A unit of text, such as a word, subword or symbol, that the model processes',
      'A secret password used to authenticate with a server',
      'A single neuron in the output layer',
      'A complete paragraph of exactly 512 words',
    ],
    answer: 0,
    why: 'Tokens are the basic units, often subwords, into which tokenizers split text before it enters the model.',
  },
  {
    topic: 'Temperature',
    text: ['Temperature rescales the model’s output probabilities before sampling. ', 'Lower values make the distribution sharper', ' and higher values make it flatter.'],
    question: 'An app extracts invoice numbers from text and must return consistent results across runs. Which sampling setting is most suitable?',
    options: ['Temperature of 2', 'Temperature of 1.8 with a very large top-k', 'Temperature close to 0', 'Temperature of 1.5 with a different random seed per request'],
    answer: 2,
    why: 'Near-zero temperature makes output nearly deterministic, which suits extraction tasks that need consistency.',
  },
  {
    topic: 'RAG',
    text: ['Fine-tuning changes model weights and suits adjusting style, format or specialized behavior. ', 'RAG retrieves current documents at query time', ' without retraining.'],
    question: 'A company wants an assistant that answers questions about HR policies that change every month and must show which policy document supports each answer. Which approach is best justified?',
    options: [
      'Fine-tune the model on the policies each month and show no sources',
      'Use RAG over the current policy documents and return the retrieved passages as citations',
      'Rely on the base model’s existing knowledge of HR policies',
      'Train a new LLM from scratch every month',
    ],
    answer: 1,
    why: 'RAG handles frequently changing content and provides traceable sources, while fine-tuning is slower to update and does not naturally cite documents.',
  },
  {
    topic: 'LoRA',
    text: ['LoRA approximates the update to a d x d weight matrix by ', 'the product of a d x r matrix and an r x d matrix', ', where r is much smaller than d.'],
    question: 'For a 4096 x 4096 weight matrix with LoRA rank r = 8, approximately what fraction of the original matrix’s parameters is trained?',
    options: ['About 0.039%', 'About 0.39%', 'About 3.9%', 'About 39%'],
    answer: 1,
    why: 'LoRA trains 2 x 4096 x 8 = 65,536 parameters versus 4096 x 4096 = 16,777,216 in the full matrix, which is about 0.39%.',
  },
];

export function QuizPlay() {
  const [index, setIndex] = useState(0);
  const [asked, setAsked] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const item = PASSAGES[index];
  const choose = (next: number, ask = false) => {
    setIndex(next);
    setAsked(ask);
    setPicked(null);
  };

  return (
    <div className="play play-quiz">
      <div className="quiz-page" data-asked={asked} data-built="Passages from GenQuiz’s training data">
        <div className="chips" role="group" aria-label="Passages">
          {PASSAGES.map((p, i) => (
            <button key={p.topic} type="button" aria-pressed={i === index} onClick={() => choose(i)}>
              {p.topic}
            </button>
          ))}
        </div>
        <p className="quiz-text" key={index}>
          {item.text[0]}
          <mark>{item.text[1]}</mark>
          {item.text[2]}
        </p>
        {!asked ? (
          <button
            type="button"
            className="button"
            onClick={() => {
              setAsked(true);
              tick(6);
              requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
            }}
          >
            Make it a question
          </button>
        ) : null}
      </div>
      <div className="quiz-card" data-asked={asked}>
        {asked ? (
          <div key={index} className="quiz-in">
            <h3 ref={heading} tabIndex={-1}>
              {item.question}
            </h3>
            <ul>
              {item.options.map((option, i) => (
                <li key={option}>
                  <button
                    type="button"
                    disabled={picked !== null}
                    data-state={picked === null ? undefined : i === item.answer ? 'right' : i === picked ? 'wrong' : 'rest'}
                    onClick={() => {
                      setPicked(i);
                      tick(i === item.answer ? 9 : 0);
                    }}
                  >
                    {option}
                  </button>
                </li>
              ))}
            </ul>
            <div aria-live="polite">
              {picked !== null ? (
                <p className="quiz-why">
                  <b>{picked === item.answer ? 'Correct.' : 'Not quite.'}</b> {item.why}
                </p>
              ) : null}
            </div>
            {picked !== null ? (
              <button type="button" className="button" onClick={() => choose((index + 1) % PASSAGES.length, true)}>
                Next question
              </button>
            ) : null}
          </div>
        ) : (
          <p className="quiz-empty">Your question will appear here.</p>
        )}
      </div>
      <p className="play-note">These are saved questions from the project’s dataset. The full app writes new ones from your own PDF.</p>
    </div>
  );
}
