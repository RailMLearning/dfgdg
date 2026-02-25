/*
History Duel — Expanding Panel Version (Correct Direction Logic)
Stack: React + TailwindCSS + Framer Motion

Логика:
- Экран разделён на 2 панели.
- При клике выбранная панель расширяется В СВОЮ СТОРОНУ и закрывает вторую.
- Вторая панель схлопывается до 0 ширины.
- Никаких выезжающих страниц справа.
- Подробная информация появляется внутри расширенной панели.
- Чат встроен ниже информации.
*/

import React, { useState } from 'react';
import { motion } from 'framer-motion';

const CHARACTERS = {
  chaadaev: {
    id: 'chaadaev',
    name: 'Пётр Яковлевич Чаадаев',
    role: 'Западник',
    years: '1794–1856',
    portrait: 'https://upload.wikimedia.org/wikipedia/commons/7/7e/Chaadayev.jpg',
    gradient: 'from-indigo-900 via-blue-800 to-slate-900',
    description:
      'Русский философ и публицист. Автор «Философических писем», критиковал историческое развитие России и подчёркивал значение европейской культуры.'
  },
  khomyakov: {
    id: 'khomyakov',
    name: 'Александр Сергеевич Хомяков',
    role: 'Славянофил',
    years: '1804–1860',
    portrait: 'https://upload.wikimedia.org/wikipedia/commons/3/3a/Khomyakov.jpg',
    gradient: 'from-amber-900 via-red-800 to-rose-900',
    description:
      'Русский религиозный философ и публицист. Один из основоположников славянофильства, отстаивал идею особого исторического пути России.'
  }
};

function Panel({ character, active, setActive, isLeft }) {
  const isActive = active === character.id;
  const isCollapsed = active && !isActive;

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  async function sendMessage() {
    if (!input.trim()) return;

    const userMsg = { from: 'user', text: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          character: character.id,
          message: userMsg.text
        })
      });

      const data = await res.json();

      if (Array.isArray(data.replies)) {
        data.replies.forEach((r) => {
          setMessages((prev) => [
            ...prev,
            { from: 'ai', text: r.text, sources: r.sources }
          ]);
        });
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { from: 'ai', text: 'Ошибка запроса.' }
      ]);
    } finally {
      setSending(false);
    }
  }

  return (
    <motion.div
      animate={{
        width: isActive ? '100%' : active ? '0%' : '50%'
      }}
      transition={{ duration: 0.8 }}
      className="relative h-screen overflow-hidden"
    >
      {!isCollapsed && (
        <div className="absolute inset-0">
          <div className={`absolute inset-0 bg-gradient-to-br ${character.gradient}`} />

          <img
            src={character.portrait}
            alt={character.name}
            className="absolute inset-0 w-full h-full object-cover opacity-40"
          />

          <div className="absolute inset-0 bg-black/60" />

          {!isActive && (
            <div
              onClick={() => setActive(character.id)}
              className="relative z-10 h-full flex flex-col items-center justify-center text-white cursor-pointer"
            >
              <h1 className="text-4xl font-bold mb-4 text-center px-6">
                {character.name}
              </h1>
              <div className="text-yellow-300 uppercase tracking-widest">
                {character.role}
              </div>
            </div>
          )}

          {isActive && (
            <div className="relative z-10 h-full overflow-auto text-white">
              <button
                onClick={() => setActive(null)}
                className="absolute top-6 left-6 bg-black/60 px-5 py-2 rounded border border-yellow-400"
              >
                Назад
              </button>

              <div className="pt-32 px-16 max-w-5xl">
                <h1 className="text-6xl font-extrabold mb-4">
                  {character.name}
                </h1>
                <div className="text-2xl text-yellow-300 mb-2">
                  {character.role}
                </div>
                <div className="text-lg text-gray-300 mb-8">
                  {character.years}
                </div>

                <p className="text-lg leading-relaxed mb-16 text-gray-200">
                  {character.description}
                </p>

                <h2 className="text-3xl font-bold mb-6 text-yellow-300">
                  Диалог с мыслителем
                </h2>

                <div className="bg-black/50 border border-yellow-700 rounded-xl p-6 space-y-4 mb-20">
                  <div className="max-h-[400px] overflow-auto space-y-4">
                    {messages.map((m, idx) => (
                      <div key={idx}>
                        <div
                          className={`p-4 rounded-lg ${
                            m.from === 'user'
                              ? 'bg-yellow-600 text-black ml-auto max-w-[80%]'
                              : 'bg-black/60 border border-yellow-800 max-w-[80%]'
                          }`}
                        >
                          {m.text}
                        </div>

                        {Array.isArray(m.sources) && (
                          <div className="mt-2 text-xs text-yellow-300">
                            <ul className="list-disc ml-5">
                              {m.sources.map((s, i) => (
                                <li key={i}>
                                  <a
                                    href={s.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="underline"
                                  >
                                    {s.title || s.url}
                                  </a>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-3">
                    <input
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      className="flex-1 p-3 rounded bg-black/40 border border-yellow-600 text-white"
                      placeholder="Задайте исторический вопрос..."
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') sendMessage();
                      }}
                    />
                    <button
                      onClick={sendMessage}
                      disabled={sending}
                      className="px-6 py-3 bg-yellow-500 text-black font-semibold rounded hover:bg-yellow-400"
                    >
                      {sending ? '...' : 'Отправить'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}

export default function App() {
  const [active, setActive] = useState(null);

  return (
    <div className="flex w-full h-screen overflow-hidden">
      <Panel
        character={CHARACTERS.khomyakov}
        active={active}
        setActive={setActive}
        isLeft
      />
      <Panel
        character={CHARACTERS.chaadaev}
        active={active}
        setActive={setActive}
      />
    </div>
  );
}
