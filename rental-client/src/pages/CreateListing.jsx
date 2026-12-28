import { useNavigate } from "react-router-dom";
import ListingForm from "../components/listings/ListingForm.jsx";
import { createListing } from "../services/listing.api.js";

const CreateListing = () => {
  const navigate = useNavigate();

  const save = async (values) => {
    await createListing(values);
    navigate("/dashboard/my-listings", { state: { notice: "Listing created." } });
  };

  return (
    <>
      <h1 className="mb-5 text-2xl font-extrabold">Add a new listing</h1>
      <ListingForm submitLabel="Publish listing" onSave={save} />
    </>
  );
};

export default CreateListing;
