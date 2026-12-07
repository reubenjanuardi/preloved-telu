export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 p-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-primary">PreLoved Tel-U</h1>
        <p className="text-sm text-balance text-muted-foreground">Jual beli barang preloved antar mahasiswa Telkom University</p>
      </div>
      {children}
    </main>
  );
}
