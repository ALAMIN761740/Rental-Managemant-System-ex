import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Lock } from "lucide-react";
import useAuth from "../hooks/useAuth.js";
import { getListing, updateListing } from "../services/listing.api.js";
import ListingForm from "../components/listings/ListingForm.jsx";
import Loader from "../components/common/Loader.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import Button from "../components/common/Button.jsx";

const EditListing = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [state, setState] = useState({ id: null, listing: null, error: "" });

  useEffect(() => {
    const controller = new AbortController();
    getListing(id, controller.signal)
      .then((listing) => setState({ id, listing, error: "" }))
      .catch((error) => !controller.signal.aborted && setState({ id, listing: null, error: error.message }));
    return () => controller.abort();
  }, [id]);

  if (state.id !== id) return <Loader label="Loading listing" />;

  // The server also checks ownership; this only gives a friendly message.
  if (state.error || state.listing.owner._id !== user._id) {
    return (
      <EmptyState
        icon={Lock}
        title="You cannot edit this listing"
        message={state.error || "Only the owner can change it."}
        action={<Button to="/dashboard/my-listings">Go to my listings</Button>}
      />
    );
  }

  const save = async (values) => {
    await updateListing(id, values);
    navigate("/dashboard/my-listings", { state: { notice: "Changes saved." } });
  };

  return (
    <>
      <h1 className="mb-5 text-2xl font-extrabold">Edit listing</h1>
      <ListingForm key={id} listing={state.listing} submitLabel="Save changes" onSave={save} />
    </>
  );
};

export default EditListing;
