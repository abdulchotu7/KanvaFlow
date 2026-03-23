type ViewMode = "kanban" | "list" | "timeline";

interface ViewSwitcherProps {
  view: ViewMode;
  onChange: (view: ViewMode) => void;
}

const OPTIONS: Array<{ key: ViewMode; label: string }> = [
  { key: "kanban", label: "Kanban" },
  { key: "list", label: "List" },
  { key: "timeline", label: "Timeline" },
];

export const ViewSwitcher = ({ view, onChange }: ViewSwitcherProps): JSX.Element => {
  return (
    <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
      {OPTIONS.map((option) => (
        <button
          key={option.key}
          type="button"
          onClick={() => onChange(option.key)}
          className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
            option.key === view
              ? "bg-slate-900 text-white"
              : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
};

export default ViewSwitcher;
