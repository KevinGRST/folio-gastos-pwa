"use client";

import { useState } from "react";
import {
    Wallet,
    TrendingUp,
    TrendingDown,
    BarChart2,
    Plus,
    Wifi,
    WifiOff,
    Bell,
    Download,
    SlidersHorizontal,
    Trash2,
    Pencil,
    Check,
} from "lucide-react";
import { useLedgerPWA } from "@/hooks/useLedgerPWA";
import type { BudgetPeriod, Category, Movement, MovementType } from "@/types/ledger";

const CATEGORIES: Category[] = [
    "Alimentos",
    "Transporte",
    "Copias",
    "Materiales escolares",
    "Beca / Ingreso",
    "Otro",
];

export default function FolioLedgerPage() {
    const {
        movements,
        budget,
        budgetPeriod,
        hydrated,
        isOnline,
        notifPermission,
        installPrompt,
        toasts,
        totalIncome,
        totalExpenses,
        availableBalance,
        budgetPercentage,
        addMovement,
        updateMovement,
        deleteMovement,
        updateBudget,
        updateBudgetPeriod,
        requestNotificationPermission,
        triggerInstall,
    } = useLedgerPWA();

    const [concept, setConcept] = useState("");
    const [amount, setAmount] = useState("");
    const [type, setType] = useState<MovementType>("expense");
    const [category, setCategory] = useState<Category>("Alimentos");
    const [filter, setFilter] = useState<"all" | MovementType>("all");
    const [editingBudget, setEditingBudget] = useState(false);
    const [budgetInput, setBudgetInput] = useState(String(budget));
    const [editingMovementId, setEditingMovementId] = useState<string | null>(null);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const numericAmount = parseFloat(amount);
        if (!concept.trim() || isNaN(numericAmount) || numericAmount <= 0) return;

        if (editingMovementId) {
            updateMovement(editingMovementId, concept, numericAmount, type, category);
        } else {
            addMovement(concept, numericAmount, type, category);
        }
        setConcept("");
        setAmount("");
        setEditingMovementId(null);
    };

    const handleBudgetSave = (e: React.FormEvent) => {
        e.preventDefault();
        const val = parseFloat(budgetInput);
        if (!isNaN(val) && val > 0) {
            updateBudget(val);
            setEditingBudget(false);
        }
    };

    const filteredMovements =
        filter === "all" ? movements : movements.filter((m) => m.type === filter);
    const editingMovement = movements.find((movement) => movement.id === editingMovementId);

    const startEditingMovement = (movement: Movement) => {
        setEditingMovementId(movement.id);
        setConcept(movement.concept);
        setAmount(String(movement.amount));
        setType(movement.type);
        setCategory(movement.category);
    };

    const cancelMovementEdit = () => {
        setEditingMovementId(null);
        setConcept("");
        setAmount("");
    };

    const handleDeleteMovement = (id: string) => {
        deleteMovement(id);
        if (editingMovementId === id) cancelMovementEdit();
    };

    const periodLabel = budgetPeriod === "weekly" ? "semanal" : "mensual";

    const barColor =
        budgetPercentage >= 100
            ? "bg-[#EF4444]"
            : budgetPercentage >= 80
                ? "bg-[#F59E0B]"
                : "bg-[#6366F1]";

    if (!hydrated) return <main className="min-h-screen bg-[#141414]" />;

    return (
        <main className="min-h-screen bg-[#141414] text-[#F4F4F5]">
            <div className="mx-auto max-w-4xl px-5 py-6 md:px-8 md:py-10">
                {/* CABECERA DE ESTADO */}
                <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.09] pb-5">
                    <div className="flex items-center gap-3">
                        <span className="font-mono text-xs tracking-widest text-[#A1A1AA]">
                            FOLIO // 01
                        </span>
                        <span
                            className={`inline-flex items-center gap-1.5 border px-2 py-0.5 font-mono text-[11px] ${isOnline
                                ? "border-[#22C55E]/30 text-[#22C55E]"
                                : "border-[#F59E0B]/40 text-[#F59E0B]"
                                }`}
                        >
                            {isOnline ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
                            {isOnline ? "EN LÍNEA" : "MODO OFFLINE"}
                        </span>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={requestNotificationPermission}
                            className="inline-flex items-center gap-1.5 border border-white/[0.12] px-3 py-1.5 text-xs text-[#F4F4F5] transition hover:border-[#6366F1]"
                        >
                            <Bell className="h-3.5 w-3.5 text-[#6366F1]" />
                            {notifPermission === "granted" ? "Alertas activas" : "Activar alertas"}
                        </button>

                        {installPrompt && (
                            <button
                                type="button"
                                onClick={triggerInstall}
                                className="inline-flex items-center gap-1.5 bg-[#6366F1] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#5558E3]"
                            >
                                <Download className="h-3.5 w-3.5" />
                                Instalar PWA
                            </button>
                        )}
                    </div>
                </header>

                {/* RESUMEN FINANCIERO */}
                <section className="grid grid-cols-1 border-b border-white/[0.09] py-7 md:grid-cols-3 md:divide-x md:divide-white/[0.09]">
                    <div className="pb-6 md:pb-0 md:pr-6">
                        <div className="flex items-center gap-2 text-xs text-[#A1A1AA]">
                            <Wallet className="h-3.5 w-3.5 text-[#6366F1]" />
                            <span>Saldo disponible</span>
                        </div>
                        <p className="mt-2 font-serif text-4xl tracking-tight tabular-nums md:text-5xl">
                            ${availableBalance.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
                            <span className="ml-1.5 font-mono text-xs text-[#A1A1AA]">MXN</span>
                        </p>
                    </div>

                    <div className="border-t border-white/[0.09] py-6 md:border-t-0 md:px-6 md:py-0">
                        <div className="flex items-center gap-2 text-xs text-[#A1A1AA]">
                            <TrendingUp className="h-3.5 w-3.5 text-[#22C55E]" />
                            <span>Ingresos acumulados</span>
                        </div>
                        <p className="mt-2 font-serif text-3xl text-[#22C55E] tabular-nums">
                            +${totalIncome.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
                        </p>
                    </div>

                    <div className="border-t border-white/[0.09] pt-6 md:border-t-0 md:pl-6 md:pt-0">
                        <div className="flex items-center gap-2 text-xs text-[#A1A1AA]">
                            <TrendingDown className="h-3.5 w-3.5 text-[#EF4444]" />
                            <span>Gastos del periodo {periodLabel}</span>
                        </div>
                        <p className="mt-2 font-serif text-3xl text-[#EF4444] tabular-nums">
                            -${totalExpenses.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
                        </p>
                    </div>
                </section>

                {/* BARRA DE PRESUPUESTO LÍMITE */}
                <section className="border-b border-white/[0.09] py-7">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs text-[#A1A1AA]">
                            <BarChart2 className="h-3.5 w-3.5 text-[#6366F1]" />
                            <span>Presupuesto {periodLabel}</span>
                        </div>

                        <div className="flex items-center gap-3">
                            <select
                                aria-label="Periodo del presupuesto"
                                value={budgetPeriod}
                                onChange={(e) => updateBudgetPeriod(e.target.value as BudgetPeriod)}
                                className="border border-white/[0.12] bg-[#1B1B1F] px-2 py-1 font-mono text-xs text-[#F4F4F5] focus:border-[#6366F1] focus:outline-none"
                            >
                                <option value="weekly">Semanal</option>
                                <option value="monthly">Mensual</option>
                            </select>
                            <span className="font-mono text-xs tabular-nums text-[#F4F4F5]">
                                {budgetPercentage.toFixed(1)}% de ${budget.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
                            </span>
                            <button
                                type="button"
                                onClick={() => {
                                    setBudgetInput(String(budget));
                                    setEditingBudget((v) => !v);
                                }}
                                className="inline-flex items-center gap-1 text-xs text-[#818CF8] hover:underline"
                            >
                                <SlidersHorizontal className="h-3 w-3" />
                                Ajustar límite
                            </button>
                        </div>
                    </div>

                    <div className="mt-3 h-2 w-full bg-white/[0.06]">
                        <div
                            className={`h-full transition-all duration-300 ${barColor}`}
                            style={{ width: `${Math.min(budgetPercentage, 100)}%` }}
                        />
                    </div>

                    {editingBudget && (
                        <form onSubmit={handleBudgetSave} className="mt-4 flex items-center gap-2">
                            <input
                                type="number"
                                step="0.01"
                                min="1"
                                value={budgetInput}
                                onChange={(e) => setBudgetInput(e.target.value)}
                                className="w-40 border border-white/[0.15] bg-[#1B1B1F] px-3 py-1.5 font-mono text-sm text-white focus:border-[#6366F1] focus:outline-none"
                                placeholder="2000.00"
                            />
                            <button
                                type="submit"
                                className="bg-[#6366F1] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#5558E3]"
                            >
                                Guardar límite
                            </button>
                        </form>
                    )}
                </section>

                {/* REGISTRO DE NUEVO movimiento */}
                <section className="border-b border-white/[0.09] py-7">
                    <div className="mb-4 flex items-center justify-between gap-2 text-xs uppercase tracking-wider text-[#A1A1AA]">
                        <div className="flex items-center gap-2">
                            {editingMovementId ? (
                                <Pencil className="h-3.5 w-3.5 text-[#6366F1]" />
                            ) : (
                                <Plus className="h-3.5 w-3.5 text-[#6366F1]" />
                            )}
                            <span>
                                {editingMovement
                                    ? `Editar movimiento ${editingMovement.folio}`
                                    : "Nuevo movimiento"}
                            </span>
                        </div>
                        {editingMovementId && (
                            <button
                                type="button"
                                onClick={cancelMovementEdit}
                                className="text-[#A1A1AA] hover:text-white"
                            >
                                Cancelar edición
                            </button>
                        )}
                    </div>

                    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 md:grid-cols-12">
                        <div className="flex border border-white/[0.12] md:col-span-3">
                            <button
                                type="button"
                                onClick={() => setType("expense")}
                                className={`flex-1 py-2 text-xs font-medium transition ${type === "expense" ? "bg-[#EF4444]/15 text-[#EF4444]" : "text-[#A1A1AA]"
                                    }`}
                            >
                                Gasto
                            </button>
                            <button
                                type="button"
                                onClick={() => setType("income")}
                                className={`flex-1 py-2 text-xs font-medium transition ${type === "income" ? "bg-[#22C55E]/15 text-[#22C55E]" : "text-[#A1A1AA]"
                                    }`}
                            >
                                Ingreso
                            </button>
                        </div>

                        <input
                            type="text"
                            required
                            value={concept}
                            onChange={(e) => setConcept(e.target.value)}
                            placeholder="Concepto (ej. Transporte, Copias...)"
                            className="border border-white/[0.12] bg-[#1B1B1F] px-3 py-2 text-sm text-white placeholder-[#71717A] focus:border-[#6366F1] focus:outline-none md:col-span-4"
                        />

                        <input
                            type="number"
                            step="0.01"
                            min="0.01"
                            required
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="Monto $0.00"
                            className="border border-white/[0.12] bg-[#1B1B1F] px-3 py-2 font-mono text-sm text-white placeholder-[#71717A] focus:border-[#6366F1] focus:outline-none md:col-span-2"
                        />

                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value as Category)}
                            className="border border-white/[0.12] bg-[#1B1B1F] px-2.5 py-2 text-xs text-[#F4F4F5] focus:border-[#6366F1] focus:outline-none md:col-span-2"
                        >
                            {CATEGORIES.map((cat) => (
                                <option key={cat} value={cat}>
                                    {cat}
                                </option>
                            ))}
                        </select>

                        <button
                            type="submit"
                            className="inline-flex items-center justify-center gap-1 bg-[#6366F1] px-3 py-2 text-xs font-medium text-white transition hover:bg-[#5558E3] md:col-span-1"
                            title={editingMovementId ? "Guardar cambios" : "Registrar movimiento"}
                        >
                            {editingMovementId ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                        </button>
                    </form>
                </section>

                {/* LIBRO DE MOVIMIENTOS */}
                <section className="py-7">
                    <div className="mb-4 flex items-center justify-between">
                        <span className="text-xs uppercase tracking-wider text-[#A1A1AA]">
                            movimientos registrados ({filteredMovements.length})
                        </span>

                        <div className="flex gap-1 font-mono text-xs">
                            {(["all", "expense", "income"] as const).map((tab) => (
                                <button
                                    key={tab}
                                    type="button"
                                    onClick={() => setFilter(tab)}
                                    className={`px-2.5 py-1 transition ${filter === tab
                                        ? "bg-[#6366F1] text-white"
                                        : "text-[#A1A1AA] hover:text-white"
                                        }`}
                                >
                                    {tab === "all" ? "TODOS" : tab === "expense" ? "GASTOS" : "INGRESOS"}
                                </button>
                            ))}
                        </div>
                    </div>

                    {filteredMovements.length === 0 ? (
                        <p className="border border-dashed border-white/[0.09] py-10 text-center text-xs text-[#71717A]">
                            No hay movimientos registrados todavía.
                        </p>
                    ) : (
                        <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
                            {filteredMovements.map((item) => (
                                <div
                                    key={item.id}
                                    className="flex items-center justify-between gap-4 py-3.5"
                                >
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-2.5">
                                            <span className="font-mono text-[11px] text-[#71717A]">
                                                {item.folio}
                                            </span>
                                            <p className="truncate text-sm font-medium text-[#F4F4F5]">
                                                {item.concept}
                                            </p>
                                        </div>
                                        <p className="mt-0.5 text-xs text-[#A1A1AA]">
                                            {item.category} · <span className="font-mono">{item.createdAt}</span>
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <span
                                            className={`font-mono text-sm font-medium tabular-nums ${item.type === "income" ? "text-[#22C55E]" : "text-[#EF4444]"
                                                }`}
                                        >
                                            {item.type === "income" ? "+" : "-"}$
                                            {item.amount.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
                                        </span>

                                        <button
                                            type="button"
                                            onClick={() => startEditingMovement(item)}
                                            className="text-[#71717A] transition hover:text-[#818CF8]"
                                            aria-label="Editar movimiento"
                                        >
                                            <Pencil className="h-4 w-4" />
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => handleDeleteMovement(item.id)}
                                            className="text-[#71717A] transition hover:text-[#EF4444]"
                                            aria-label="Eliminar movimiento"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>

            {/* TOASTS INTERNOS (3 SEGUNDOS) */}
            <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
                {toasts.map((t) => {
                    const borderStyle =
                        t.variant === "positive"
                            ? "border-[#22C55E]/50 text-[#22C55E]"
                            : t.variant === "warning"
                                ? "border-[#F59E0B]/50 text-[#F59E0B]"
                                : "border-[#EF4444]/50 text-[#EF4444]";

                    return (
                        <div
                            key={t.id}
                            className={`border bg-[#1B1B1F] px-4 py-2.5 shadow-lg ${borderStyle}`}
                        >
                            <p className="text-xs font-semibold">{t.title}</p>
                            <p className="font-mono text-[11px] text-[#D4D4D8]">{t.detail}</p>
                        </div>
                    );
                })}
            </div>
        </main>
    );
}