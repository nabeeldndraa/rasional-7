"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, MapPin, Save } from "lucide-react";
import { useEffect, useState } from "react";
import {
  useForm,
  useWatch,
  type Resolver,
} from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { locationProvinces } from "@/data/locations";
import { useHouseholdStorage } from "@/hooks/use-household-storage";
import {
  locationSchema,
  type LocationInput,
  type LocationOutput,
} from "./schema";

const defaultValues: LocationInput = {
  province: "",
  cityId: "",
  district: "",
};

export function HouseholdLocationForm() {
  const { data, isReady, error, saveSection } = useHouseholdStorage();
  const [saved, setSaved] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LocationInput, unknown, LocationOutput>({
    resolver: zodResolver(locationSchema) as Resolver<
      LocationInput,
      unknown,
      LocationOutput
    >,
    defaultValues,
  });
  const province = useWatch({ control, name: "province" });
  const selectedProvince = locationProvinces.find(
    (item) => item.id === province,
  );

  useEffect(() => {
    if (!isReady) return;
    reset(data.location ?? defaultValues);
  }, [data.location, isReady, reset]);

  useEffect(() => {
    if (!province) return;
    const currentCity = data.location?.cityId;
    if (
      currentCity &&
      selectedProvince?.cities.some((city) => city.id === currentCity)
    ) {
      return;
    }
    setValue("cityId", "");
  }, [province, selectedProvince, data.location?.cityId, setValue]);

  function onSubmit(values: LocationOutput) {
    setSaved(false);
    const ok = saveSection("location", values);
    if (ok) setSaved(true);
  }

  return (
    <form
      className="space-y-6"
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

      <section className="rounded-3xl border border-line/80 bg-card p-5 sm:p-6 lg:row-span-3 lg:p-7">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-brand-soft text-brand">
            <MapPin aria-hidden="true" className="size-5" />
          </span>
          <div>
            <h2 className="text-xl font-semibold text-ink">
              Lokasi rumah tangga
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Dataset lokal terbatas untuk prototype dan dapat diperluas.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="province">Provinsi</Label>
            <select
              id="province"
              className="h-12 w-full rounded-xl border border-line bg-background px-4 text-sm text-ink outline-none focus:border-brand focus:ring-3 focus:ring-brand/15"
              {...register("province")}
            >
              <option value="">Pilih provinsi</option>
              {locationProvinces.map((provinceItem) => (
                <option key={provinceItem.id} value={provinceItem.id}>
                  {provinceItem.label}
                </option>
              ))}
            </select>
            {errors.province ? (
              <p className="text-sm text-destructive">
                {errors.province.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="cityId">Kabupaten/Kota</Label>
            <select
              id="cityId"
              disabled={!selectedProvince}
              className="h-12 w-full rounded-xl border border-line bg-background px-4 text-sm text-ink outline-none focus:border-brand focus:ring-3 focus:ring-brand/15 disabled:cursor-not-allowed disabled:opacity-60"
              {...register("cityId")}
            >
              <option value="">
                {selectedProvince
                  ? "Pilih kabupaten/kota"
                  : "Pilih provinsi terlebih dahulu"}
              </option>
              {selectedProvince?.cities.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.label}
                </option>
              ))}
            </select>
            {errors.cityId ? (
              <p className="text-sm text-destructive">
                {errors.cityId.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="district">Kecamatan (opsional)</Label>
            <Input
              id="district"
              placeholder="Contoh: Coblong"
              className="h-12 rounded-xl"
              {...register("district")}
            />
          </div>
        </div>

        {/* <div className="mt-6 rounded-2xl border border-signal/35 bg-signal-soft p-4 text-sm leading-6 text-ink/75">
          Pilihan lokasi saat ini hanya mencakup beberapa provinsi dan kota
          untuk demonstrasi. Dataset dapat diperluas pada tahap berikutnya.
        </div> */}
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          Lokasi disimpan pada browser perangkat ini.
        </p>
        <button
          type="submit"
          disabled={isSubmitting || !isReady}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand px-6 text-sm font-semibold text-brand-foreground transition-all hover:-translate-y-0.5 hover:bg-brand/90 disabled:pointer-events-none disabled:opacity-60"
        >
          {saved ? (
            <>
              <CheckCircle2 aria-hidden="true" className="size-4" />
              Lokasi tersimpan
            </>
          ) : (
            <>
              <Save aria-hidden="true" className="size-4" />
              Simpan lokasi
            </>
          )}
        </button>
      </div>
    </form>
  );
}
