"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { BudgetPeriod, Category, Movement, MovementType, ToastMessage } from "@/types/ledger";

const STORAGE_KEY = "folio_01_movements_v1";
const BUDGET_KEY = "folio_01_budget_v1";
const BUDGET_PERIOD_KEY = "folio_01_budget_period_v1";

const CATEGORIES: readonly Category[] = [
    "Alimentos",
    "Transporte",
    "Copias",
    "Materiales escolares",
    "Beca / Ingreso",
    "Otro",
];

interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

function parseSavedMovements(raw: string): Movement[] {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
        throw new TypeError("Los movimientos guardados no tienen un formato válido.");
    }

    const migrationTimestamp = Date.now();
    return parsed.map((item): Movement => {
        const category = isRecord(item)
            ? CATEGORIES.find((candidate) => candidate === item.category)
            : undefined;

        if (
            !isRecord(item) ||
            typeof item.id !== "string" ||
            typeof item.folio !== "string" ||
            typeof item.concept !== "string" ||
            typeof item.amount !== "number" ||
            !Number.isFinite(item.amount) ||
            item.amount <= 0 ||
            (item.type !== "income" && item.type !== "expense") ||
            !category ||
            typeof item.createdAt !== "string"
        ) {
            throw new TypeError("Se encontró un movimiento guardado con datos inválidos.");
        }

        return {
            id: item.id,
            folio: item.folio,
            concept: item.concept,
            amount: item.amount,
            type: item.type,
            category,
            createdAt: item.createdAt,
            createdAtTimestamp:
                typeof item.createdAtTimestamp === "number" &&
                    Number.isFinite(item.createdAtTimestamp)
                    ? item.createdAtTimestamp
                    : migrationTimestamp,
        };
    });
}

function getPeriodBounds(period: BudgetPeriod, date: Date) {
    if (period === "weekly") {
        const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
        const daysSinceMonday = (start.getDay() + 6) % 7;
        start.setDate(start.getDate() - daysSinceMonday);
        const end = new Date(start);
        end.setDate(end.getDate() + 7);
        return { start: start.getTime(), end: end.getTime() };
    }

    return {
        start: new Date(date.getFullYear(), date.getMonth(), 1).getTime(),
        end: new Date(date.getFullYear(), date.getMonth() + 1, 1).getTime(),
    };
}

