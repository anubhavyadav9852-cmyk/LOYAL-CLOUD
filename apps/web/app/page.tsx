import Button from "../components/Button";
import Logo from "../components/Logo";
import ThemeToggle from "../components/ThemeToggle";

export default function HomePage() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center px-6 py-16">
      <div className="absolute right-4 top-4 sm:right-6 sm:top-6">
        <ThemeToggle />
      </div>

      <div className="glass flex w-full max-w-xl flex-col items-center gap-6 px-6 py-12 text-center sm:px-12">
        <Logo size="lg" />

        <h1 className="text-3xl font-extrabold leading-tight sm:text-4xl">
          Professional Minecraft
          <br />
          Hosting Panel
        </h1>

        <p className="max-w-md text-muted">
          Deploy and manage your servers with a fast, secure and modern control
          panel.
        </p>

        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Button href="/register">Get Started</Button>
          <Button href="/login" variant="secondary">
            Login
          </Button>
        </div>
      </div>
    </main>
  );
}
