export const money = (value) => "₹" + Math.round(value).toLocaleString("en-IN");
export const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
