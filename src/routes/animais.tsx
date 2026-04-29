import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetDescription,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";

export const Route = createFileRoute("/animais")({
  head: () => ({
    meta: [
      { title: "Cadastro de Animais — ZooAccess" },
      { name: "description", content: "Planilha de monitoramento diário dos animais do zoológico." },
    ],
  }),
  component: AnimaisPage,
});

type Horario =
  | "alimentado9h"
  | "alimentadoMeioDia"
  | "alimentadoQuatroHoras"
  | "alimentado1930"
  | "alimentado2230";

const HORARIOS: { key: Horario; label: string; short: string }[] = [
  { key: "alimentado9h", label: "Alimentado 09:00?", short: "09:00" },
  { key: "alimentadoMeioDia", label: "Alimentado 12:00?", short: "12:00" },
  { key: "alimentadoQuatroHoras", label: "Alimentado 16:00?", short: "16:00" },
  { key: "alimentado1930", label: "Alimentado 19:30?", short: "19:30" },
  { key: "alimentado2230", label: "Alimentado 22:30?", short: "22:30" },
];

type Regiao = "Tropical" | "Savana" | "Polar" | "Desértica" | "Temperada";

const REGIOES: { nome: Regiao; emoji: string; cor: string }[] = [
  { nome: "Tropical", emoji: "🌴", cor: "var(--leaf)" },
  { nome: "Savana", emoji: "🌅", cor: "var(--sun)" },
  { nome: "Polar", emoji: "❄️", cor: "var(--sky)" },
  { nome: "Desértica", emoji: "🏜️", cor: "var(--accent)" },
  { nome: "Temperada", emoji: "🍂", cor: "var(--berry)" },
];

type HorarioExtra = { hora: string; alimentado: boolean };

type Animal = {
  id: number;
  nome: string;
  especie: string;
  emoji: string;
  habitat: string;
  regiao: Regiao;
  doente: boolean;
  comportamentoIrregular: boolean;
  acasalamento: boolean;
  alimentado9h: boolean;
  alimentadoMeioDia: boolean;
  alimentadoQuatroHoras: boolean;
  alimentado1930: boolean;
  alimentado2230: boolean;
  horariosExtras: HorarioExtra[];
  observacoes: string;
};

const EMOJI_ANIMAIS = [
  "🐾","🦁","🐯","🐅","🐆","🐺","🦊","🐻","🐻‍❄️","🐼","🐨","🐹","🐭","🐰","🦝",
  "🐮","🐷","🐗","🐴","🦓","🦒","🐘","🦏","🦛","🦬","🦌","🐂","🐃","🐄","🐑","🐐",
  "🦙","🐪","🐫","🦘","🦥","🦦","🦨","🐒","🦍","🦧","🦇","🐓","🦃","🦜","🦅","🦉",
  "🦢","🦩","🐧","🕊️","🦤","🐍","🦎","🐢","🐊","🦖","🦕","🐙","🦑","🦐","🦞","🦀",
  "🐠","🐟","🐡","🐬","🦈","🐳","🐋","🦭","🐸","🐊","🦔","🐿️","🦋","🐝","🐞","🦂",
];

type LogEntry = {
  id: string;
  timestamp: number;
  cuidador: string;
  animal: string;
  campo: string;
  valor: string;
};

const FIELD_LABELS: Record<string, string> = {
  doente: "🤒 Doente",
  comportamentoIrregular: "⚠️ Comportamento irregular",
  acasalamento: "💞 Época de acasalamento",
  alimentado9h: "🍽️ Alimentado 09:00",
  alimentadoMeioDia: "🍽️ Alimentado 12:00",
  alimentadoQuatroHoras: "🍽️ Alimentado 16:00",
  alimentado1930: "🍽️ Alimentado 19:30",
  alimentado2230: "🍽️ Alimentado 22:30",
  observacoes: "📝 Observações",
  novo: "➕ Cadastro",
};

