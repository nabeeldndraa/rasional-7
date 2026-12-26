"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  CheckCircle2,
  Plus,
  Save,
  Trash2,
  UsersRound,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  useFieldArray,
  useForm,
  useWatch,
  type Resolver,
} from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useHouseholdStorage } from "@/hooks/use-household-storage";
import {
  profileSchema,
  type ProfileInput,
  type ProfileOutput,
} from "./schema";

const defaultMember = () => ({
  id: `member-${crypto.randomUUID()}`,
  name: "",
  ageGroup: "dewasa" as const,
  activityLevel: "sedang" as const,
});

const defaultValues: ProfileInput = {
  headName: "",
  members: [defaultMember()],
  housingStatus: "",
  description: "",
  mainStaple: "beras",
  preferences: "",
  allergies: "",
  specialNotes: "",
};

const ageOptions = [
  { value: "balita", label: "Balita (0–5 tahun)" },
  { value: "anak", label: "Anak-anak (6–12 tahun)" },
  { value: "remaja", label: "Remaja (13–17 tahun)" },
  { value: "dewasa", label: "Dewasa (18–59 tahun)" },
  { value: "lansia", label: "Lansia (60 tahun ke atas)" },
] as const;

const activityOptions = [
  { value: "rendah", label: "Rendah" },
  { value: "sedang", label: "Sedang" },
  { value: "tinggi", label: "Tinggi" },
] as const;

