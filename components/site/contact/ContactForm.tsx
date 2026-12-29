'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import CopyButton from '@/components/site/CopyButton';
import { reducedMotion } from '@/components/site/frame';
import { memory, useMemory } from '@/components/site/memory';
import { vars } from '@/components/site/vars';
import { contact, topics } from '@/lib/site/copy';
import { draftMessage, readList } from '@/lib/site/memory';
import { typeOut } from '@/lib/site/typing';

type Status = 'idle' | 'sending' | 'sent' | 'failed';

export default function ContactForm({ names }: { names: Record<string, string> }) {
  const [topic, setTopic] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const form = useRef<HTMLFormElement>(null);
  const message = useRef<HTMLTextAreaElement>(null);
  const touched = useRef(false);
  const typing = useRef<ReturnType<typeof typeOut>>(undefined);
  const { dwell } = useMemory();

  const draft = useCallback(
    (about: string) =>
      draftMessage(
        about,
        readList(memory().get(), names).map((slug) => names[slug])
      ),
    [names]
  );

  const stopTyping = () => typing.current?.stop();
  const takeOver = () => typing.current?.finish();
  const locked = status === 'sending' || status === 'sent';

  // The drafted message types itself in. It stops the moment the visitor takes over.
  useEffect(() => {
    const field = message.current;
    if (!field || touched.current || reducedMotion()) return;
    typing.current = typeOut(field, draft(topic));
    return typing.current.stop;
  }, [topic, draft]);

  useEffect(() => {
    if (message.current && !touched.current && !typing.current?.running()) {
      message.current.value = draft(topic);
    }
  }, [dwell, topic, draft]);

  // Runs before the browser checks the fields, on a click and on Enter alike.
  const prepare = () => {
    takeOver();
    form.current!.querySelectorAll<HTMLInputElement>('input, textarea').forEach((field) =>
      field.setCustomValidity(field.value.trim() ? '' : 'Please fill in this field.')
    );
  };

  const values = () => Object.fromEntries(new FormData(form.current!)) as Record<string, string>;

  const letter = () => {
    const { name, email, message: text } = values();
    return `${text.trim()}\n\n${name.trim()}\n${email.trim()}`;
  };

  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (locked) return;
    setStatus('sending');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values(), topic }),
      });
      if (!response.ok) throw new Error(`Contact form: ${response.status}`);
      setStatus('sent');
      memory().note('Sent a message to Jainam');
    } catch (error) {
      console.error(error);
      setStatus('failed');
    }
  };

  return (
    <form
      className="card form"
      ref={form}
      data-r=""
      style={vars({ '--d': '.15s' })}
      onSubmit={send}
      onInput={() => status !== 'sending' && setStatus('idle')}
    >
      <div>
        <span className="label">What do you need?</span>
        <div className="tags" style={{ marginTop: 10 }}>
          {topics.map((name) => (
            <button
              key={name}
              type="button"
              className="tag pick"
              aria-pressed={name === topic}
              onClick={() => setTopic(name)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="fld">
        <label htmlFor="fn">Name</label>
        <input id="fn" name="name" required autoComplete="name" />
      </div>
      <div className="fld">
        <label htmlFor="fe">Email</label>
        <input id="fe" name="email" type="email" required autoComplete="email" />
      </div>
      <div className="fld">
        <label htmlFor="msg">Message, drafted from your visit</label>
        <textarea
          id="msg"
          name="message"
          required
          ref={message}
          defaultValue={draftMessage('', [])}
          onFocus={takeOver}
          onInput={() => {
            touched.current = true;
            stopTyping();
          }}
        />
      </div>
      <button
        className="btn"
        style={{ justifySelf: 'start' }}
        // Not `disabled`: that would throw keyboard focus back to the top of the page.
        aria-disabled={locked}
        onClick={prepare}
      >
        {status === 'sending' ? 'Sending…' : 'Send message'}
      </button>
      <p className="mono" role="status" hidden={status !== 'sent' && status !== 'failed'}>
        {status === 'sent' && 'Thanks — I’ll review this personally.'}
        {status === 'failed' && (
          <>
            Your message did not send. <CopyButton text={letter}>Copy the message</CopyButton> and
            email it to <a href={`mailto:${contact.email}`}>{contact.email}</a>.
          </>
        )}
      </p>
    </form>
  );
}