export function useLedgerPWA() {
    const [movements, setMovements] = useState<Movement[]>([]);
    const [budget, setBudget] = useState<number>(2000);
    const [budgetPeriod, setBudgetPeriod] = useState<BudgetPeriod>("monthly");
    const [hydrated, setHydrated] = useState(false);
    const [periodDate, setPeriodDate] = useState(() => new Date());

    const [isOnline, setIsOnline] = useState<boolean>(true);
    const [notifPermission, setNotifPermission] = useState<NotificationPermission>("default");
    const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
    const [toasts, setToasts] = useState<ToastMessage[]>([]);

    const alertedPeriodRef = useRef<string | null>(null);

    useEffect(() => {
        try {
            const savedMovements = localStorage.getItem(STORAGE_KEY);
            const savedBudget = localStorage.getItem(BUDGET_KEY);
            const savedPeriod = localStorage.getItem(BUDGET_PERIOD_KEY);

            if (savedMovements) setMovements(parseSavedMovements(savedMovements));
            if (savedBudget) {
                const parsedBudget = Number(savedBudget);
                if (Number.isFinite(parsedBudget) && parsedBudget > 0) setBudget(parsedBudget);
            }
            if (savedPeriod === "weekly" || savedPeriod === "monthly") {
                setBudgetPeriod(savedPeriod);
            }
        } catch (error) {
            console.error("Error leyendo los datos locales:", error);
        }
        setHydrated(true);

        setIsOnline(navigator.onLine);
        const goOnline = () => setIsOnline(true);
        const goOffline = () => setIsOnline(false);

        window.addEventListener("online", goOnline);
        window.addEventListener("offline", goOffline);

        if ("Notification" in window) {
            setNotifPermission(Notification.permission);
        }

        const handleBeforeInstall = (e: Event) => {
            e.preventDefault();
            setInstallPrompt(e as BeforeInstallPromptEvent);
        };
        window.addEventListener("beforeinstallprompt", handleBeforeInstall);

        return () => {
            window.removeEventListener("online", goOnline);
            window.removeEventListener("offline", goOffline);
            window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
        };
    }, []);

    useEffect(() => {
        const now = Date.now();
        const today = new Date(now);
        const midnight = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
        const timer = window.setTimeout(
            () => setPeriodDate(new Date()),
            midnight.getTime() - now
        );
        return () => window.clearTimeout(timer);
    }, [periodDate]);

    useEffect(() => {
        if (!hydrated) return;
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(movements));
        } catch (error) {
            console.error("Error guardando los movimientos:", error);
        }
    }, [movements, hydrated]);

    useEffect(() => {
        if (!hydrated) return;
        try {
            localStorage.setItem(BUDGET_KEY, String(budget));
        } catch (error) {
            console.error("Error guardando el presupuesto:", error);
        }
    }, [budget, hydrated]);

    useEffect(() => {
        if (!hydrated) return;
        try {
            localStorage.setItem(BUDGET_PERIOD_KEY, budgetPeriod);
        } catch (error) {
            console.error("Error guardando el periodo del presupuesto:", error);
        }
    }, [budgetPeriod, hydrated]);

    const pushToast = useCallback(
        (title: string, detail: string, variant: ToastMessage["variant"]) => {
            const id = crypto.randomUUID();
            setToasts((prev) => [...prev, { id, title, detail, variant }]);
            setTimeout(() => {
                setToasts((prev) => prev.filter((t) => t.id !== id));
            }, 3000);
        },
        []
    );

    const triggerNative80Alert = useCallback(
        async (
            pct: number,
            periodExpenses: number,
            limit: number,
            periodLabel: string
        ): Promise<boolean> => {
            if (!("Notification" in window) || Notification.permission !== "granted") {
                return false;
            }

            if (!("serviceWorker" in navigator)) {
                pushToast("Alerta no disponible", "Este navegador no ofrece Service Worker", "warning");
                return false;
            }

            const title = `Presupuesto ${periodLabel} al ${pct.toFixed(0)}%`;
            const options: NotificationOptions = {
                body: `Has gastado $${periodExpenses.toFixed(2)} de tu límite de $${limit.toFixed(2)} MXN.`,
                icon: "/icons/icon-192x192.png",
                tag: "budget-threshold-80",
            };

            try {
                const registration = await navigator.serviceWorker.ready;
                if (!registration.active) {
                    throw new Error("No hay un Service Worker activo para enviar la alerta.");
                }

                const channel = new MessageChannel();
                const notificationSent = await new Promise<boolean>((resolve) => {
                    const timeout = window.setTimeout(() => {
                        channel.port1.close();
                        resolve(false);
                    }, 5000);

                    channel.port1.onmessage = (event: MessageEvent<{ ok: boolean }>) => {
                        window.clearTimeout(timeout);
                        channel.port1.close();
                        resolve(event.data.ok);
                    };
                    channel.port1.onmessageerror = () => {
                        window.clearTimeout(timeout);
                        channel.port1.close();
                        resolve(false);
                    };

                    registration.active?.postMessage(
                        {
                            type: "BUDGET_THRESHOLD_NOTIFICATION",
                            title,
                            options,
                        },
                        [channel.port2]
                    );
                });

                if (!notificationSent) {
                    throw new Error("El Service Worker no confirmó el envío de la notificación.");
                }
                return notificationSent;
            } catch (error) {
                console.error("Error mostrando la alerta de presupuesto:", error);
                pushToast("No se pudo enviar la alerta", "Verifica el Service Worker del dispositivo", "warning");
                return false;
            }
        },
        [pushToast]
    );

    const totalIncome = movements
        .filter((m) => m.type === "income")
        .reduce((acc, m) => acc + m.amount, 0);

    const allTimeExpenses = movements
        .filter((m) => m.type === "expense")
        .reduce((acc, m) => acc + m.amount, 0);

    const bounds = getPeriodBounds(budgetPeriod, periodDate);
    const totalExpenses = movements
        .filter(
            (m) =>
                m.type === "expense" &&
                m.createdAtTimestamp >= bounds.start &&
                m.createdAtTimestamp < bounds.end
        )
        .reduce((acc, m) => acc + m.amount, 0);

    const availableBalance = totalIncome - allTimeExpenses;
    const budgetPercentage = budget > 0 ? (totalExpenses / budget) * 100 : 0;
    const alertPeriodKey = `${budgetPeriod}:${bounds.start}`;

    useEffect(() => {
        if (!hydrated) return;
        if (budgetPercentage < 80) {
            alertedPeriodRef.current = null;
            return;
        }
        if (
            notifPermission !== "granted" ||
            alertedPeriodRef.current === alertPeriodKey
        ) {
            return;
        }

        alertedPeriodRef.current = alertPeriodKey;
        void triggerNative80Alert(
            budgetPercentage,
            totalExpenses,
            budget,
            budgetPeriod === "weekly" ? "semanal" : "mensual"
        ).then((sent) => {
            if (!sent && alertedPeriodRef.current === alertPeriodKey) {
                alertedPeriodRef.current = null;
            }
        });
    }, [
        budget,
        budgetPeriod,
        budgetPercentage,
        hydrated,
        notifPermission,
        totalExpenses,
        alertPeriodKey,
        triggerNative80Alert,
    ]);

    const addMovement = (concept: string, amount: number, type: MovementType, category: Category) => {
        const highestNumber = movements.reduce((highest, movement) => {
            const number = Number(movement.folio.match(/^AS-(\d+)$/)?.[1] ?? 0);
            return Math.max(highest, number);
        }, 0);
        const nextNumber = String(highestNumber + 1).padStart(3, "0");
        const now = new Date();
        const newItem: Movement = {
            id: crypto.randomUUID(),
            folio: `AS-${nextNumber}`,
            concept: concept.trim(),
            amount,
            type,
            category,
            createdAt: now.toLocaleDateString("es-MX", {
                day: "2-digit",
                month: "short",
                hour: "2-digit",
                minute: "2-digit",
            }),
            createdAtTimestamp: now.getTime(),
        };

        setMovements((prev) => [newItem, ...prev]);

        if (type === "income") {
            pushToast("Ingreso registrado", `+$${amount.toFixed(2)} · ${concept}`, "positive");
        } else {
            pushToast("Gasto asentado", `-$${amount.toFixed(2)} · ${concept}`, "warning");
        }
    };

    const updateMovement = (
        id: string,
        concept: string,
        amount: number,
        type: MovementType,
        category: Category
    ) => {
        const target = movements.find((movement) => movement.id === id);
        if (!target) return;

        setMovements((prev) =>
            prev.map((movement) =>
                movement.id === id
                    ? { ...movement, concept: concept.trim(), amount, type, category }
                    : movement
            )
        );
        pushToast("movimiento actualizado", `${target.folio} · ${concept.trim()}`, "positive");
    };

    const deleteMovement = (id: string) => {
        const target = movements.find((m) => m.id === id);
        setMovements((prev) => prev.filter((m) => m.id !== id));
        if (target) {
            pushToast("movimiento eliminado", `${target.folio} · ${target.concept}`, "danger");
        }
    };

    const updateBudget = (newBudget: number) => {
        if (newBudget <= 0) return;
        setBudget(newBudget);
        pushToast("Presupuesto actualizado", `Nuevo límite: $${newBudget.toFixed(2)} MXN`, "positive");
    };

    const updateBudgetPeriod = (period: BudgetPeriod) => {
        if (period === budgetPeriod) return;
        setBudgetPeriod(period);
        pushToast(
            "Periodo actualizado",
            `El presupuesto ahora es ${period === "weekly" ? "semanal" : "mensual"}`,
            "positive"
        );
    };

    const requestNotificationPermission = async () => {
        if (!("Notification" in window)) {
            pushToast("No soportado", "Este navegador no soporta Notification API", "warning");
            return;
        }
        try {
            const permission = await Notification.requestPermission();
            setNotifPermission(permission);
            if (permission === "granted") {
                pushToast("Alertas activadas", "Recibirás aviso al llegar al 80% del límite", "positive");
            } else {
                pushToast("Permiso denegado", "La app seguirá funcionando sin bloqueo", "warning");
            }
        } catch {
            pushToast("Aviso", "No se pudo solicitar el permiso de notificación", "warning");
        }
    };

    const triggerInstall = async () => {
        if (!installPrompt) return;
        try {
            await installPrompt.prompt();
            const { outcome } = await installPrompt.userChoice;
            if (outcome === "accepted") {
                setInstallPrompt(null);
                pushToast("App instalada", "FOLIO // 01 lista en tu dispositivo", "positive");
            }
        } catch (error) {
            console.error("Error iniciando la instalación de la PWA:", error);
            pushToast("No se pudo instalar", "Intenta de nuevo desde el navegador", "warning");
        }
    };

    return {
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
        deleteMovement,
        updateBudget,
        updateBudgetPeriod,
        updateMovement,
        requestNotificationPermission,
        triggerInstall,
    };
}