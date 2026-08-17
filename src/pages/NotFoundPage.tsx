import { Link } from 'wouter';

export function NotFoundPage() {
  return (
    <main className="page-shell">
      <section className="empty-result not-found">
        <h1>Такой страницы пока нет</h1>
        <p><Link href="/">Вернуться к музыке</Link></p>
      </section>
    </main>
  );
}