const dadosIniciais: Animal[] = ([
  { id: 1, nome: "Simba", especie: "Leão", emoji: "🦁", habitat: "Savana africana", regiao: "Savana", doente: false, comportamentoIrregular: false, acasalamento: false, alimentado9h: true, alimentadoMeioDia: true, alimentadoQuatroHoras: false, alimentado1930: false, alimentado2230: false, observacoes: "Ativo pela manhã" },
  { id: 2, nome: "Dumbo", especie: "Elefante", emoji: "🐘", habitat: "Savana africana", regiao: "Savana", doente: false, comportamentoIrregular: false, acasalamento: false, alimentado9h: true, alimentadoMeioDia: true, alimentadoQuatroHoras: true, alimentado1930: true, alimentado2230: false, observacoes: "Bebeu bastante água" },
  { id: 3, nome: "Melman", especie: "Girafa", emoji: "🦒", habitat: "Savana africana", regiao: "Savana", doente: false, comportamentoIrregular: true, acasalamento: false, alimentado9h: true, alimentadoMeioDia: true, alimentadoQuatroHoras: false, alimentado1930: false, alimentado2230: false, observacoes: "Pouca interação social" },
  { id: 4, nome: "Shere Khan", especie: "Tigre", emoji: "🐅", habitat: "Selva tropical", regiao: "Tropical", doente: true, comportamentoIrregular: true, acasalamento: false, alimentado9h: false, alimentadoMeioDia: false, alimentadoQuatroHoras: false, alimentado1930: false, alimentado2230: false, observacoes: "Recusou alimento — chamar veterinário" },
  { id: 5, nome: "Marty", especie: "Zebra", emoji: "🦓", habitat: "Savana africana", regiao: "Savana", doente: false, comportamentoIrregular: false, acasalamento: true, alimentado9h: true, alimentadoMeioDia: true, alimentadoQuatroHoras: true, alimentado1930: true, alimentado2230: true, observacoes: "—" },
  { id: 6, nome: "George", especie: "Macaco", emoji: "🐒", habitat: "Floresta tropical", regiao: "Tropical", doente: false, comportamentoIrregular: false, acasalamento: false, alimentado9h: true, alimentadoMeioDia: true, alimentadoQuatroHoras: true, alimentado1930: false, alimentado2230: false, observacoes: "Brincalhão hoje" },
  { id: 7, nome: "Rio", especie: "Arara", emoji: "🦜", habitat: "Amazônia", regiao: "Tropical", doente: false, comportamentoIrregular: false, acasalamento: true, alimentado9h: true, alimentadoMeioDia: true, alimentadoQuatroHoras: false, alimentado1930: false, alimentado2230: false, observacoes: "Vocalizando muito" },
  { id: 8, nome: "Crush", especie: "Tartaruga", emoji: "🐢", habitat: "Aquário tropical", regiao: "Tropical", doente: false, comportamentoIrregular: false, acasalamento: false, alimentado9h: false, alimentadoMeioDia: false, alimentadoQuatroHoras: true, alimentado1930: false, alimentado2230: false, observacoes: "Dormindo na pedra" },
  { id: 9, nome: "Bagheera", especie: "Pantera", emoji: "🐆", habitat: "Selva tropical", regiao: "Tropical", doente: false, comportamentoIrregular: true, acasalamento: false, alimentado9h: false, alimentadoMeioDia: true, alimentadoQuatroHoras: false, alimentado1930: true, alimentado2230: false, observacoes: "Andando em círculos" },
  { id: 10, nome: "Knut", especie: "Urso Polar", emoji: "🐻‍❄️", habitat: "Ártico", regiao: "Polar", doente: false, comportamentoIrregular: false, acasalamento: false, alimentado9h: true, alimentadoMeioDia: true, alimentadoQuatroHoras: true, alimentado1930: true, alimentado2230: true, observacoes: "Nadando bastante" },
  { id: 11, nome: "Pingu", especie: "Pinguim", emoji: "🐧", habitat: "Antártica", regiao: "Polar", doente: false, comportamentoIrregular: false, acasalamento: true, alimentado9h: true, alimentadoMeioDia: true, alimentadoQuatroHoras: true, alimentado1930: false, alimentado2230: false, observacoes: "—" },
  { id: 12, nome: "Kaa", especie: "Cobra", emoji: "🐍", habitat: "Selva tropical", regiao: "Tropical", doente: true, comportamentoIrregular: false, acasalamento: false, alimentado9h: false, alimentadoMeioDia: false, alimentadoQuatroHoras: false, alimentado1930: false, alimentado2230: false, observacoes: "Em período de muda" },
  { id: 13, nome: "Roo", especie: "Canguru", emoji: "🦘", habitat: "Outback australiano", regiao: "Desértica", doente: false, comportamentoIrregular: false, acasalamento: false, alimentado9h: true, alimentadoMeioDia: true, alimentadoQuatroHoras: false, alimentado1930: true, alimentado2230: false, observacoes: "Saltando bem" },
  { id: 14, nome: "Bambi", especie: "Cervo", emoji: "🦌", habitat: "Floresta temperada", regiao: "Temperada", doente: false, comportamentoIrregular: false, acasalamento: true, alimentado9h: true, alimentadoMeioDia: true, alimentadoQuatroHoras: true, alimentado1930: true, alimentado2230: false, observacoes: "—" },
  { id: 15, nome: "Coco", especie: "Coala", emoji: "🐨", habitat: "Outback australiano", regiao: "Desértica", doente: false, comportamentoIrregular: false, acasalamento: false, alimentado9h: false, alimentadoMeioDia: true, alimentadoQuatroHoras: false, alimentado1930: false, alimentado2230: false, observacoes: "Dormiu o dia todo" },
] as Omit<Animal, "horariosExtras">[]).map((a) => ({ ...a, horariosExtras: [] as HorarioExtra[] }));

