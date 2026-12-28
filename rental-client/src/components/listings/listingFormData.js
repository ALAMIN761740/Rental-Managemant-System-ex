import { PHONE_PATTERN } from "../../utils/constants.js";

// Converts a saved listing (or nothing) into the values shown in the form.
export const toFormValues = (listing, user) => ({
  title: listing?.title || "",
  description: listing?.description || "",
  category: listing?.category || "",
  status: listing?.status || "available",
  price: listing?.price ?? "",
  rentUnit: listing?.rentUnit || "month",
  serviceCharge: listing?.serviceCharge ?? 0,
  utilityCharge: listing?.utilityCharge ?? 0,
  district: listing?.location.district || "",
  area: listing?.location.area || "",
  address: listing?.location.address || "",
  capacity: listing?.capacity ?? 1,
  bedrooms: listing?.bedrooms ?? 1,
  bathrooms: listing?.bathrooms ?? 1,
  size: listing?.size ?? 0,
  amenities: listing?.amenities || [],
  houseRules: listing?.houseRules || "",
  contactPhone: listing?.contactPhone || user?.phone || "",
});

// Converts form values into the JSON body expected by the API.
export const toPayload = ({ district, area, address, ...values }, photos) => ({
  ...values,
  price: Number(values.price),
  serviceCharge: Number(values.serviceCharge),
  utilityCharge: Number(values.utilityCharge),
  capacity: Number(values.capacity),
  bedrooms: Number(values.bedrooms),
  bathrooms: Number(values.bathrooms),
  size: Number(values.size),
  location: { district, area, address },
  photos,
});

export const validate = (values, photoCount) => {
  const errors = {};
  if (values.title.trim().length < 5) errors.title = "Write at least 5 characters";
  if (values.description.trim().length < 20) errors.description = "Write at least 20 characters";
  if (!values.category) errors.category = "Choose a category";
  if (!(Number(values.price) > 0)) errors.price = "Enter a price greater than 0";
  if (!values.district) errors["location.district"] = "Choose a district";
  if (values.area.trim().length < 2) errors["location.area"] = "Enter the area";
  if (!PHONE_PATTERN.test(values.contactPhone.trim())) errors.contactPhone = "Use a number like 01712345678";
  if (values.status !== "draft" && !photoCount) errors.photos = "Add at least one photo, or save as draft";
  return errors;
};
