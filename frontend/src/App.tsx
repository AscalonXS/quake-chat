import { useEffect, useRef, useState } from 'react'
import { ask } from './api'
import { EarthquakeGlobe } from './EarthquakeGlobe'
import { EarthquakePanel } from './EarthquakePanel'
import { MessageBubble } from './MessageBubble'
import { useEarthquakes } from './useEarthquakes'
import type { Message } from './types'

export default function App() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isWaiting, setIsWaiting] = useState(false)
  const [darkMode, setDarkMode] = useState(true)

  const bottomRef = useRef<HTMLDivElement>(null)

  const {
    data: earthquakeData,
    error: earthquakeError,
  } = useEarthquakes()

  // Auto-scroll chat
  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: 'smooth',
    })
  }, [messages])

  // Send chat message
  async function send() {
    const question = input.trim()

    if (!question || isWaiting) return

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      text: question,
    }

    const botMessage: Message = {
      id: crypto.randomUUID(),
      role: 'assistant',
      text: '',
      status: 'pending',
    }

    const updateBotMessage = (
      changes: Partial<Message>,
    ) => {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === botMessage.id
            ? { ...m, ...changes }
            : m,
        ),
      )
    }

    setMessages((prev) => [
      ...prev,
      userMessage,
      botMessage,
    ])

    setInput('')
    setIsWaiting(true)

    try {
      const response = await ask(question)

      updateBotMessage({
        status: undefined,
        text: response.answer,
        sources: response.sources,
        grounded: response.grounded,
      })
    } catch (error) {
      updateBotMessage({
        status: 'error',
        text:
          error instanceof Error
            ? error.message
            : 'Please try again.',
      })
    } finally {
      setIsWaiting(false)
    }
  }

  return (
    <div
      className={`
        flex
        h-screen
        max-h-screen
        w-full
        flex-col
        overflow-hidden

        ${
          darkMode
            ? 'bg-slate-950 text-slate-100'
            : 'bg-slate-50 text-slate-900'
        }
      `}
    >

      {/* ==========================================
          EMERGENCY BANNER
          ========================================== */}

      <div className="shrink-0 bg-red-600 px-4 py-2 text-center text-sm font-medium text-white">
        Emergency in Korea:{' '}

        <a
          className="font-bold underline"
          href="tel:119"
        >
          119
        </a>

        {' '}fire &amp; ambulance ·{' '}

        <a
          className="font-bold underline"
          href="tel:112"
        >
          112
        </a>

        {' '}police
      </div>

      {/* ==========================================
          HEADER
          ========================================== */}

      <header
        className={`
          flex
          shrink-0
          items-center
          justify-between
          border-b
          px-4
          py-3

          ${
            darkMode
              ? 'border-slate-800 bg-slate-950'
              : 'border-slate-200 bg-white'
          }
        `}
      >
        <h1 className="text-base font-semibold">
          Earthquake Preparedness Assistant
        </h1>

        <button
          type="button"
          onClick={() => setDarkMode(!darkMode)}
          className={`
            rounded-lg
            border
            px-3
            py-1.5
            text-sm

            ${
              darkMode
                ? 'border-slate-700 bg-slate-800 text-slate-100 hover:bg-slate-700'
                : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
            }
          `}
        >
          {darkMode ? 'Light' : 'Dark'}
        </button>
      </header>

      {/* ==========================================
          MAIN
          
          IMPORTANT:
          min-h-0 + overflow-hidden prevents the
          browser page itself from becoming taller
          than the monitor.
          ========================================== */}

      <div
        className="
          flex
          min-h-0
          flex-1
          flex-col
          overflow-hidden

          lg:flex-row
        "
      >

        {/* ========================================
            CHAT AREA
            ======================================== */}

        <div
          className="
            flex
            min-h-0
            min-w-0
            flex-1
            flex-col
          "
        >

          {/* CHAT */}

          <main
            className="
              min-h-0
              flex-1
              overflow-y-auto
              px-4
              py-6
            "
          >
            <div className="mx-auto flex max-w-2xl flex-col gap-3">

              {messages.length === 0 && (
                <p
                  className={`
                    mt-16
                    text-center

                    ${
                      darkMode
                        ? 'text-slate-500'
                        : 'text-slate-400'
                    }
                  `}
                >
                  Ask how to prepare for an earthquake,
                  or what to do during and after one.
                </p>
              )}

              {messages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                />
              ))}

              <div ref={bottomRef} />

            </div>
          </main>

          {/* ======================================
              INPUT
              ====================================== */}

          <footer
            className={`
              shrink-0
              border-t
              px-4
              py-3

              ${
                darkMode
                  ? 'border-slate-800 bg-slate-950'
                  : 'border-slate-200 bg-white'
              }
            `}
          >
            <form
              className="mx-auto flex max-w-2xl gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                send()
              }}
            >
              <input
                className={`
                  min-w-0
                  flex-1
                  rounded-xl
                  border
                  px-4
                  py-3
                  outline-none
                  focus:border-blue-500

                  ${
                    darkMode
                      ? 'border-slate-700 bg-slate-800 text-slate-100 placeholder:text-slate-400'
                      : 'border-slate-300 bg-white text-slate-900 placeholder:text-slate-400'
                  }
                `}
                placeholder="Type your question"
                aria-label="Your question"
                value={input}
                onChange={(e) =>
                  setInput(e.target.value)
                }
              />

              <button
                type="submit"
                disabled={!input.trim() || isWaiting}
                className="
                  shrink-0
                  rounded-xl
                  bg-blue-600
                  px-5
                  py-3
                  font-medium
                  text-white
                  hover:bg-blue-500
                  disabled:cursor-not-allowed
                  disabled:opacity-40
                "
              >
                {isWaiting ? 'Sending...' : 'Send'}
              </button>
            </form>
          </footer>

        </div>

        {/* ========================================
            RIGHT SIDEBAR

            IMPORTANT:
            h-full + min-h-0 + overflow-hidden means
            the sidebar cannot make the webpage taller.
            ======================================== */}

        <aside
          className={`
            flex
            h-full
            min-h-0
            w-full
            shrink-0
            flex-col
            overflow-hidden
            border-t
            p-4

            lg:w-[420px]
            lg:border-l
            lg:border-t-0

            ${
              darkMode
                ? 'border-slate-800 bg-slate-950'
                : 'border-slate-200 bg-slate-50'
            }
          `}
        >

          {/* ======================================
              GLOBE
              ====================================== */}

          <div className="shrink-0">
            {earthquakeError && !earthquakeData && (
              <div
                className={`
                  mb-3
                  rounded-lg
                  border
                  px-3
                  py-2
                  text-sm

                  ${
                    darkMode
                      ? 'border-red-900 bg-red-950/50 text-red-300'
                      : 'border-red-300 bg-red-50 text-red-800'
                  }
                `}
              >
                Could not load earthquake locations.
              </div>
            )}

            {earthquakeData && (
              <EarthquakeGlobe
                earthquakes={earthquakeData.events}
              />
            )}

            {!earthquakeData && !earthquakeError && (
              <div
                className="
                  flex
                  h-[300px]
                  items-center
                  justify-center
                  rounded-2xl
                  border
                  border-slate-700
                  bg-slate-950
                  text-sm
                  text-white
                "
              >
                Loading earthquake globe...
              </div>
            )}
          </div>

          {/* ======================================
              RECENT EARTHQUAKES

              flex-1 + min-h-0 is important.
              It gives this section the remaining
              monitor height.
              ====================================== */}

          <div
            className="
              mt-4
              min-h-0
              flex-1
              overflow-hidden
            "
          >
            <EarthquakePanel
              darkMode={darkMode}
            />
          </div>

        </aside>

      </div>

    </div>
  )
}