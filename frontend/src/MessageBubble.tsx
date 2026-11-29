import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { Message } from './types'

// ==========================================
// Render Markdown inside assistant messages
// ==========================================

function MarkdownMessage({ text }: { text: string }) {
  return (
    <div className="prose prose-sm max-w-none break-words dark:prose-invert">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{

          // ==========================================
          // Headings
          // ==========================================

          h1: ({ children }) => (
            <h1 className="mb-3 mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">
              {children}
            </h1>
          ),

          h2: ({ children }) => (
            <h2 className="mb-2 mt-4 text-lg font-bold text-slate-900 dark:text-slate-100">
              {children}
            </h2>
          ),

          h3: ({ children }) => (
            <h3 className="mb-2 mt-3 text-base font-bold text-slate-900 dark:text-slate-100">
              {children}
            </h3>
          ),

          // ==========================================
          // Paragraph
          // ==========================================

          p: ({ children }) => (
            <p className="mb-2 leading-6 text-slate-800 dark:text-slate-200 last:mb-0">
              {children}
            </p>
          ),

          // ==========================================
          // Bold
          // ==========================================

          strong: ({ children }) => (
            <strong className="font-bold text-slate-900 dark:text-slate-100">
              {children}
            </strong>
          ),

          // ==========================================
          // Italic
          // ==========================================

          em: ({ children }) => (
            <em className="italic text-slate-800 dark:text-slate-200">
              {children}
            </em>
          ),

          // ==========================================
          // Unordered list
          // ==========================================

          ul: ({ children }) => (
            <ul className="mb-3 ml-5 list-disc space-y-1 text-slate-800 dark:text-slate-200">
              {children}
            </ul>
          ),

          // ==========================================
          // Ordered list
          // ==========================================

          ol: ({ children }) => (
            <ol className="mb-3 ml-5 list-decimal space-y-1 text-slate-800 dark:text-slate-200">
              {children}
            </ol>
          ),

          // ==========================================
          // List item
          // ==========================================

          li: ({ children }) => (
            <li className="pl-1 leading-6">
              {children}
            </li>
          ),

          // ==========================================
          // Block quote
          // ==========================================

          blockquote: ({ children }) => (
            <blockquote
              className="
                my-3
                border-l-4
                border-blue-400
                bg-blue-50
                px-4
                py-2
                text-slate-700

                dark:border-blue-500
                dark:bg-blue-950/40
                dark:text-slate-300
              "
            >
              {children}
            </blockquote>
          ),

          // ==========================================
          // Inline code
          // ==========================================

          code: ({ children, className }) => {
            const isCodeBlock =
              className?.includes('language-')

            if (isCodeBlock) {
              return (
                <code className={className}>
                  {children}
                </code>
              )
            }

            return (
              <code
                className="
                  rounded
                  bg-slate-100
                  px-1.5
                  py-0.5
                  font-mono
                  text-sm
                  text-pink-700

                  dark:bg-slate-800
                  dark:text-pink-300
                "
              >
                {children}
              </code>
            )
          },

          // ==========================================
          // Code block
          // ==========================================

          pre: ({ children }) => (
            <pre
              className="
                my-3
                overflow-x-auto
                rounded-lg
                bg-slate-900
                p-3
                text-sm
                text-slate-100
                dark:bg-black
              "
            >
              {children}
            </pre>
          ),

          // ==========================================
          // Horizontal line
          // ==========================================

          hr: () => (
            <hr className="my-4 border-slate-200 dark:border-slate-700" />
          ),

          // ==========================================
          // Links
          // ==========================================

          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="
                font-medium
                text-blue-600
                underline
                hover:text-blue-800

                dark:text-blue-400
                dark:hover:text-blue-300
              "
            >
              {children}
            </a>
          ),

          // ==========================================
          // Tables
          // ==========================================

          table: ({ children }) => (
            <div
              className="
                my-3
                overflow-x-auto
                rounded-lg
                border
                border-slate-200

                dark:border-slate-700
              "
            >
              <table className="min-w-full border-collapse text-sm">
                {children}
              </table>
            </div>
          ),

          thead: ({ children }) => (
            <thead className="bg-slate-100 dark:bg-slate-800">
              {children}
            </thead>
          ),

          tbody: ({ children }) => (
            <tbody
              className="
                divide-y
                divide-slate-200

                dark:divide-slate-700
              "
            >
              {children}
            </tbody>
          ),

          tr: ({ children }) => (
            <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
              {children}
            </tr>
          ),

          th: ({ children }) => (
            <th
              className="
                border-b
                border-slate-200
                px-3
                py-2
                text-left
                font-semibold
                text-slate-900

                dark:border-slate-700
                dark:text-slate-100
              "
            >
              {children}
            </th>
          ),

          td: ({ children }) => (
            <td
              className="
                px-3
                py-2
                text-slate-700

                dark:text-slate-300
              "
            >
              {children}
            </td>
          ),
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  )
}


