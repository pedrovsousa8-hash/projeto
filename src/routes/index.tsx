import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ZooAccess — Login do Tratador" },
      { name: "description", content: "Acesse o painel de cadastro e cuidado dos animais." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@") || senha.length < 4) {
      toast.error("Verifique seu email e senha (mín. 4 caracteres).");
      return;
    }
    try {
      sessionStorage.setItem("zoo_cuidador", email);
    } catch {}
    toast.success("Bem-vindo ao santuário! 🦁");
    setTimeout(() => navigate({ to: "/animais" }), 600);
  };

  return (
    <div
      className="relative min-h-screen flex items-center justify-center p-6 overflow-hidden"
      style={{ background: "var(--gradient-jungle)" }}
    >
      {/* Floating animal emojis */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {["🦁", "🐘", "🦒", "🐅", "🦓", "🐒", "🦜", "🐢", "🦋", "🐆"].map((e, i) => (
          <span
            key={i}
            className="absolute text-5xl opacity-20 animate-pulse"
            style={{
              top: `${(i * 13) % 90}%`,
              left: `${(i * 23) % 95}%`,
              animationDelay: `${i * 0.4}s`,
              animationDuration: `${3 + (i % 4)}s`,
            }}
          >
            {e}
          </span>
        ))}
      </div>

      <Card
        className="relative w-full max-w-md p-8 backdrop-blur-md bg-card/95 border-2"
        style={{ borderColor: "var(--leaf)", boxShadow: "var(--shadow-wild)" }}
      >
        <div className="text-center mb-6">
          <div className="text-6xl mb-2">🦁</div>
          <h1 className="text-3xl font-extrabold text-jungle tracking-tight">
            ZooAccess
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Painel do tratador — entre na selva 🌿
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-jungle font-semibold">
              📧 Email
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="tratador@zoo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              maxLength={120}
              required
              className="border-2 focus-visible:ring-leaf"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="senha" className="text-jungle font-semibold">
              🔒 Senha
            </Label>
            <Input
              id="senha"
              type="password"
              placeholder="••••••••"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              maxLength={64}
              required
              className="border-2 focus-visible:ring-leaf"
            />
          </div>

          <Button
            type="submit"
            className="w-full text-base font-bold h-12 text-primary-foreground hover:opacity-90 transition"
            style={{ background: "var(--gradient-nature)" }}
          >
            Entrar no Santuário 🐾
          </Button>
        </form>

        <p className="text-center text-xs text-muted-foreground mt-6">
          Dados fictícios • Use qualquer email e senha (4+ caracteres)
        </p>
      </Card>
      <Toaster richColors position="top-center" />
    </div>
  );
}
