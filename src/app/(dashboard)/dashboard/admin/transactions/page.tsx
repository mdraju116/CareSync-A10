import { AdminTransactions } from "@/features/admin/admin-transactions";

export default function AdminTransactionsPage() {
  return <div className="space-y-6">
    <div><p className="text-sm text-muted-foreground">Administrator workspace</p><h1 className="mt-1 text-2xl font-semibold tracking-tight">Transactions</h1></div>
    <AdminTransactions />
  </div>;
}
