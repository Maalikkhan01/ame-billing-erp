import { Children, cloneElement, isValidElement, useState } from "react";
import { getMobileColumnPlan } from "../../utils/mobileTablePlan";
import "./TableWrapper.css";
import "./ResponsiveTable.css";

function ResponsiveRow({ row, columns }) {
  const [expanded, setExpanded] = useState(false);
  const cells = Children.toArray(row.props.children);
  // Empty/status rows with colspan remain a single readable message.
  if (cells.some((cell) => !isValidElement(cell) || cell.type !== "td" || Number(cell.props.colSpan || 1) !== 1 || Number(cell.props.rowSpan || 1) !== 1) ||
      cells.length !== columns.length) {
    return cloneElement(row, { role: "row", className: `${row.props.className || ""} ame-table-message` });
  }
  const hasDetails = columns.some((column) => column.detail);
  return cloneElement(row, {
    role: "row",
    className: `${row.props.className || ""} ame-mobile-row ${expanded ? "ame-row-expanded" : ""}`,
  }, cells.map((cell, i) => {
    const column = columns[i];
    return cloneElement(cell, {
      role: "cell",
      className: [cell.props.className, "ame-mobile-cell", column.primary && "ame-cell-primary", column.action && "ame-cell-action", column.name && "ame-cell-name", column.detail && "ame-cell-detail"].filter(Boolean).join(" "),
    }, <>
      <span className="ame-cell-label" aria-hidden="true">{column.label}</span>
      <div className="ame-cell-value">{cell.props.children}</div>
      {column.primary && hasDetails && (
        <button type="button" className="ame-row-toggle no-print" aria-expanded={expanded} aria-label={expanded ? "Hide row details" : "Show row details"}
          onClick={() => setExpanded((value) => !value)}>
          {expanded ? "Less" : "Details"}
          <span aria-hidden="true">{expanded ? "−" : "+"}</span>
        </button>
      )}
    </>);
  }));
}

function TableWrapper({ children, mobileDetails = [], mobilePrimary, mobileLayout = "compact" }) {
  // The existing table stays the single source of data and controls.
  // Unsupported table structures fall back to the existing scrollable wrapper.
  const tables = Children.toArray(children);
  const table = tables.length === 1 ? tables[0] : null;
  if (!isValidElement(table) || table.type !== "table") {
    return <div className="table-wrapper">{children}</div>;
  }
  const groups = Children.toArray(table.props.children);
  const head = groups.find((group) => isValidElement(group) && group.type === "thead");
  const headerRows = head ? Children.toArray(head.props.children) : [];
  const header = headerRows.length === 1 ? headerRows[0] : null;
  const headings = isValidElement(header) ? Children.toArray(header.props.children) : [];
  const labels = headings.map((cell) =>
    isValidElement(cell) && cell.type === "th" && !cell.props.colSpan && typeof cell.props.children === "string"
      ? cell.props.children.trim() : "");
  if (!isValidElement(header) || header.type !== "tr" || !labels.length || labels.some((label) => !label)) {
    return <div className="table-wrapper">{children}</div>;
  }
  const columns = getMobileColumnPlan(labels, mobileDetails, mobilePrimary);
  return (
    <div className={`table-wrapper ame-responsive-table ame-layout-${mobileLayout}`}>
      {cloneElement(table, { role: "table" }, groups.map((group) => {
        if (!isValidElement(group)) return group;
        if (group.type === "thead") {
          return cloneElement(group, { role: "rowgroup" }, cloneElement(header, { role: "row" },
            headings.map((heading) => cloneElement(heading, { role: "columnheader", scope: "col" }))));
        }
        if (group.type === "tbody") {
          return cloneElement(group, { role: "rowgroup" }, Children.toArray(group.props.children).map((row) =>
            isValidElement(row) && row.type === "tr"
              ? <ResponsiveRow key={row.key} row={row} columns={columns} />
              : row));
        }
        return group;
      }))}
    </div>
  );
}

export default TableWrapper;
