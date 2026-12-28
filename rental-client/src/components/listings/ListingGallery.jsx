import { useState } from "react";
import { ImageOff } from "lucide-react";

// Large rounded photo with round thumbnails under it.
const ListingGallery = ({ photos, title }) => {
  const [selected, setSelected] = useState(0);
  const current = photos[selected] || photos[0];

  if (!current) {
    return (
      <div className="card flex h-64 items-center justify-center text-muted">
        <ImageOff className="size-10" aria-label="No photo" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <img src={current.url} alt={title} className="h-64 w-full rounded-[2rem] object-cover md:h-[28rem]" />
      {photos.length > 1 && (
        <ul className="flex justify-center-safe gap-3 overflow-auto py-1">
          {photos.map((photo, index) => (
            <li key={photo.publicId}>
              <button type="button" onClick={() => setSelected(index)} aria-label={`Show photo ${index + 1}`} aria-current={index === selected} className={`block size-16 shrink-0 overflow-hidden rounded-full border-4 ${index === selected ? "border-accent" : "border-transparent"}`}>
                <img src={photo.url} alt="" className="size-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default ListingGallery;
