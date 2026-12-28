import { useState } from "react";
import useAuth from "../hooks/useAuth.js";
import Input from "../components/common/Input.jsx";
import Select from "../components/common/Select.jsx";
import Button from "../components/common/Button.jsx";
import ErrorMessage from "../components/common/ErrorMessage.jsx";
import ImageUploader from "../components/listings/ImageUploader.jsx";
import { discardUploads, uploadAll } from "../components/listings/uploadAll.js";
import formatDate from "../utils/formatDate.js";
import { GENDERS, PHONE_PATTERN, PROFESSIONS, capitalize } from "../utils/constants.js";

const toOptions = (list) => list.map((value) => ({ value, label: capitalize(value) }));

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const [values, setValues] = useState({
    fullName: user.fullName,
    phone: user.phone,
    profession: user.profession,
    gender: user.gender,
    institutionOrCompany: user.institutionOrCompany,
  });
  const [avatar, setAvatar] = useState(user.avatar?.url ? [user.avatar] : []);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: "", message: "" });
  const [saving, setSaving] = useState(false);

  const bind = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (event) => setValues({ ...values, [name]: event.target.value }),
  });

  const submit = async (event) => {
    event.preventDefault();
    const found = {};
    if (values.fullName.trim().length < 3) found.fullName = "Enter at least 3 characters";
    if (values.phone && !PHONE_PATTERN.test(values.phone.trim())) found.phone = "Use a number like 01712345678";
    setErrors(found);
    setStatus({ type: "", message: "" });
    if (Object.keys(found).length) return;

    setSaving(true);
    let uploaded = [];
    try {
      const result = await uploadAll(avatar, () => {});
      uploaded = result.uploaded;
      const photo = result.photos[0] || { url: "", publicId: "" };
      await updateProfile({ ...values, avatar: photo });
      setAvatar(photo.url ? [photo] : []);
      setStatus({ type: "success", message: "Profile saved." });
    } catch (error) {
      await discardUploads(uploaded);
      setErrors(error.errors || {});
      setStatus({ type: "error", message: error.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <h1 className="text-2xl font-extrabold">Profile</h1>
      <p className="mb-5 text-sm text-muted">{user.email} · Member since {formatDate(user.createdAt)}</p>

      <form onSubmit={submit} noValidate className="card grid gap-4 p-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <p className="mb-2 text-sm font-medium text-muted">Profile photo</p>
          <ImageUploader items={avatar} onChange={setAvatar} max={1} disabled={saving} error={errors.avatar} />
        </div>
        <Input label="Full name" {...bind("fullName")} />
        <Input label="Phone" type="tel" {...bind("phone")} />
        <Select label="Profession" {...bind("profession")} options={toOptions(PROFESSIONS)} />
        <Select label="Gender" {...bind("gender")} options={toOptions(GENDERS)} />
        <Input label="Institution or company" maxLength={100} {...bind("institutionOrCompany")} className="sm:col-span-2" />
        <div className="sm:col-span-2">
          {status.type === "error" && <ErrorMessage message={status.message} className="mb-3" />}
          {status.type === "success" && <p role="status" className="mb-3 text-sm text-success">{status.message}</p>}
          <Button type="submit" loading={saving}>Save profile</Button>
        </div>
      </form>
    </>
  );
};

export default Profile;
