function StatusBadge({ status }) {
  const styles = {
    scheduled:
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",

    confirmed:
    "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",

    completed:
    "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",

    cancelled: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
};

const statusStyle =
    styles[status?.toLowerCase()] ||
    "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300";

return (
    <span
    className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${statusStyle}`}
    >
    {status}
    </span>
);
}

export default StatusBadge;
