// Copies only the allowed fields from a request body (prevents "mass assignment").
const pick = (source = {}, fields = []) =>
    Object.fromEntries(
        fields.filter((field) => source[field] !== undefined).map((field) => [field, source[field]])
    );

export default pick;
