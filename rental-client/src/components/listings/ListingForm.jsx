import { useState } from "react";
import useAuth from "../../hooks/useAuth.js";
import Input from "../common/Input.jsx";
import Select from "../common/Select.jsx";
import Textarea from "../common/Textarea.jsx";
import Button from "../common/Button.jsx";
import ErrorMessage from "../common/ErrorMessage.jsx";
import ImageUploader from "./ImageUploader.jsx";
import { discardUploads, uploadAll } from "./uploadAll.js";
import { toFormValues, toPayload, validate } from "./listingFormData.js";
import { AMENITIES, CATEGORIES, DISTRICTS, RENT_UNITS, STATUSES } from "../../utils/constants.js";

// Heading on the left, fields on the right.
const Section = ({ title, note, children }) => (
  <fieldset className="grid gap-4 border-t border-line py-7 md:grid-cols-[11rem_1fr]">
    <legend className="sr-only">{title}</legend>
    <div aria-hidden="true">
      <p className="font-display text-xl font-bold">{title}</p>
      <p className="text-sm text-muted">{note}</p>
    </div>
    <div className="grid gap-4 sm:grid-cols-2">{children}</div>
  </fieldset>
);

// One form for both "create" and "edit". `onSave` sends the data to the API.
const ListingForm = ({ listing, submitLabel, onSave }) => {
  const { user } = useAuth();
  const [values, setValues] = useState(() => toFormValues(listing, user));
  const [images, setImages] = useState(() => listing?.photos || []);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [progress, setProgress] = useState(null);
  const [saving, setSaving] = useState(false);

  const set = (name, value) => setValues((current) => ({ ...current, [name]: value }));
  const bind = (name) => ({ name, value: values[name], onChange: (event) => set(name, event.target.value) });

  const toggleAmenity = (amenity) =>
    set("amenities", values.amenities.includes(amenity)
      ? values.amenities.filter((item) => item !== amenity)
      : [...values.amenities, amenity]);

  const submit = async (event) => {
    event.preventDefault();
    const found = validate(values, images.length);
    setErrors(found);
    setFormError(Object.keys(found).length ? "Please fix the highlighted fields." : "");
    if (Object.keys(found).length) return;

    setSaving(true);
    let uploaded = [];
    try {
      const result = await uploadAll(images, setProgress);
      uploaded = result.uploaded;
      await onSave(toPayload(values, result.photos));
    } catch (error) {
      await discardUploads(uploaded);
      setErrors(error.errors || {});
      setFormError(error.message);
      setSaving(false);
      setProgress(null);
    }
  };

  return (
    <form onSubmit={submit} noValidate>
      <Section title="Photos" note="Start with your best picture.">
        <div className="sm:col-span-2">
          <ImageUploader items={images} onChange={setImages} error={errors.photos} disabled={saving} />
          {saving && progress !== null && (
            <div className="mt-4">
              <p className="mb-1 text-sm text-muted">Uploading photos: {progress}%</p>
              <progress value={progress} max="100" className="h-2 w-full accent-primary" />
            </div>
          )}
        </div>
      </Section>

      <Section title="The space" note="What are you offering?">
        <Input label="Title" {...bind("title")} error={errors.title} maxLength={120} placeholder="Sunny single room near Mirpur 10" className="sm:col-span-2" />
        <Select label="Category" {...bind("category")} options={CATEGORIES} placeholder="Choose a category" error={errors.category} />
        <Select label="Status" {...bind("status")} options={STATUSES} error={errors.status} />
        <Textarea label="Description" {...bind("description")} error={errors.description} maxLength={3000} rows={5} className="sm:col-span-2" />
      </Section>

      <Section title="Money" note="Be clear about every charge.">
        <Input label="Rent (৳)" type="number" min="1" {...bind("price")} error={errors.price} />
        <Select label="Charged" {...bind("rentUnit")} options={RENT_UNITS} />
        <Input label="Service charge (৳)" type="number" min="0" {...bind("serviceCharge")} error={errors.serviceCharge} />
        <Input label="Utility charge (৳)" type="number" min="0" {...bind("utilityCharge")} error={errors.utilityCharge} />
      </Section>

      <Section title="Where" note="And how to reach you.">
        <Select label="District" {...bind("district")} options={DISTRICTS.map((name) => ({ value: name, label: name }))} placeholder="Choose a district" error={errors["location.district"]} />
        <Input label="Area" {...bind("area")} error={errors["location.area"]} placeholder="Mirpur" />
        <Input label="Address (optional)" {...bind("address")} error={errors["location.address"]} maxLength={200} />
        <Input label="Contact phone" type="tel" {...bind("contactPhone")} error={errors.contactPhone} placeholder="01712345678" />
      </Section>

      <Section title="Details" note="Size, rooms and rules.">
        <Input label="Capacity (persons)" type="number" min="1" {...bind("capacity")} error={errors.capacity} />
        <Input label="Size (sq ft)" type="number" min="0" {...bind("size")} error={errors.size} />
        <Input label="Bedrooms" type="number" min="0" {...bind("bedrooms")} error={errors.bedrooms} />
        <Input label="Bathrooms" type="number" min="0" {...bind("bathrooms")} error={errors.bathrooms} />
        <div className="grid grid-cols-2 gap-2 sm:col-span-2 sm:grid-cols-3">
          {AMENITIES.map((amenity) => (
            <label key={amenity} className="flex cursor-pointer items-center gap-2">
              <input type="checkbox" className="size-4 accent-primary" checked={values.amenities.includes(amenity)} onChange={() => toggleAmenity(amenity)} />
              <span>{amenity}</span>
            </label>
          ))}
        </div>
        <Textarea label="House rules (optional)" {...bind("houseRules")} maxLength={1000} rows={3} className="sm:col-span-2" error={errors.houseRules} />
      </Section>

      {formError && <ErrorMessage message={formError} className="mb-4" />}
      <Button type="submit" size="lg" loading={saving} className="w-full">{submitLabel}</Button>
    </form>
  );
};

export default ListingForm;
