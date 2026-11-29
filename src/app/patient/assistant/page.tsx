'use client';

import { useRef, useState } from 'react';
import { Mic, Send, Square, Volume2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { RequireVisit } from '@/components/require-visit';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { currentDepartment, queuePositionFor, store, useAppState } from '@/lib/demo/store';
import { distancesFrom, makeGraph } from '@/lib/navigation/graph';
import { estimatedWaitMinutes } from '@/lib/queue';
import { matchIntent, type AssistantIntent } from '@/lib/assistant';
import { listenOnce, speak, stopSpeaking, speechRecognitionSupported, speechSynthesisSupported } from '@/lib/speech';
import { departmentById } from '@/lib/demo/data';
import { floorLabel } from '@/components/map/route-steps';

interface Message {
  role: 'user' | 'assistant';
  text: string;
  nodeId?: string;
}

export default function AssistantPage() {
  const { t, i18n } = useTranslation();
  const state = useAppState();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [listening, setListening] = useState(false);
  const [rate, setRate] = useState(1);
  const recognitionRef = useRef<ReturnType<typeof listenOnce> | null>(null);
  const lastAnswer = useRef<string | null>(null);

  const suggestions = [
    t('assistant.suggestions.pharmacy'),
    t('assistant.suggestions.registration'),
    t('assistant.suggestions.ahead'),
    t('assistant.suggestions.token'),
    t('assistant.suggestions.lab'),
    t('assistant.suggestions.toilet'),
    t('assistant.suggestions.next'),
    t('assistant.suggestions.lift'),
  ];

  const answer = (raw: string): string => {
    const intent = matchIntent(raw, i18n.language);
    if (!intent) {
      return t('assistant.disclaimer');
    }
    return answerForIntent(intent);
  };

  const answerForIntent = (intent: AssistantIntent): string => {
    const dept = currentDepartment(state);
    const pos = dept ? queuePositionFor(state, dept.id) : null;
    const graph = makeGraph(state.mapNodes, state.mapEdges);

    switch (intent) {
      case 'pharmacy': {
        const d = departmentById('dept-pharmacy');
        return d ? `${t(d.nameKey)} — ${floorLabel(d.floor, t)}.` : t('errors.generic');
      }
      case 'registration': {
        const d = departmentById('dept-registration');
        return d ? `${t(d.nameKey)} — ${floorLabel(d.floor, t)}.` : t('errors.generic');
      }
      case 'lab': {
        const d = departmentById('dept-lab');
        return d ? `${t(d.nameKey)} — ${floorLabel(d.floor, t)}.` : t('errors.generic');
      }
      case 'ahead': {
        if (!dept || !pos) return t('queue.noQueue');
        const wait = estimatedWaitMinutes(pos.ahead, dept.averageServiceMinutes);
        return `${pos.ahead} ${t('queue.ahead').toLowerCase()} — ${t('queue.estimatedWait')}: ${wait} ${t('queue.minutes')}.`;
      }
      case 'token': {
        if (!dept) return t('queue.noQueue');
        const ticket = state.queues.find(
          (q) => q.visitId === state.visit?.id && q.departmentId === dept.id,
        );
        return ticket ? `${t('queue.token')}: ${ticket.token}.` : t('queue.noQueue');
      }
      case 'next': {
        if (!dept) return t('journey.noJourney');
        return `${t('dashboard.nextStop')}: ${t(dept.nameKey)} — ${floorLabel(dept.floor, t)}.`;
      }
      case 'toilet': {
        const dist = distancesFrom(graph, state.currentLocationNodeId, { accessible: state.wheelchairMode, avoidUnavailable: true });
        const toilets = state.mapNodes
          .filter((n) => n.type === 'toilet' || n.type === 'toilet-accessible')
          .map((n) => ({ n, d: dist.get(n.id) ?? Infinity }))
          .filter((x) => Number.isFinite(x.d))
          .sort((a, b) => a.d - b.d);
        const best = toilets[0];
        return best ? `${t(best.n.nameKey)} — ${floorLabel(best.n.floor, t)}.` : t('map.noRoute');
      }
      case 'lift': {
        const dist = distancesFrom(graph, state.currentLocationNodeId, { accessible: true, avoidUnavailable: true });
        const lifts = state.mapNodes
          .filter((n) => n.type === 'lift')
          .map((n) => ({ n, d: dist.get(n.id) ?? Infinity }))
          .filter((x) => Number.isFinite(x.d))
          .sort((a, b) => a.d - b.d);
        const best = lifts[0];
        return best ? `${t(best.n.nameKey)} — ${floorLabel(best.n.floor, t)}.` : t('map.noRoute');
      }
      case 'help': {
        const d = departmentById('dept-help');
        return d ? `${t(d.nameKey)} — ${floorLabel(d.floor, t)}.` : t('errors.generic');
      }
      default:
        return t('assistant.disclaimer');
    }
  };

  const submit = (text: string) => {
    const q = text.trim();
    if (!q) return;
    const a = answer(q);
    setMessages((m) => [...m, { role: 'user', text: q }, { role: 'assistant', text: a }]);
    lastAnswer.current = a;
    setInput('');
  };

  const toggleMic = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    setListening(true);
    recognitionRef.current = listenOnce(
      i18n.language,
      (text) => {
        setListening(false);
        setInput(text);
      },
      () => setListening(false),
    );
  };

  return (
    <RequireVisit>
      <div className="container-page max-w-2xl py-6">
        <h1 className="text-2xl md:text-[28px]">{t('assistant.title')}</h1>
        <p className="mt-1 text-sm text-muted">{t('assistant.subtitle')}</p>

        <div className="mt-6 flex min-h-[280px] flex-col rounded-card border bg-surface">
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.length === 0 ? (
              <p className="text-sm text-muted">{t('assistant.disclaimer')}</p>
            ) : (
              messages.map((m, i) => (
                <div
                  key={i}
                  className={`max-w-[85%] rounded-lg px-3.5 py-2.5 text-sm ${
                    m.role === 'user'
                      ? 'ml-auto bg-primary text-[rgb(var(--on-primary))]'
                      : 'bg-surface-2 text-text'
                  }`}
                >
                  {m.text}
                </div>
              ))
            )}
          </div>

          <div className="border-t p-3">
            <div className="no-scrollbar mb-3 flex gap-2 overflow-x-auto pb-1">
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => submit(s)}
                  className="shrink-0 rounded-full border bg-surface px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-primary/40 hover:text-text"
                >
                  {s}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant={listening ? 'primary' : 'outline'}
                size="icon"
                onClick={toggleMic}
                disabled={!speechRecognitionSupported()}
                aria-label={t('assistant.speak')}
                title={!speechRecognitionSupported() ? t('assistant.microphoneUnavailable') : t('assistant.speak')}
              >
                {listening ? <Square size={16} aria-hidden /> : <Mic size={17} aria-hidden />}
              </Button>
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && submit(input)}
                placeholder={listening ? t('assistant.listening') : t('assistant.placeholder')}
                aria-label={t('assistant.placeholder')}
              />
              <Button variant="ghost" size="icon" onClick={() => submit(input)} aria-label={t('common.search')}>
                <Send size={17} aria-hidden />
              </Button>
            </div>
            <div className="mt-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    if (lastAnswer.current) speak(lastAnswer.current, i18n.language, rate);
                  }}
                  disabled={!speechSynthesisSupported()}
                >
                  <Volume2 size={15} aria-hidden />
                  {t('assistant.repeat')}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={stopSpeaking}
                  disabled={!speechSynthesisSupported()}
                >
                  <Square size={14} aria-hidden />
                  {t('assistant.stop')}
                </Button>
              </div>
              <select
                value={rate}
                onChange={(e) => setRate(Number(e.target.value))}
                className="h-8 rounded-input border bg-surface px-2 text-xs text-muted"
                aria-label="Speech speed"
              >
                <option value={0.8}>0.8×</option>
                <option value={1}>1.0×</option>
                <option value={1.2}>1.2×</option>
              </select>
            </div>
          </div>
        </div>

        <p className="mt-4 text-xs text-muted">{t('assistant.disclaimer')}</p>
        {!speechRecognitionSupported() ? (
          <p className="mt-2 text-xs text-warning">{t('assistant.microphoneUnavailable')}</p>
        ) : null}
        {!speechSynthesisSupported() ? (
          <p className="mt-2 text-xs text-warning">{t('assistant.speechUnavailable')}</p>
        ) : null}
      </div>
    </RequireVisit>
  );
}
