import {ChevronDown} from 'lucide-react';
import {MathText} from '../../components/MathText';
import {safeExternalUrl} from '../../components/safe-url';
import {contextKindLabels, questionConcepts} from './context';
import type {ContextBlock} from './context';
import type {Problem} from './data';

function ReadingBlock({block, prefix}: {block: ContextBlock; prefix: string}) {
  const id = `${prefix}-${block.id}`;
  return <section className={`question-reading-block${block.kind ? ' question-math-block' : ''}`}
    id={id} aria-labelledby={`${id}-heading`} data-kind={block.kind}>
    <h3 id={`${id}-heading`}>
      {block.kind && <><span className="question-block-kind">{contextKindLabels[block.kind]}</span><span aria-hidden="true"> — </span></>}
      <MathText text={block.title} readable />
    </h3>
    <div className="question-reading-body"><MathText text={block.body} readable /></div>
    <div className="question-reading-references">
      {block.references.map((reference, index) => {
        const href = safeExternalUrl(reference.url);
        return <span key={`${reference.url}-${reference.locator}`}>
          {href ? <a href={href} target="_blank" rel="noreferrer" title={`${reference.label} · ${reference.edition}`}
            aria-label={`${block.title}, source ${index + 1}: ${reference.label}. ${reference.edition}. ${reference.locator}`}>
            <span className="question-reference-edition">{reference.edition}</span> · {reference.locator}
          </a> : <span>{reference.edition} · {reference.locator}</span>}
        </span>;
      })}
    </div>
  </section>;
}

export function QuestionSetup({problem}: {problem: Problem}) {
  if (!problem.context?.setup?.length) return null;
  return <section className="detail-section question-setup" aria-labelledby="question-setup-heading">
    <h2 className="section-kicker" id="question-setup-heading">Setup</h2>
    {problem.context.setup.map(block => <ReadingBlock key={block.id} block={block} prefix="setup" />)}
  </section>;
}

export function QuestionDefinitions({problem}: {problem: Problem}) {
  const context = problem.context;
  const definitions = [...context?.definitions ?? [], ...questionConcepts(context)];
  return <details className="disclosure question-definitions" key={problem.id}>
    <summary>{context ? 'Definitions & Notation' : 'Parameters & Domain'} <ChevronDown size={14} aria-hidden="true" /></summary>
    <dl className="metadata-list question-notation">
      <div><dt>Domain</dt><dd><MathText text={problem.scope.domain} readable /></dd></div>
      {problem.scope.parameters.length > 0 && <div className="question-parameters"><dt>Parameters</dt><dd><ul>
        {problem.scope.parameters.map((parameter, index) => <li key={index}><MathText text={parameter} readable /></li>)}
      </ul></dd></div>}
      {!!context?.setup?.length && problem.scope.assumptions.length > 0 && <div><dt>Conditions</dt><dd><ul>
        {problem.scope.assumptions.map((assumption, index) => <li key={index}><MathText text={assumption} readable /></li>)}
      </ul></dd></div>}
    </dl>
    {definitions.map(block => <ReadingBlock key={block.id} block={block} prefix="definition" />)}
    {!!context?.examples?.length && <div className="question-examples">
      <h3 className="section-kicker">Examples</h3>
      {context.examples.map(block => <ReadingBlock key={block.id} block={block} prefix="example" />)}
    </div>}
  </details>;
}
