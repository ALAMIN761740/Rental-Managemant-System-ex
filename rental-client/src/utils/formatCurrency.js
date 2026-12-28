const formatter = new Intl.NumberFormat("en-IN");

// 125000 -> "৳1,25,000" (South Asian digit grouping)
const formatCurrency = (amount = 0) => `৳${formatter.format(amount)}`;

export default formatCurrency;
