export default function NotFound() {
    return (
        <main className="column pt-24 pb-20 text-center">
            <h1 className="text-[2rem] sm:text-[2.5rem] font-medium leading-[1.2] mb-3">Page not found</h1>
            <p className="meta mb-8">The page you are looking for does not exist.</p>
            <a href="/" className="link">
                ← Return home
            </a>
        </main>
    );
}