export function HouseholdProfileForm() {
  const { data, isReady, error, saveSection } = useHouseholdStorage();
  const [saved, setSaved] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileInput, unknown, ProfileOutput>({
    resolver: zodResolver(profileSchema) as Resolver<
      ProfileInput,
      unknown,
      ProfileOutput
    >,
    defaultValues,
  });
  const { fields, append, remove } = useFieldArray({
    control,
    name: "members",
  });
  const members = useWatch({ control, name: "members" });

  useEffect(() => {
    if (!isReady) return;
    if (data.profile) {
      reset(data.profile);
    } else {
      reset(defaultValues);
    }
  }, [data.profile, isReady, reset]);

  function onSubmit(values: ProfileOutput) {
    setSaved(false);
    const ok = saveSection("profile", values);
    if (ok) {
      setSaved(true);
    }
  }

  return (
    <form
      className="space-y-8"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      {error ? (
        <div
          role="alert"
          className="rounded-2xl border border-destructive/25 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {error}
        </div>
      ) : null}

      <section className="rounded-3xl border border-line/80 bg-card p-5 sm:p-7">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-brand-soft text-brand">
            <UsersRound aria-hidden="true" className="size-5" />
          </span>
          <div>
            <h2 className="text-xl font-semibold text-ink">
              Informasi dasar
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Data utama untuk mengenali rumah tangga.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="headName">Nama kepala rumah tangga</Label>
            <Input
              id="headName"
              placeholder="Contoh: Budi"
              className="h-12 rounded-xl border-line bg-background px-4"
              {...register("headName")}
            />
            {errors.headName ? (
              <p className="text-sm text-destructive">
                {errors.headName.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="housingStatus">Status tempat tinggal (opsional)</Label>
            <select
              id="housingStatus"
              className="h-12 w-full rounded-xl border border-line bg-background px-4 text-sm text-ink outline-none focus:border-brand focus:ring-3 focus:ring-brand/15"
              {...register("housingStatus")}
            >
              <option value="">Pilih status</option>
              <option value="milik-sendiri">Milik sendiri</option>
              <option value="sewa">Sewa</option>
              <option value="keluarga">Milik keluarga</option>
              <option value="lainnya">Lainnya</option>
            </select>
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="description">Deskripsi singkat (opsional)</Label>
            <textarea
              id="description"
              rows={3}
              placeholder="Contoh: Rumah tangga dengan kegiatan makan bersama."
              className="w-full resize-none rounded-xl border border-line bg-background px-4 py-3 text-sm text-ink outline-none focus:border-brand focus:ring-3 focus:ring-brand/15"
              {...register("description")}
            />
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-line/80 bg-card p-5 sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-ink">
              Anggota rumah tangga
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Jumlah anggota diperbarui otomatis dari daftar di bawah.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-brand-soft px-4 py-2 text-sm font-semibold text-brand">
            <UsersRound aria-hidden="true" className="size-4" />
            {members?.length ?? 0} anggota
          </span>
        </div>

        <div className="mt-6 space-y-4">
          {fields.map((field, index) => (
            <div
              key={field.id}
              className="rounded-2xl border border-line/80 bg-background p-4 sm:p-5"
            >
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm font-semibold text-ink">
                  Anggota {index + 1}
                </p>
                {fields.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    className="inline-flex h-9 items-center gap-2 rounded-xl border border-destructive/20 px-3 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/10"
                  >
                    <Trash2 aria-hidden="true" className="size-4" />
                    Hapus
                  </button>
                ) : null}
              </div>

              <input type="hidden" {...register(`members.${index}.id`)} />
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor={`member-${index}-name`}>
                    Nama atau identitas
                  </Label>
                  <Input
                    id={`member-${index}-name`}
                    placeholder="Contoh: Siti"
                    className="h-11 rounded-xl"
                    {...register(`members.${index}.name`)}
                  />
                  {errors.members?.[index]?.name ? (
                    <p className="text-sm text-destructive">
                      {errors.members[index]?.name?.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <Label htmlFor={`member-${index}-age`}>
                    Kelompok usia
                  </Label>
                  <select
                    id={`member-${index}-age`}
                    className="h-11 w-full rounded-xl border border-line bg-card px-3 text-sm text-ink outline-none focus:border-brand focus:ring-3 focus:ring-brand/15"
                    {...register(`members.${index}.ageGroup`)}
                  >
                    {ageOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor={`member-${index}-activity`}>
                    Aktivitas sehari-hari
                  </Label>
                  <select
                    id={`member-${index}-activity`}
                    className="h-11 w-full rounded-xl border border-line bg-card px-3 text-sm text-ink outline-none focus:border-brand focus:ring-3 focus:ring-brand/15"
                    {...register(`members.${index}.activityLevel`)}
                  >
                    {activityOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>

        {errors.members?.root ? (
          <p className="mt-3 text-sm text-destructive">
            {errors.members.root.message}
          </p>
        ) : null}

        <button
          type="button"
          onClick={() =>
            append({
              id: `member-${crypto.randomUUID()}`,
              name: "",
              ageGroup: "dewasa",
              activityLevel: "sedang",
            })
          }
          className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl border border-brand/25 bg-brand-soft px-4 text-sm font-semibold text-brand transition-all hover:-translate-y-0.5 hover:bg-brand hover:text-brand-foreground"
        >
          <Plus aria-hidden="true" className="size-4" />
          Tambah anggota
        </button>
      </section>

      <section className="rounded-3xl border border-line/80 bg-card p-5 sm:p-7">
        <h2 className="text-xl font-semibold text-ink">
          Preferensi konsumsi
        </h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="mainStaple">Makanan pokok utama</Label>
            <select
              id="mainStaple"
              className="h-12 w-full rounded-xl border border-line bg-background px-4 text-sm text-ink outline-none focus:border-brand focus:ring-3 focus:ring-brand/15"
              {...register("mainStaple")}
            >
              <option value="beras">Beras</option>
              <option value="jagung">Jagung</option>
              <option value="singkong">Singkong</option>
              <option value="sagu">Sagu</option>
              <option value="lainnya">Lainnya</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="preferences">Preferensi pangan</Label>
            <Input
              id="preferences"
              placeholder="Contoh: makanan lokal, rendah minyak"
              className="h-12 rounded-xl"
              {...register("preferences")}
            />
            {errors.preferences ? (
              <p className="text-sm text-destructive">
                {errors.preferences.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="allergies">Pantangan atau alergi (opsional)</Label>
            <Input
              id="allergies"
              placeholder="Contoh: alergi kacang"
              className="h-12 rounded-xl"
              {...register("allergies")}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="specialNotes">
              Catatan kebutuhan khusus (opsional)
            </Label>
            <Input
              id="specialNotes"
              placeholder="Contoh: kebutuhan makan lebih sering"
              className="h-12 rounded-xl"
              {...register("specialNotes")}
            />
          </div>
        </div>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          Data disimpan pada browser perangkat ini untuk prototype.
        </p>
        <button
          type="submit"
          disabled={isSubmitting || !isReady}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand px-6 text-sm font-semibold text-brand-foreground transition-all hover:-translate-y-0.5 hover:bg-brand/90 disabled:pointer-events-none disabled:opacity-60"
        >
          {saved ? (
            <>
              <CheckCircle2 aria-hidden="true" className="size-4" />
              Profil tersimpan
            </>
          ) : (
            <>
              <Save aria-hidden="true" className="size-4" />
              Simpan profil
            </>
          )}
        </button>
      </div>
    </form>
  );
}
