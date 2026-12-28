const formatter = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

const formatDate = (value) => (value ? formatter.format(new Date(value)) : "");

export default formatDate;
