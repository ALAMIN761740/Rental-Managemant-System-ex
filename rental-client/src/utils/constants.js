export const CATEGORIES = [
  { value: "bachelor-room", label: "Bachelor Room" },
  { value: "sublet", label: "Sublet" },
  { value: "shared-room", label: "Shared Room" },
  { value: "family-apartment", label: "Family Apartment" },
  { value: "hostel", label: "Hostel" },
  { value: "office-space", label: "Office Space" },
  { value: "studio-apartment", label: "Studio Apartment" },
  { value: "other", label: "Other" },
];

export const STATUSES = [
  { value: "available", label: "Available", tone: "success" },
  { value: "booked", label: "Booked", tone: "warning" },
  { value: "rented", label: "Rented", tone: "neutral" },
  { value: "unavailable", label: "Hidden (unavailable)", tone: "danger" },
  { value: "draft", label: "Draft", tone: "neutral" },
];
export const PUBLIC_STATUSES = STATUSES.slice(0, 3);

export const DISTRICTS = [
  "Dhaka", "Chattogram", "Rajshahi", "Khulna", "Sylhet", "Barishal", "Rangpur", "Mymensingh",
  "Gazipur", "Narayanganj", "Cumilla", "Bogura", "Jashore", "Cox's Bazar", "Dinajpur", "Pabna",
];

export const RENT_UNITS = [
  { value: "month", label: "Per month" },
  { value: "day", label: "Per day" },
  { value: "hour", label: "Per hour" },
];

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
];

export const AMENITIES = [
  "Wi-Fi", "Gas connection", "Lift", "Generator", "Parking", "CCTV", "Security guard",
  "Attached bathroom", "Balcony", "Furnished", "Air conditioner", "Meal available",
];

export const PROFESSIONS = ["student", "teacher", "developer", "job seeker", "business owner", "other"];
export const GENDERS = ["male", "female", "other"];

export const PHONE_PATTERN = /^(\+?88)?01[3-9]\d{8}$/;

export const labelOf = (list, value) => list.find((item) => item.value === value)?.label || value;
export const capitalize = (text = "") => text.charAt(0).toUpperCase() + text.slice(1);
