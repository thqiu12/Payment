"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { mockPayments, mockReceipts, mockSchools } from "./mockData";

const STORAGE_KEY = "ryugaku_pay_state_v2";
import type {
  Payment,
  PaymentCategory,
  PaymentMethodCode,
  PaymentStatus,
  Receipt,
  ReceivingAccount,
  School,
  SchoolBranch,
} from "./types";

interface StoreState {
  schools: School[];
  payments: Payment[];
  receipts: Receipt[];
}

export interface CreateDirectPaymentInput {
  schoolCode: string;
  branchId?: string;
  amount: number;
  category: PaymentCategory;
  payerName: string;
  studentNumber?: string;
  contact?: string;
  note?: string;
  method: PaymentMethodCode;
}

interface StoreApi {
  state: StoreState;
  getSchoolByCode: (code: string) => School | undefined;
  getSchoolById: (id: string) => School | undefined;
  getPayment: (id: string) => Payment | undefined;
  getReceipt: (id: string) => Receipt | undefined;
  getReceiptByPayment: (paymentId: string) => Receipt | undefined;
  paymentsForSchool: (schoolId: string) => Payment[];
  createDirectPayment: (
    input: CreateDirectPaymentInput,
  ) => { paymentId: string };
  completePayment: (paymentId: string, status: PaymentStatus) => void;
  // Admin helpers
  updateSchool: (id: string, partial: Partial<School>) => void;
  upsertReceivingAccount: (account: ReceivingAccount) => void;
  deleteReceivingAccount: (id: string) => void;
  upsertBranch: (schoolId: string, branch: SchoolBranch) => void;
  deleteBranch: (schoolId: string, branchId: string) => void;
  /** Reset all schools / payments / receipts to seed data. Useful for demo. */
  resetDemo: () => void;
}

const StoreContext = createContext<StoreApi | null>(null);

const initial: StoreState = {
  schools: mockSchools,
  payments: mockPayments,
  receipts: mockReceipts,
};

