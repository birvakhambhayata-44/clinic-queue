
import { Eye, Pencil, Trash2 } from "lucide-react";

function DataTable({
  columns = [],
  data = [],
  loading = false,
  onView,
  onEdit,
  onDelete,
  emptyMessage = "No records found.",
  rowKey = "_id",
}) {
  if (loading) {
    return (
      <div className="table-message">
        Loading records...
      </div>
    );
  }

  return (
    <div className="table-responsive">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key}>{column.label}</th>
            ))}

            {(onView || onEdit || onDelete) && (
              <th className="action-column">Actions</th>
            )}
          </tr>
        </thead>

        <tbody>
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length + (onView || onEdit || onDelete ? 1 : 0)}
                className="table-empty"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, index) => (
              <tr key={row[rowKey] || index}>
                {columns.map((column) => (
                  <td key={column.key}>
                    {column.render
                      ? column.render(row)
                      : row[column.key] ?? "-"}
                  </td>
                ))}

                {(onView || onEdit || onDelete) && (
                  <td className="table-actions">
                    {onView && (
                      <button
                        type="button"
                        className="table-action-btn view-btn"
                        onClick={() => onView(row)}
                        title="View"
                        aria-label="View record"
                      >
                        <Eye size={17} />
                      </button>
                    )}

                    {onEdit && (
                      <button
                        type="button"
                        className="table-action-btn edit-btn"
                        onClick={() => onEdit(row)}
                        title="Edit"
                        aria-label="Edit record"
                      >
                        <Pencil size={17} />
                      </button>
                    )}

                    {onDelete && (
                      <button
                        type="button"
                        className="table-action-btn delete-btn"
                        onClick={() => onDelete(row)}
                        title="Delete"
                        aria-label="Delete record"
                      >
                        <Trash2 size={17} />
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default DataTable;