const CUIDADORES_FAKE = [
  "ana@zoo.com",
  "bruno@zoo.com",
  "carla@zoo.com",
  "diego@zoo.com",
  "elena@zoo.com",
  "convidado@zoo.com",
];

const HISTORICO_INICIAL: LogEntry[] = [
  { id: "h1", timestamp: Date.now() - 1000 * 60 * 60 * 5, cuidador: "ana@zoo.com", animal: "Simba", campo: "alimentado9h", valor: "SIM" },
  { id: "h2", timestamp: Date.now() - 1000 * 60 * 60 * 4, cuidador: "bruno@zoo.com", animal: "Shere Khan", campo: "doente", valor: "SIM" },
  { id: "h3", timestamp: Date.now() - 1000 * 60 * 60 * 3, cuidador: "carla@zoo.com", animal: "Dumbo", campo: "alimentadoMeioDia", valor: "SIM" },
  { id: "h4", timestamp: Date.now() - 1000 * 60 * 90, cuidador: "diego@zoo.com", animal: "Melman", campo: "comportamentoIrregular", valor: "SIM" },
  { id: "h5", timestamp: Date.now() - 1000 * 60 * 30, cuidador: "ana@zoo.com", animal: "Knut", campo: "observacoes", valor: "Nadando bastante" },
];

