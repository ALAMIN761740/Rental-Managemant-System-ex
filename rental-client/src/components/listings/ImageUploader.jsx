import { useEffect, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 4 * 1024 * 1024;

/**
 * Chooses and previews images. Nothing is uploaded until the form is submitted.
 * items: saved photos { url, publicId } or new files { file, url }
 */
const ImageUploader = ({ items, onChange, max = 6, error, disabled }) => {
  const [message, setMessage] = useState("");
  const previews = useRef(new Set());

  // Free the memory used by local previews when leaving the page.
  useEffect(() => {
    const urls = previews.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const addFiles = (event) => {
    const files = [...event.target.files];
    event.target.value = "";
    const valid = files.filter((file) => TYPES.includes(file.type) && file.size <= MAX_BYTES);
    const room = max - items.length;

    if (valid.length < files.length) setMessage("Only JPG, PNG or WebP images up to 4 MB are allowed.");
    else if (valid.length > room) setMessage(`You can add up to ${max} photos.`);
    else setMessage("");

    const added = valid.slice(0, room).map((file) => {
      const url = URL.createObjectURL(file);
      previews.current.add(url);
      return { file, url };
    });
    onChange([...items, ...added]);
  };

  return (
    <div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {items.map((item, index) => (
          <li key={item.url} className="relative">
            <img src={item.url} alt={`Selected photo ${index + 1}`} className="aspect-4/3 w-full rounded-xl border border-line object-cover" />
            <button
              type="button"
              disabled={disabled}
              onClick={() => onChange(items.filter((other) => other !== item))}
              aria-label={`Remove photo ${index + 1}`}
              className="absolute right-1.5 top-1.5 rounded-full bg-background/90 p-1 hover:text-danger"
            >
              <X className="size-4" />
            </button>
          </li>
        ))}
        {items.length < max && (
          <li>
            <label className="flex aspect-4/3 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line text-sm text-muted focus-within:border-primary hover:border-primary">
              <ImagePlus className="size-6" aria-hidden="true" />
              Add photos
              <input type="file" accept={TYPES.join(",")} multiple={max > 1} onChange={addFiles} disabled={disabled} className="sr-only" />
            </label>
          </li>
        )}
      </ul>
      {(message || error) && <p role="alert" className="mt-2 text-xs text-danger">{message || error}</p>}
    </div>
  );
};

export default ImageUploader;
