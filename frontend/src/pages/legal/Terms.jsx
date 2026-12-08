
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ReactMarkdown from "react-markdown";

export default function Terms() {
  const [content, setContent] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${import.meta.env.BASE_URL}legal/terms.md`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Terms document unavailable.");
        }
        return response.text();
      })
      .then(setContent)
      .catch((err) => {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      });

    return () => controller.abort();
  }, []);

  return (
    <main className="min-h-screen bg-dark px-5 py-12 text-white">
      <div className="mx-auto max-w-4xl">
        <Link
          to="/"
          className="text-sm font-semibold text-brand-light"
        >
          Back to LastLink
        </Link>

        {error ? (
          <p role="alert" className="mt-8 text-red-300">
            {error}
          </p>
        ) : !content ? (
          <p className="mt-8 text-gray-400">
            Loading Terms of Service...
          </p>
        ) : (
          <article className="mt-8 space-y-5 rounded-3xl border border-white/10 bg-dark-card p-6 leading-8 text-gray-300 sm:p-10 [&_h1]:my-6 [&_h1]:font-heading [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:text-white [&_h2]:my-5 [&_h2]:font-heading [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-white [&_li]:ml-5 [&_li]:list-disc [&_p]:my-4 [&_strong]:text-white">
            <ReactMarkdown>{content}</ReactMarkdown>
          </article>
        )}
      </div>
    </main>
  );
}