function AnimaisPage() {
  const [animais, setAnimais] = useState<Animal[]>(dadosIniciais);
  const [filtro, setFiltro] = useState("");
  const [historico, setHistorico] = useState<LogEntry[]>(HISTORICO_INICIAL);
  const [cuidador, setCuidador] = useState<string>("convidado@zoo.com");
  const [trocarOpen, setTrocarOpen] = useState(false);
  const [novoCuidador, setNovoCuidador] = useState<string>("ana@zoo.com");

  useEffect(() => {
    try {
      const c = sessionStorage.getItem("zoo_cuidador");
      if (c) {
        setCuidador(c);
        setNovoCuidador(c);
      }
    } catch {}
  }, []);

  const log = (animal: string, campo: string, valor: string) => {
    setHistorico((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: Date.now(),
        cuidador,
        animal,
        campo,
        valor,
      },
      ...prev,
    ]);
  };

  const update = <K extends keyof Animal>(id: number, key: K, value: Animal[K]) => {
    setAnimais((prev) =>
      prev.map((a) => {
        if (a.id !== id) return a;
        const valorStr =
          typeof value === "boolean" ? (value ? "SIM" : "NÃO") : String(value).slice(0, 60) || "—";
        log(a.nome, String(key), valorStr);
        return { ...a, [key]: value };
      })
    );
  };

  const adicionarAnimal = (novo: Omit<Animal, "id">) => {
    const id = Math.max(0, ...animais.map((a) => a.id)) + 1;
    setAnimais((prev) => [...prev, { ...novo, id }]);
    log(novo.nome, "novo", `${novo.especie} (${novo.regiao})`);
    toast.success(`${novo.emoji} ${novo.nome} adicionado!`);
  };

  const filtrados = useMemo(
    () =>
      animais.filter((a) =>
        `${a.nome} ${a.especie} ${a.habitat} ${a.regiao}`
          .toLowerCase()
          .includes(filtro.toLowerCase())
      ),
    [animais, filtro]
  );

  const grupos = useMemo(() => {
    return REGIOES.map((r) => ({
      ...r,
      animais: filtrados.filter((a) => a.regiao === r.nome),
    })).filter((g) => g.animais.length > 0);
  }, [filtrados]);

  const stats = useMemo(() => {
    const doentes = animais.filter((a) => a.doente).length;
    const irregulares = animais.filter((a) => a.comportamentoIrregular).length;
    const acasalando = animais.filter((a) => a.acasalamento).length;
    const bemAlimentados = animais.filter(
      (a) => HORARIOS.filter((h) => a[h.key]).length >= 4
    ).length;
    return { total: animais.length, doentes, irregulares, acasalando, bemAlimentados };
  }, [animais]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header
        className="px-6 py-5 text-primary-foreground shadow-lg"
        style={{ background: "var(--gradient-nature)" }}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold flex items-center gap-2">
              🌿 Cadastro de Animais
            </h1>
            <p className="text-sm opacity-90">
              Cuidador: <span className="font-bold">{cuidador}</span> • dados fictícios
            </p>
          </div>
          <div className="flex gap-2 items-center">
            <HistoricoSheet historico={historico} />
            <Link to="/">
              <Button variant="secondary" className="font-semibold">
                ← Sair
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <StatCard label="Total" value={stats.total} emoji="🐾" color="var(--jungle)" />
          <StatCard label="Doentes" value={stats.doentes} emoji="🤒" color="var(--berry)" />
          <StatCard label="Irregulares" value={stats.irregulares} emoji="⚠️" color="var(--accent)" />
          <StatCard label="Acasalando" value={stats.acasalando} emoji="💞" color="var(--sun)" />
          <StatCard label="Bem alimentados" value={stats.bemAlimentados} emoji="🍃" color="var(--leaf)" />
        </div>

        {/* Toolbar */}
        <div className="flex gap-3 items-center flex-wrap">
          <Input
            placeholder="🔎 Buscar por nome, espécie, habitat ou região..."
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
            maxLength={60}
            className="border-2 max-w-md"
          />
          <Button
            onClick={() => toast.success("Planilha salva! 🌱")}
            className="font-semibold"
            style={{ background: "var(--gradient-nature)" }}
          >
            💾 Salvar
          </Button>

          <NovoAnimalDialog onAdd={adicionarAnimal} />

          {/* Trocar cuidador com SELECT */}
          <Dialog open={trocarOpen} onOpenChange={setTrocarOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="font-semibold">
                🔄 Trocar cuidador
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="text-jungle">🔄 Trocar de cuidador</DialogTitle>
                <DialogDescription>
                  Selecione qual cuidador assumirá o turno. As próximas alterações serão
                  registradas em nome dele.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-3 py-2">
                <Label>Cuidador atual</Label>
                <div className="text-sm font-semibold text-muted-foreground">{cuidador}</div>
                <Label htmlFor="novo-cuidador">Trocar para</Label>
                <Select value={novoCuidador} onValueChange={setNovoCuidador}>
                  <SelectTrigger id="novo-cuidador" className="border-2">
                    <SelectValue placeholder="Escolha um cuidador" />
                  </SelectTrigger>
                  <SelectContent>
                    {CUIDADORES_FAKE.map((c) => (
                      <SelectItem key={c} value={c}>
                        👤 {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <DialogFooter>
                <Button variant="ghost" onClick={() => setTrocarOpen(false)}>
                  Cancelar
                </Button>
                <Button
                  style={{ background: "var(--gradient-nature)" }}
                  className="font-semibold text-primary-foreground"
                  onClick={() => {
                    setCuidador(novoCuidador);
                    try {
                      sessionStorage.setItem("zoo_cuidador", novoCuidador);
                    } catch {}
                    toast.info(`Cuidador agora: ${novoCuidador}`);
                    setTrocarOpen(false);
                  }}
                >
                  Confirmar troca
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Tabelas agrupadas por região */}
        {grupos.map((grupo) => (
          <section key={grupo.nome} className="space-y-3">
            <div
              className="flex items-center gap-3 px-4 py-2 rounded-lg border-2"
              style={{
                borderColor: grupo.cor,
                background: `color-mix(in oklab, ${grupo.cor} 12%, transparent)`,
              }}
            >
              <span className="text-2xl">{grupo.emoji}</span>
              <h2 className="text-xl font-extrabold" style={{ color: grupo.cor }}>
                Região {grupo.nome}
              </h2>
              <Badge variant="secondary" className="ml-auto font-bold">
                {grupo.animais.length} animal(is)
              </Badge>
            </div>

            <Card className="overflow-hidden border-2" style={{ borderColor: grupo.cor }}>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow
                      style={{ background: `color-mix(in oklab, ${grupo.cor} 18%, transparent)` }}
                    >
                      <TableHead className="font-bold text-jungle">Animal</TableHead>
                      <TableHead className="font-bold text-jungle">Habitat</TableHead>
                      <TableHead className="font-bold text-jungle text-center">🤒 Doente?</TableHead>
                      <TableHead className="font-bold text-jungle text-center">⚠️ Irregular?</TableHead>
                      <TableHead className="font-bold text-jungle text-center">💞 Acasalamento?</TableHead>
                      {HORARIOS.map((h) => (
                        <TableHead
                          key={h.key}
                          className="font-bold text-jungle text-center whitespace-nowrap"
                        >
                          🍽️ {h.short}
                        </TableHead>
                      ))}
                      <TableHead className="font-bold text-jungle text-center">🕒 Extras</TableHead>
                      <TableHead className="font-bold text-jungle">Observações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {grupo.animais.map((a) => (
                      <TableRow
                        key={a.id}
                        className="hover:bg-muted/60 transition"
                        style={
                          a.doente
                            ? { background: "color-mix(in oklab, var(--berry) 10%, transparent)" }
                            : undefined
                        }
                      >
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <span className="text-3xl">{a.emoji}</span>
                            <div>
                              <div className="font-bold text-foreground flex items-center gap-1">
                                {a.nome}
                                {a.acasalamento && <span title="Acasalando">💞</span>}
                              </div>
                              <div className="text-xs text-muted-foreground">{a.especie}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="font-medium">
                            {a.habitat}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          <YesNoSwitch
                            checked={a.doente}
                            onChange={(v) => update(a.id, "doente", v)}
                            danger
                          />
                        </TableCell>
                        <TableCell className="text-center">
                          <YesNoSwitch
                            checked={a.comportamentoIrregular}
                            onChange={(v) => update(a.id, "comportamentoIrregular", v)}
                            danger
                          />
                        </TableCell>
                        <TableCell className="text-center">
                          <YesNoSwitch
                            checked={a.acasalamento}
                            onChange={(v) => update(a.id, "acasalamento", v)}
                          />
                        </TableCell>
                        {HORARIOS.map((h) => (
                          <TableCell key={h.key} className="text-center">
                            <YesNoSwitch
                              checked={a[h.key]}
                              onChange={(v) => update(a.id, h.key, v)}
                            />
                          </TableCell>
                        ))}
                        <TableCell>
                          <div className="flex flex-wrap gap-1 min-w-[140px] max-w-[200px]">
                            {a.horariosExtras.length === 0 && (
                              <span className="text-xs text-muted-foreground italic">—</span>
                            )}
                            {a.horariosExtras.map((h) => (
                              <button
                                key={h.hora}
                                type="button"
                                onClick={() =>
                                  update(
                                    a.id,
                                    "horariosExtras",
                                    a.horariosExtras.map((x) =>
                                      x.hora === h.hora ? { ...x, alimentado: !x.alimentado } : x
                                    )
                                  )
                                }
                                className="text-xs font-bold rounded-full px-2 py-0.5 border-2 transition"
                                style={{
                                  borderColor: h.alimentado ? "var(--leaf)" : "var(--border)",
                                  background: h.alimentado
                                    ? "color-mix(in oklab, var(--leaf) 20%, transparent)"
                                    : "transparent",
                                  color: h.alimentado ? "var(--leaf)" : "var(--muted-foreground)",
                                }}
                                title={h.alimentado ? "Alimentado" : "Pendente"}
                              >
                                {h.alimentado ? "✓" : "○"} {h.hora}
                              </button>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Input
                            value={a.observacoes}
                            onChange={(e) =>
                              update(a.id, "observacoes", e.target.value.slice(0, 200))
                            }
                            className="min-w-[180px] border"
                            placeholder="Anotações..."
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>
          </section>
        ))}

        {grupos.length === 0 && (
          <Card className="p-10 text-center text-muted-foreground">
            Nenhum animal encontrado 🐾
          </Card>
        )}
      </main>
      <Toaster richColors position="top-center" />
    </div>
  );
}

function StatCard({
  label,
  value,
  emoji,
  color,
}: {
  label: string;
  value: number;
  emoji: string;
  color: string;
}) {
  return (
    <Card className="p-4 border-2 transition hover:scale-[1.02]" style={{ borderColor: color }}>
      <div className="flex items-center gap-3">
        <div className="text-3xl">{emoji}</div>
        <div>
          <div className="text-xs uppercase tracking-wide text-muted-foreground font-semibold">
            {label}
          </div>
          <div className="text-2xl font-extrabold" style={{ color }}>
            {value}
          </div>
        </div>
      </div>
    </Card>
  );
}

function YesNoSwitch({
  checked,
  onChange,
  danger,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  danger?: boolean;
}) {
  return (
    <div className="flex flex-col items-center gap-1">
      <Switch checked={checked} onCheckedChange={onChange} />
      <span
        className="text-xs font-bold"
        style={{
          color: checked
            ? danger
              ? "var(--berry)"
              : "var(--leaf)"
            : "var(--muted-foreground)",
        }}
      >
        {checked ? "SIM" : "NÃO"}
      </span>
    </div>
  );
}

function NovoAnimalDialog({ onAdd }: { onAdd: (a: Omit<Animal, "id">) => void }) {
  const [open, setOpen] = useState(false);
  const [nome, setNome] = useState("");
  const [especie, setEspecie] = useState("");
  const [emoji, setEmoji] = useState("🐾");
  const [habitat, setHabitat] = useState("");
  const [regiao, setRegiao] = useState<Regiao>("Tropical");
  const [acasalamento, setAcasalamento] = useState(false);
  const [doente, setDoente] = useState(false);
  const [observacoes, setObservacoes] = useState("");
  const [horariosExtras, setHorariosExtras] = useState<HorarioExtra[]>([]);
  const [novoHorario, setNovoHorario] = useState("08:00");

  const reset = () => {
    setNome("");
    setEspecie("");
    setEmoji("🐾");
    setHabitat("");
    setRegiao("Tropical");
    setAcasalamento(false);
    setDoente(false);
    setObservacoes("");
    setHorariosExtras([]);
    setNovoHorario("08:00");
  };

  const addHorario = () => {
    const h = novoHorario.trim();
    if (!/^\d{1,2}:\d{2}$/.test(h)) {
      toast.error("Horário inválido (use HH:MM)");
      return;
    }
    if (horariosExtras.some((x) => x.hora === h)) {
      toast.error("Horário já adicionado");
      return;
    }
    setHorariosExtras((p) =>
      [...p, { hora: h, alimentado: false }].sort((a, b) => a.hora.localeCompare(b.hora))
    );
  };

  const submit = () => {
    if (!nome.trim() || !especie.trim()) {
      toast.error("Preencha nome e espécie");
      return;
    }
    onAdd({
      nome: nome.trim().slice(0, 40),
      especie: especie.trim().slice(0, 40),
      emoji: emoji.trim().slice(0, 4) || "🐾",
      habitat: habitat.trim().slice(0, 40) || regiao,
      regiao,
      doente,
      comportamentoIrregular: false,
      acasalamento,
      alimentado9h: false,
      alimentadoMeioDia: false,
      alimentadoQuatroHoras: false,
      alimentado1930: false,
      alimentado2230: false,
      horariosExtras,
      observacoes: observacoes.slice(0, 200),
    });
    reset();
    setOpen(false);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (!v) reset();
      }}
    >
      <DialogTrigger asChild>
        <Button
          className="font-semibold text-primary-foreground"
          style={{ background: "var(--gradient-jungle)" }}
        >
          ➕ Adicionar animal
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-jungle">➕ Cadastrar novo animal</DialogTitle>
          <DialogDescription>Insira os dados do novo morador do zoológico.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-3 py-2">
          {/* Emoji picker */}
          <div className="col-span-2">
            <Label>Ícone do animal</Label>
            <div className="flex items-center gap-3 mt-1">
              <div
                className="text-4xl rounded-md border-2 px-3 py-1 bg-muted/40"
                style={{ borderColor: "var(--leaf)" }}
                aria-label="Ícone selecionado"
              >
                {emoji}
              </div>
              <Input
                value={emoji}
                onChange={(e) => setEmoji(e.target.value)}
                maxLength={4}
                className="max-w-[120px]"
                placeholder="🐾"
              />
            </div>
            <ScrollArea className="h-32 mt-2 rounded-md border p-2">
              <div className="grid grid-cols-10 gap-1">
                {EMOJI_ANIMAIS.map((e, i) => (
                  <button
                    key={`${e}-${i}`}
                    type="button"
                    onClick={() => setEmoji(e)}
                    className={`text-2xl rounded hover:bg-muted transition ${
                      emoji === e ? "ring-2 bg-muted" : ""
                    }`}
                    style={emoji === e ? { boxShadow: "0 0 0 2px var(--leaf)" } : undefined}
                  >
                    {e}
                  </button>
                ))}
              </div>
            </ScrollArea>
          </div>

          <div className="col-span-1">
            <Label>Nome *</Label>
            <Input value={nome} onChange={(e) => setNome(e.target.value)} maxLength={40} />
          </div>
          <div className="col-span-1">
            <Label>Espécie *</Label>
            <Input value={especie} onChange={(e) => setEspecie(e.target.value)} maxLength={40} />
          </div>
          <div className="col-span-2">
            <Label>Habitat</Label>
            <Input value={habitat} onChange={(e) => setHabitat(e.target.value)} maxLength={40} />
          </div>
          <div className="col-span-2">
            <Label>Região</Label>
            <Select value={regiao} onValueChange={(v) => setRegiao(v as Regiao)}>
              <SelectTrigger className="border-2">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {REGIOES.map((r) => (
                  <SelectItem key={r.nome} value={r.nome}>
                    {r.emoji} {r.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Horários personalizados */}
          <div
            className="col-span-2 rounded-md border-2 p-3 space-y-2"
            style={{ borderColor: "var(--sun)" }}
          >
            <Label className="font-bold">🍽️ Horários extras de alimentação</Label>
            <p className="text-xs text-muted-foreground">
              Adicione horários personalizados em que este animal pode comer (além dos turnos
              padrão).
            </p>
            <div className="flex gap-2 items-center">
              <Input
                type="time"
                value={novoHorario}
                onChange={(e) => setNovoHorario(e.target.value)}
                className="max-w-[140px] border-2"
              />
              <Button
                type="button"
                onClick={addHorario}
                variant="outline"
                className="font-semibold"
              >
                ➕ Adicionar horário
              </Button>
            </div>
            {horariosExtras.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {horariosExtras.map((h) => (
                  <Badge
                    key={h.hora}
                    variant="secondary"
                    className="flex items-center gap-1 text-sm py-1 px-2"
                  >
                    🕒 {h.hora}
                    <button
                      type="button"
                      onClick={() =>
                        setHorariosExtras((p) => p.filter((x) => x.hora !== h.hora))
                      }
                      className="ml-1 text-destructive hover:opacity-70"
                      aria-label={`Remover ${h.hora}`}
                    >
                      ✕
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <div className="col-span-2 flex items-center justify-between rounded-md border p-3">
            <div>
              <Label className="font-bold">💞 Em época de acasalamento?</Label>
              <p className="text-xs text-muted-foreground">Marque se está no período reprodutivo.</p>
            </div>
            <YesNoSwitch checked={acasalamento} onChange={setAcasalamento} />
          </div>
          <div className="col-span-2 flex items-center justify-between rounded-md border p-3">
            <div>
              <Label className="font-bold">🤒 Doente?</Label>
              <p className="text-xs text-muted-foreground">Marque se necessita atenção veterinária.</p>
            </div>
            <YesNoSwitch checked={doente} onChange={setDoente} danger />
          </div>
          <div className="col-span-2">
            <Label>Observações</Label>
            <Input
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              maxLength={200}
              placeholder="Anotações iniciais..."
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button
            onClick={submit}
            className="font-semibold text-primary-foreground"
            style={{ background: "var(--gradient-nature)" }}
          >
            ➕ Cadastrar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function HistoricoSheet({ historico }: { historico: LogEntry[] }) {
  const fmt = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="secondary" className="font-semibold">
          📜 Histórico ({historico.length})
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="text-jungle">📜 Histórico de modificações</SheetTitle>
          <SheetDescription>
            Quem alterou o quê — registros mais recentes no topo.
          </SheetDescription>
        </SheetHeader>
        <ScrollArea className="h-[calc(100vh-8rem)] mt-4 pr-3">
          <ul className="space-y-3">
            {historico.length === 0 && (
              <li className="text-sm text-muted-foreground text-center py-10">
                Nenhuma modificação ainda 🌱
              </li>
            )}
            {historico.map((h) => (
              <li
                key={h.id}
                className="border-l-4 pl-3 py-2 rounded-r-md bg-muted/40"
                style={{ borderColor: "var(--leaf)" }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm text-jungle">{h.cuidador}</span>
                  <span className="text-[10px] text-muted-foreground">{fmt(h.timestamp)}</span>
                </div>
                <div className="text-sm mt-0.5">
                  alterou <span className="font-semibold">{FIELD_LABELS[h.campo] ?? h.campo}</span>{" "}
                  de <span className="font-semibold">{h.animal}</span> →{" "}
                  <span
                    className="font-bold"
                    style={{
                      color:
                        h.valor === "SIM"
                          ? "var(--berry)"
                          : h.valor === "NÃO"
                          ? "var(--muted-foreground)"
                          : "var(--jungle)",
                    }}
                  >
                    {h.valor}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
