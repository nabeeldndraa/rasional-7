"use client";

import {
  Check,
  LoaderCircle,
  Plus,
  RefreshCcw,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { usePlanningStorage } from "@/hooks/use-planning-storage";
import { useRecommendationSource } from "@/hooks/use-recommendation-source";
import {
  addManualShoppingItem,
  buildShoppingList,
  getShoppingSummary,
  removeShoppingItem,
  syncShoppingList,
  updateShoppingItem,
} from "@/lib/shopping-engine";
import type { ShoppingListItem } from "@/types/planning";

const currencyFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const manualCategories = [
  ["makanan-pokok", "Makanan pokok"],
  ["protein-hewani", "Protein hewani"],
  ["protein-nabati", "Protein nabati"],
  ["sayuran", "Sayuran"],
  ["buah-buahan", "Buah-buahan"],
  ["bahan-tambahan", "Bahan tambahan"],
  ["manual", "Kategori manual"],
] as const;

export function ShoppingListExperience() {
  const planning = usePlanningStorage();
  const source = useRecommendationSource();
  const [isSyncing, setIsSyncing] = useState(false);
  const [manualName, setManualName] = useState("");
  const [manualQuantity, setManualQuantity] = useState("1");
  const [manualPrice, setManualPrice] = useState("0");
  const [manualCategory, setManualCategory] =
    useState<ShoppingListItem["category"]>("manual");
  const [manualNote, setManualNote] = useState("");

  const plan = planning.data.mealPlan;
  const shopping = planning.data.shoppingList;
  const summary = getShoppingSummary(
    shopping ?? {
      items: [],
      sourceFingerprint: null,
      sourcePlanUpdatedAt: null,
      needsSync: false,
      updatedAt: "",
    },
  );
  const needsSync =
    plan !== null &&
    shopping !== null &&
    (shopping.needsSync ||
      shopping.sourcePlanUpdatedAt !== plan.updatedAt);
  const staleSource =
    plan !== null &&
    plan.sourceFingerprint !== null &&
    plan.sourceFingerprint !== source.fingerprint;

  function saveShopping(next: NonNullable<typeof shopping>) {
    planning.saveSection("shoppingList", next);
  }

  function handleGenerate() {
    if (!plan) return;
    const next = buildShoppingList(plan, shopping);
    saveShopping(next);
  }

  function handleSync() {
    if (!plan || !shopping) return;
    const purchasedCount = shopping.items.filter(
      (item) => item.purchased,
    ).length;
    if (
      purchasedCount > 0 &&
      !window.confirm(
        "Sinkronisasi akan memperbarui jumlah kebutuhan. Status barang yang masih cocok akan dipertahankan. Lanjutkan?",
      )
    ) {
      return;
    }
    setIsSyncing(true);
    window.setTimeout(() => {
      saveShopping(syncShoppingList(plan, shopping));
      setIsSyncing(false);
    }, 180);
  }

  function handleAddManual() {
    if (!shopping || !manualName.trim()) return;
    const next = addManualShoppingItem(shopping, {
      name: manualName.trim(),
      category: manualCategory,
      quantity: Math.max(0.1, Number(manualQuantity) || 1),
      unit: "unit",
      pricePerUnit: Math.max(0, Number(manualPrice) || 0),
      purchased: false,
      note: manualNote.trim() || undefined,
    });
    saveShopping(next);
    setManualName("");
    setManualQuantity("1");
    setManualPrice("0");
    setManualNote("");
  }

  if (!planning.isReady || !source.isReady) {
    return (
      <div className="grid min-h-[60vh] place-items-center text-sm text-muted-foreground">
        Memuat daftar belanja...
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1100px]">
      <section className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-8 text-brand-foreground sm:px-8 sm:py-10">
        <div className="absolute -right-16 -top-20 size-64 rounded-full border-[38px] border-signal/20" />
        <div className="relative max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-signal">
            Pengelolaan belanja
          </p>
          <h1 className="mt-4 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            Shopping List
          </h1>
          <p className="mt-4 max-w-2xl leading-7 text-brand-foreground/70">
            Daftar belanja dibentuk dari Meal Planner, digabungkan per bahan,
            dan dapat disesuaikan secara manual.
          </p>
        </div>
      </section>

      {planning.error || source.error ? (
        <div
          role="alert"
          className="mt-5 rounded-2xl border border-destructive/25 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {planning.error ?? source.error}
        </div>
      ) : null}

      {!plan ? (
        <section className="mt-5 rounded-3xl border border-signal/35 bg-signal-soft p-5 sm:p-6">
          <h2 className="text-xl font-semibold text-ink">
            Meal Planner belum tersedia
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Buat rencana konsumsi terlebih dahulu agar daftar belanja dapat
            dibentuk.
          </p>
          <Link
            href="/dashboard/meal-planner"
            className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-brand-foreground"
          >
            Buka Meal Planner
          </Link>
        </section>
      ) : (
        <>
          {staleSource ? (
            <section
              role="status"
              className="mt-5 rounded-2xl border border-signal/35 bg-signal-soft p-4 text-sm text-ink"
            >
              Rekomendasi sumber berubah. Hitung ulang rekomendasi sebelum
              membuat rencana baru.
            </section>
          ) : null}

          {needsSync ? (
            <section className="mt-5 flex flex-col gap-4 rounded-2xl border border-signal/35 bg-signal-soft p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold text-ink">
                  Daftar belanja perlu diperbarui
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Jadwal Meal Planner berubah. Status barang yang masih cocok
                  akan dipertahankan.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSync}
                disabled={isSyncing}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-brand-foreground disabled:opacity-60"
              >
                {isSyncing ? (
                  <LoaderCircle
                    aria-hidden="true"
                    className="size-4 animate-spin"
                  />
                ) : (
                  <RefreshCcw
                    aria-hidden="true"
                    className="size-4"
                  />
                )}
                Sinkronkan
              </button>
            </section>
          ) : null}

          <section className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={staleSource}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-brand-foreground disabled:opacity-60"
            >
              <ShoppingCart aria-hidden="true" className="size-4" />
              {shopping ? "Buat ulang daftar" : "Buat daftar belanja"}
            </button>
            <Link
              href="/dashboard/meal-planner"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-card px-5 text-sm font-semibold text-ink"
            >
              Buka Meal Planner
            </Link>
          </section>

          {shopping ? (
            <>
              <section className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  ["Total estimasi", currencyFormatter.format(summary.totalCost)],
                  ["Sudah dibeli", `${summary.purchasedItems}/${summary.totalItems}`],
                  ["Belum dibeli", currencyFormatter.format(summary.remainingCost)],
                  ["Progres", `${summary.progress.toFixed(0)}%`],
                ].map(([label, value]) => (
                  <article
                    key={label}
                    className="rounded-2xl border border-line/80 bg-card p-4"
                  >
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="mt-2 text-lg font-semibold text-ink">
                      {value}
                    </p>
                  </article>
                ))}
              </section>

              <section className="mt-5 rounded-3xl border border-line/80 bg-card p-5 sm:p-6">
                <h2 className="text-xl font-semibold text-ink">
                  Tambah item manual
                </h2>
                <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_120px_120px_180px_auto]">
                  <input
                    value={manualName}
                    onChange={(event) =>
                      setManualName(event.target.value)
                    }
                    placeholder="Nama item"
                    className="h-11 rounded-xl border border-line bg-background px-3 text-sm"
                  />
                  <input
                    type="number"
                    min={0.1}
                    value={manualQuantity}
                    onChange={(event) =>
                      setManualQuantity(event.target.value)
                    }
                    className="h-11 rounded-xl border border-line bg-background px-3 text-sm"
                    aria-label="Jumlah item manual"
                  />
                  <input
                    type="number"
                    min={0}
                    value={manualPrice}
                    onChange={(event) =>
                      setManualPrice(event.target.value)
                    }
                    className="h-11 rounded-xl border border-line bg-background px-3 text-sm"
                    aria-label="Harga manual"
                  />
                  <select
                    value={manualCategory}
                    onChange={(event) =>
                      setManualCategory(
                        event.target.value as ShoppingListItem["category"],
                      )
                    }
                    className="h-11 rounded-xl border border-line bg-background px-3 text-sm"
                  >
                    {manualCategories.map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleAddManual}
                    disabled={!manualName.trim()}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-brand-foreground disabled:opacity-50"
                  >
                    <Plus aria-hidden="true" className="size-4" />
                    Tambah
                  </button>
                </div>
                <input
                  value={manualNote}
                  onChange={(event) =>
                    setManualNote(event.target.value)
                  }
                  placeholder="Catatan (opsional)"
                  className="mt-3 h-11 w-full rounded-xl border border-line bg-background px-3 text-sm"
                />
              </section>

              <section className="mt-5 space-y-3">
                {shopping.items.map((item) => (
                  <article
                    key={item.id}
                    className={`rounded-2xl border p-4 transition-colors ${
                      item.purchased
                        ? "border-brand/25 bg-brand-soft"
                        : "border-line/80 bg-card"
                    }`}
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            saveShopping(
                              updateShoppingItem(shopping, item.id, {
                                purchased: !item.purchased,
                              }),
                            )
                          }
                          className={`grid size-9 shrink-0 place-items-center rounded-xl border transition-colors ${
                            item.purchased
                              ? "border-brand bg-brand text-brand-foreground"
                              : "border-line bg-background text-muted-foreground"
                          }`}
                          aria-label={
                            item.purchased
                              ? `Batalkan ${item.name}`
                              : `Tandai ${item.name}`
                          }
                        >
                          {item.purchased ? (
                            <Check
                              aria-hidden="true"
                              className="size-4"
                            />
                          ) : null}
                        </button>
                        <div>
                          <p className="font-semibold text-ink">
                            {item.name}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {item.isManual
                              ? "Harga manual"
                              : "Harga dari dataset simulasi"}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          saveShopping(
                            removeShoppingItem(shopping, item.id),
                          )
                        }
                        className="grid size-9 place-items-center rounded-xl text-destructive hover:bg-destructive/10"
                        aria-label={`Hapus ${item.name}`}
                      >
                        <Trash2
                          aria-hidden="true"
                          className="size-4"
                        />
                      </button>
                    </div>
                    <div className="mt-4 grid gap-3 sm:grid-cols-3">
                      <label className="text-xs text-muted-foreground">
                        Jumlah
                        <input
                          type="number"
                          min={0.1}
                          step={0.1}
                          value={item.quantity}
                          onChange={(event) =>
                            saveShopping(
                              updateShoppingItem(shopping, item.id, {
                                quantity:
                                  Number(event.target.value) || 0.1,
                              }),
                            )
                          }
                          className="mt-1 h-10 w-full rounded-xl border border-line bg-background px-3 text-sm"
                        />
                      </label>
                      <label className="text-xs text-muted-foreground">
                        Harga satuan
                        <input
                          type="number"
                          min={0}
                          value={item.pricePerUnit}
                          onChange={(event) =>
                            saveShopping(
                              updateShoppingItem(shopping, item.id, {
                                pricePerUnit:
                                  Number(event.target.value) || 0,
                              }),
                            )
                          }
                          className="mt-1 h-10 w-full rounded-xl border border-line bg-background px-3 text-sm"
                        />
                      </label>
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Subtotal
                        </p>
                        <p className="mt-2 font-semibold text-ink">
                          {currencyFormatter.format(item.subtotal)}
                        </p>
                      </div>
                    </div>
                    <input
                      value={item.note ?? ""}
                      onChange={(event) =>
                        saveShopping(
                          updateShoppingItem(shopping, item.id, {
                            note: event.target.value,
                          }),
                        )
                      }
                      placeholder="Catatan belanja"
                      className="mt-3 h-10 w-full rounded-xl border border-line bg-background px-3 text-sm"
                    />
                  </article>
                ))}
              </section>
            </>
          ) : (
            <section className="mt-5 rounded-3xl border border-dashed border-line bg-card p-8 text-center">
              <ShoppingCart
                aria-hidden="true"
                className="mx-auto size-6 text-brand"
              />
              <h2 className="mt-4 font-semibold text-ink">
                Daftar belum dibuat
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Buat daftar dari rencana Meal Planner saat ini.
              </p>
            </section>
          )}
        </>
      )}
    </div>
  );
}
