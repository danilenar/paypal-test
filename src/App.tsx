import { useState, useEffect } from "react";
import "./App.css";

interface Transaction {
  amount: number;
  description: string;
  id: number;
}

function App() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("http://localhost:3000/transactions")
      .then((res) => {
        if (!res.ok) throw new Error("GET failed");
        return res.json();
      })
      .then((list: Transaction[]) => setTransactions(list))
      .catch(console.error);
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const formEl = e.currentTarget;
    const formData = new FormData(formEl);

    const amount = Number(formData.get("amount"));
    const description = String(formData.get("description") ?? "").trim();

    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Amount must be a positive number");
      return;
    }
    if (description.length < 3) {
      setError("Description must be at least 3 characters");
      return;
    }

    const optimistic = { id: Date.now(), amount, description };
    setTransactions((txs) => [...txs, optimistic]);

    try {
      setLoading(true);
      const res = await fetch("http://localhost:3000/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(optimistic),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Request failed");

      setTransactions((txs) =>
        txs.map((t) => (t.id === optimistic.id ? data : t)),
      );
      formEl.reset();
    } catch (err: any) {
      setError(err?.message || "Something went wrong");
      setTransactions((txs) => txs.filter((t) => t.id !== optimistic.id));
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <li>
        {transactions.map((tx) => (
          <ul key={tx.id}>
            amount: {tx.amount} description: {tx.description}
          </ul>
        ))}
      </li>
      <form onSubmit={handleSubmit}>
        <label>amount</label>
        <input type="number" name="amount"></input>
        <label>description</label>
        <input type="text" name="description"></input>
        {error && <p style={{ color: "red" }}>{error}</p>}
        <button type="submit" disabled={loading}>
          {loading ? "Saving..." : "Save"}
        </button>
      </form>
    </>
  );
}

export default App;
