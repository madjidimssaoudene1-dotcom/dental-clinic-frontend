function Tooth({
  toothNumber,
  condition = "healthy",
  hasNotes = false,
  selected = false,
  onClick,
}) {
  const getToothColor = () => {
    switch (condition) {
      case "cavity":
        return "bg-red-100 border-red-400 text-red-700";

      case "filled":
        return "bg-blue-100 border-blue-400 text-blue-700";

      case "missing":
        return "bg-slate-200 border-slate-400 text-slate-500";

      case "crown":
        return "bg-yellow-100 border-yellow-400 text-yellow-700";

      case "root-canal":
        return "bg-purple-100 border-purple-400 text-purple-700";

      case "implant":
        return "bg-green-100 border-green-400 text-green-700";

      default:
        return "bg-white border-slate-300 text-slate-700";
    }
  };

  return (
    <button
      type="button"
      onClick={() => onClick(toothNumber)}
      className={`
        relative flex h-14 w-10
        items-center justify-center
        rounded-lg border-2
        text-sm font-semibold
        shadow-sm
        transition
        hover:-translate-y-1
        hover:shadow-md
        ${getToothColor()}
        ${selected ? "ring-4 ring-cyan-200 ring-offset-2" : ""}
      `}
      title={`Tooth ${toothNumber}`}
    >
      {toothNumber}

      {/* Notes indicator */}
      {hasNotes && (
        <span
          className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-cyan-500 ring-2 ring-white"
          title="This tooth has notes"
        />
      )}
    </button>
  );
}

export default Tooth;
