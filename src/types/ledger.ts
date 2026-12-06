export type MovementType = "income" | "expense";
export type BudgetPeriod = "weekly" | "monthly";

export type Category =
    | "Alimentos"
    | "Transporte"
    | "Copias"
    | "Materiales escolares"
    | "Beca / Ingreso"
    | "Otro";

export interface Movement {
    id: string;
    folio: string;
    concept: string;
    amount: number;
    type: MovementType;
    category: Category;
    createdAt: string;
    createdAtTimestamp: number;
}

export interface ToastMessage {
    id: string;
    title: string;
    detail: string;
    variant: "positive" | "warning" | "danger";
}