const rid = (prefix: string) =>
  `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

const seq = () => String(Math.floor(1000 + Math.random() * 9000));

function persist(state: StoreState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setStateRaw] = useState<StoreState>(initial);

  // Hydrate from localStorage once on mount. Server-rendered HTML always
  // matches `initial`, then the client transitions to the persisted state.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StoreState;
        if (parsed && Array.isArray(parsed.schools)) {
          setStateRaw(parsed);
        }
      }
    } catch {}
  }, []);

  // setState wrapper that persists every mutation.
  const setState = useCallback(
    (updater: StoreState | ((prev: StoreState) => StoreState)) => {
      setStateRaw((prev) => {
        const next =
          typeof updater === "function"
            ? (updater as (p: StoreState) => StoreState)(prev)
            : updater;
        persist(next);
        return next;
      });
    },
    [],
  );

  const getSchoolByCode = useCallback(
    (code: string) => state.schools.find((s) => s.code === code),
    [state.schools],
  );
  const getSchoolById = useCallback(
    (id: string) => state.schools.find((s) => s.id === id),
    [state.schools],
  );
  const getPayment = useCallback(
    (id: string) => state.payments.find((p) => p.id === id),
    [state.payments],
  );
  const getReceipt = useCallback(
    (id: string) => state.receipts.find((r) => r.id === id),
    [state.receipts],
  );
  const getReceiptByPayment = useCallback(
    (pid: string) => state.receipts.find((r) => r.paymentId === pid),
    [state.receipts],
  );
  const paymentsForSchool = useCallback(
    (schoolId: string) =>
      state.payments
        .filter((p) => p.schoolId === schoolId)
        .slice()
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [state.payments],
  );

  const createDirectPayment = useCallback(
    (input: CreateDirectPaymentInput) => {
      const school = state.schools.find((s) => s.code === input.schoolCode);
      if (!school) throw new Error(`Unknown school code: ${input.schoolCode}`);
      const account = school.receivingAccounts.find(
        (a) => a.method === input.method && a.enabled,
      );
      const paymentId = rid("pay");
      const now = new Date().toISOString();
      const payment: Payment = {
        id: paymentId,
        paymentNumber: `PAY-${new Date().getFullYear()}-${seq()}`,
        schoolId: school.id,
        branchId: input.branchId,
        amount: input.amount,
        currency: "JPY",
        category: input.category,
        payerName: input.payerName.trim(),
        studentNumber: input.studentNumber?.trim() || undefined,
        contact: input.contact?.trim() || undefined,
        note: input.note?.trim() || undefined,
        method: input.method,
        status:
          input.method === "jp_bank_transfer"
            ? "awaiting_school_confirmation"
            : "processing",
        providerName: "mock",
        providerSessionId: rid("sess"),
        receivingAccountId: account?.id,
        createdAt: now,
      };
      setState((s) => ({ ...s, payments: [payment, ...s.payments] }));
      return { paymentId };
    },
    [state.schools],
  );

  const completePayment = useCallback(
    (paymentId: string, status: PaymentStatus) => {
      setState((s) => {
        const p = s.payments.find((x) => x.id === paymentId);
        if (!p) return s;
        const now = new Date().toISOString();
        let receipts = s.receipts;
        if (status === "succeeded") {
          const newReceipt: Receipt = {
            id: rid("rcpt"),
            receiptNumber: `RCPT-${new Date().getFullYear()}-${seq()}`,
            paymentId: p.id,
            schoolId: p.schoolId,
            branchId: p.branchId,
            amount: p.amount,
            currency: "JPY",
            category: p.category,
            payerName: p.payerName,
            studentNumber: p.studentNumber,
            note: p.note,
            method: p.method,
            paidAt: now,
          };
          receipts = [newReceipt, ...s.receipts];
        }
        return {
          ...s,
          receipts,
          payments: s.payments.map((x) =>
            x.id === paymentId
              ? {
                  ...x,
                  status,
                  completedAt: status === "succeeded" ? now : x.completedAt,
                  providerTransactionId:
                    status === "succeeded"
                      ? rid("txn")
                      : x.providerTransactionId,
                }
              : x,
          ),
        };
      });
    },
    [],
  );

  const updateSchool = useCallback(
    (id: string, partial: Partial<School>) => {
      setState((s) => ({
        ...s,
        schools: s.schools.map((sch) =>
          sch.id === id ? { ...sch, ...partial } : sch,
        ),
      }));
    },
    [],
  );

  const upsertReceivingAccount = useCallback((account: ReceivingAccount) => {
    setState((s) => ({
      ...s,
      schools: s.schools.map((sch) => {
        if (sch.id !== account.schoolId) return sch;
        const exists = sch.receivingAccounts.some((a) => a.id === account.id);
        return {
          ...sch,
          receivingAccounts: exists
            ? sch.receivingAccounts.map((a) =>
                a.id === account.id ? account : a,
              )
            : [...sch.receivingAccounts, account],
        };
      }),
    }));
  }, []);

  const deleteReceivingAccount = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      schools: s.schools.map((sch) => ({
        ...sch,
        receivingAccounts: sch.receivingAccounts.filter((a) => a.id !== id),
      })),
    }));
  }, []);

  const upsertBranch = useCallback(
    (schoolId: string, branch: SchoolBranch) => {
      setState((s) => ({
        ...s,
        schools: s.schools.map((sch) => {
          if (sch.id !== schoolId) return sch;
          const exists = sch.branches.some((b) => b.id === branch.id);
          return {
            ...sch,
            branches: exists
              ? sch.branches.map((b) => (b.id === branch.id ? branch : b))
              : [...sch.branches, branch],
          };
        }),
      }));
    },
    [],
  );

  const resetDemo = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {}
    setStateRaw(initial);
  }, []);

  const deleteBranch = useCallback((schoolId: string, branchId: string) => {
    setState((s) => ({
      ...s,
      schools: s.schools.map((sch) =>
        sch.id === schoolId
          ? { ...sch, branches: sch.branches.filter((b) => b.id !== branchId) }
          : sch,
      ),
    }));
  }, []);

  const api = useMemo<StoreApi>(
    () => ({
      state,
      getSchoolByCode,
      getSchoolById,
      getPayment,
      getReceipt,
      getReceiptByPayment,
      paymentsForSchool,
      createDirectPayment,
      completePayment,
      updateSchool,
      upsertReceivingAccount,
      deleteReceivingAccount,
      upsertBranch,
      deleteBranch,
      resetDemo,
    }),
    [
      state,
      getSchoolByCode,
      getSchoolById,
      getPayment,
      getReceipt,
      getReceiptByPayment,
      paymentsForSchool,
      createDirectPayment,
      completePayment,
      updateSchool,
      upsertReceivingAccount,
      deleteReceivingAccount,
      upsertBranch,
      deleteBranch,
      resetDemo,
    ],
  );

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