// ==========================================
// One message in the chat
// ==========================================

export function MessageBubble({
  message,
}: {
  message: Message
}) {

  // ==========================================
  // USER MESSAGE
  // ==========================================

  if (message.role === 'user') {
    return (
      <div
        className="
          max-w-[85%]
          self-end
          rounded-2xl
          rounded-br-sm
          bg-blue-600
          px-4
          py-2
          break-words
          whitespace-pre-wrap
          text-white
        "
      >
        {message.text}
      </div>
    )
  }


  // ==========================================
  // WAITING FOR RESPONSE
  // ==========================================

  if (message.status === 'pending') {
    return (
      <div
        role="status"
        className="
          self-start
          rounded-2xl
          rounded-bl-sm
          border
          border-slate-200
          bg-white
          px-4
          py-2
          text-slate-500

          dark:border-slate-700
          dark:bg-slate-900
          dark:text-slate-400
        "
      >
        <span className="animate-pulse">
          Searching the documents…
        </span>
      </div>
    )
  }


  // ==========================================
  // REQUEST FAILED
  // ==========================================

  if (message.status === 'error') {
    return (
      <div
        role="alert"
        className="
          max-w-[85%]
          self-start
          rounded-2xl
          rounded-bl-sm
          border
          border-red-300
          bg-red-50
          px-4
          py-2
          break-words
          text-red-800

          dark:border-red-900
          dark:bg-red-950/50
          dark:text-red-300
        "
      >
        <p className="font-semibold">
          Could not get an answer
        </p>

        <p className="text-sm">
          {message.text}
        </p>
      </div>
    )
  }


  // ==========================================
  // NOT GROUNDED / NO SOURCE
  // ==========================================

  if (message.grounded === false) {
    return (
      <div
        className="
          max-w-[85%]
          self-start
          rounded-2xl
          rounded-bl-sm
          border
          border-dashed
          border-amber-400
          bg-amber-50
          px-4
          py-2
          break-words
          text-amber-900

          dark:border-amber-700
          dark:bg-amber-950/40
          dark:text-amber-200
        "
      >

        <p
          className="
            mb-2
            text-xs
            font-semibold
            tracking-wide
            uppercase
          "
        >
          Not found in the documents
        </p>

        <MarkdownMessage text={message.text} />

      </div>
    )
  }


  // ==========================================
  // NORMAL ASSISTANT RESPONSE
  // ==========================================

  return (
    <div className="flex max-w-[85%] flex-col gap-2 self-start">

      {/* Markdown answer */}

      <div
        className="
          rounded-2xl
          rounded-bl-sm
          border
          border-slate-200
          bg-white
          px-4
          py-3
          break-words

          dark:border-slate-700
          dark:bg-slate-900
        "
      >

        <MarkdownMessage text={message.text} />

      </div>


      {/* ======================================
          SOURCES
          ====================================== */}

      {message.sources &&
        message.sources.length > 0 && (

          <div
            className="
              rounded-xl
              border
              border-emerald-200
              bg-emerald-50
              px-3
              py-2
              text-sm

              dark:border-emerald-800
              dark:bg-emerald-950/40
            "
          >

            <p
              className="
                mb-1
                text-xs
                font-semibold
                tracking-wide
                text-emerald-800
                uppercase

                dark:text-emerald-300
              "
            >
              Sources
            </p>

            <ol className="flex flex-col gap-2">

              {message.sources.map((source, i) => (

                <li
                  key={i}
                  className="break-words"
                >

                  <span
                    className="
                      font-medium
                      text-slate-900

                      dark:text-slate-100
                    "
                  >
                    {i + 1}. {source.title}
                    {source.page != null &&
                      `, p. ${source.page}`}
                  </span>

                  {source.snippet && (
                    <span
                      className="
                        block
                        text-slate-600

                        dark:text-slate-400
                      "
                    >
                      “{source.snippet}”
                    </span>
                  )}

                </li>

              ))}

            </ol>

          </div>

        )}

    </div>
  )
}