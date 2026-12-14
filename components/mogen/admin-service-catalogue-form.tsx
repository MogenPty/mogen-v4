"use client";

import { useState } from "react";
import { adminCardClass, adminFieldClass, adminLabelClass, adminPrimaryClass } from "@/components/mogen/admin-card";
import { updateServiceCatalogueAction } from "@/lib/admin/catalogue-actions";
import type { ServiceAddon, ServicePricing } from "@/lib/catalogue/service-types";

export default function AdminServiceCatalogueForm({
  serviceSlug,
  status,
  pricing: initialPricing,
  addons: initialAddons,
  saved,
}: Readonly<{
  serviceSlug: string;
  status: "draft" | "published" | "retired";
  pricing: ServicePricing[];
  addons: ServiceAddon[];
  saved: boolean;
}>) {
  const [pricing, setPricing] = useState(initialPricing);
  const [addons, setAddons] = useState(initialAddons);
  const input = adminFieldClass;
  const label = adminLabelClass;

  return (
    <>
      {saved && <p role="status" className="mt-5 rounded border border-catalyst p-4 font-semibold">Changes saved.</p>}
      <form action={updateServiceCatalogueAction} className="mt-8 space-y-8">
        <input type="hidden" name="serviceSlug" value={serviceSlug} />
        <section className={`${adminCardClass} p-6`} aria-labelledby="packages-heading">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="packages-heading" className="font-display text-2xl font-bold">Packages and prices</h2>
              <p className="mt-2 text-sm text-muted-foreground">Edit the package details customers see on this service page.</p>
            </div>
            <button type="button" className="rounded border border-border px-4 py-2 font-semibold hover:border-catalyst" onClick={() => setPricing((rows) => [...rows, { name: "", packageId: "", price: "", cadence: "monthly", features: [] }])}>Add package</button>
          </div>
          <div className="mt-6 space-y-5">
            {pricing.map((item, index) => (
              <fieldset key={`${item.packageId}-${index}`} className="grid gap-4 rounded-lg border border-border p-5 sm:grid-cols-2">
                <legend className="px-2 font-semibold">Package {index + 1}</legend>
                <div><label className={label} htmlFor={`package-name-${index}`}>Package name</label><input className={input} id={`package-name-${index}`} value={item.name} onChange={(event) => setPricing((rows) => rows.map((row, i) => i === index ? { ...row, name: event.target.value } : row))} required /></div>
                <div><label className={label} htmlFor={`package-id-${index}`}>Package identifier</label><input className={input} id={`package-id-${index}`} value={item.packageId} onChange={(event) => setPricing((rows) => rows.map((row, i) => i === index ? { ...row, packageId: event.target.value } : row))} pattern="[a-z0-9]+(-[a-z0-9]+)*" required /></div>
                <div><label className={label} htmlFor={`package-price-${index}`}>Displayed price</label><input className={input} id={`package-price-${index}`} value={item.price} onChange={(event) => setPricing((rows) => rows.map((row, i) => i === index ? { ...row, price: event.target.value } : row))} required /></div>
                <div><label className={label} htmlFor={`package-cadence-${index}`}>Billing cadence</label><input className={input} id={`package-cadence-${index}`} value={item.cadence} onChange={(event) => setPricing((rows) => rows.map((row, i) => i === index ? { ...row, cadence: event.target.value } : row))} required /></div>
                <div className="sm:col-span-2"><label className={label} htmlFor={`package-features-${index}`}>Features — one per line</label><textarea className={input} id={`package-features-${index}`} rows={4} value={item.features.join("\n")} onChange={(event) => setPricing((rows) => rows.map((row, i) => i === index ? { ...row, features: event.target.value.split("\n") } : row))} /></div>
                <label className="flex items-center gap-2 text-sm font-semibold sm:col-span-2"><input type="checkbox" checked={item.featured ?? false} onChange={(event) => setPricing((rows) => rows.map((row, i) => i === index ? { ...row, featured: event.target.checked } : row))} />Mark as featured</label>
                <button type="button" className="justify-self-start text-sm font-semibold text-destructive underline sm:col-span-2" disabled={pricing.length <= 1} onClick={() => setPricing((rows) => rows.filter((_, i) => i !== index))}>Remove package</button>
              </fieldset>
            ))}
          </div>
        </section>

        <section className={`${adminCardClass} p-6`} aria-labelledby="addons-heading">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div><h2 id="addons-heading" className="font-display text-2xl font-bold">Add-ons</h2><p className="mt-2 text-sm text-muted-foreground">Optional services shown beneath the packages.</p></div>
            <button type="button" className="rounded border border-border px-4 py-2 font-semibold hover:border-catalyst" onClick={() => setAddons((rows) => [...rows, { name: "", price: "", description: "" }])}>Add add-on</button>
          </div>
          <div className="mt-6 space-y-4">
            {addons.map((item, index) => (
              <fieldset key={`${item.name}-${index}`} className="grid gap-4 rounded-lg border border-border p-5 sm:grid-cols-2">
                <legend className="px-2 font-semibold">Add-on {index + 1}</legend>
                <div><label className={label} htmlFor={`addon-name-${index}`}>Name</label><input className={input} id={`addon-name-${index}`} value={item.name} onChange={(event) => setAddons((rows) => rows.map((row, i) => i === index ? { ...row, name: event.target.value } : row))} required /></div>
                <div><label className={label} htmlFor={`addon-price-${index}`}>Displayed price</label><input className={input} id={`addon-price-${index}`} value={item.price} onChange={(event) => setAddons((rows) => rows.map((row, i) => i === index ? { ...row, price: event.target.value } : row))} required /></div>
                <div className="sm:col-span-2"><label className={label} htmlFor={`addon-description-${index}`}>Description</label><textarea className={input} id={`addon-description-${index}`} rows={2} value={item.description} onChange={(event) => setAddons((rows) => rows.map((row, i) => i === index ? { ...row, description: event.target.value } : row))} required /></div>
                <button type="button" className="justify-self-start text-sm font-semibold text-destructive underline sm:col-span-2" onClick={() => setAddons((rows) => rows.filter((_, i) => i !== index))}>Remove add-on</button>
              </fieldset>
            ))}
            {!addons.length && <p className="text-sm text-muted-foreground">No add-ons. Add one if this service offers optional work.</p>}
          </div>
        </section>

        <section className={`${adminCardClass} flex flex-wrap items-end gap-5 p-6`}>
          <div className="min-w-56 flex-1"><label className={label} htmlFor="catalogue-status">Publication status</label><select className={input} id="catalogue-status" name="status" defaultValue={status}><option value="draft">Draft</option><option value="published">Published</option><option value="retired">Retired</option></select></div>
          <input type="hidden" name="pricing" value={JSON.stringify(pricing.map((item) => ({ ...item, features: item.features.map((feature) => feature.trim()).filter(Boolean) })))} />
          <input type="hidden" name="addons" value={JSON.stringify(addons)} />
          <button className={adminPrimaryClass}>Save service catalogue</button>
        </section>
      </form>
    </>
  );
}
