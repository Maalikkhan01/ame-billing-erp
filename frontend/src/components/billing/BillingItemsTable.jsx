import { FiTrash2 } from "react-icons/fi";
import Card from "../ui/Card";
import TableWrapper from "../ui/TableWrapper";
import EmptyState from "../ui/EmptyState";
import Button from "../ui/Button";

function BillingItemsTable({ items, setItems, removeItem }) {
  return (
    <Card title="Billing Items">
      {items.length === 0 ? (
        <EmptyState text="No items added yet" />
      ) : (
        <TableWrapper mobileLayout="billing">
          <table className="billing-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Unit</th>
                <th>Qty</th>
                <th>Rate</th>
                <th>Amount</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {items.map((item, index) => (
                <tr key={index}>
                  <td>{item.productName}</td>

                  <td>{item.unitType}</td>

                  <td>
                    <input
                      type="number"
                      min="0.001"
                      step="0.001"
                      className="qty-input"
                      aria-label={`Quantity for ${item.productName} (${item.unitType})`}
                      value={item.qty}
                      onChange={(e) => {
                        const newQty = Number(e.target.value);

                        setItems((prev) =>
                          prev.map((row, rowIndex) =>
                            rowIndex === index
                              ? {
                                  ...row,

                                  qty: newQty,

                                  amount: row.rate * newQty,

                                  totalProfit: row.profitPerUnit * newQty,
                                }
                              : row,
                          ),
                        );
                      }}
                    />
                  </td>

                  <td>
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      className="rate-input"
                      aria-label={`Rate for ${item.productName} (${item.unitType})`}
                      value={item.rate}
                      onChange={(e) => {
                        const newRate = Number(e.target.value);

                        setItems((prev) =>
                          prev.map((row, rowIndex) =>
                            rowIndex === index
                              ? {
                                  ...row,
                                  rate: newRate,
                                  amount: newRate * row.qty,
                                  profitPerUnit: Math.max(
                                    newRate - row.costPrice,
                                    0,
                                  ),
                                  totalProfit:
                                    Math.max(newRate - row.costPrice, 0) *
                                    row.qty,
                                }
                              : row,
                          ),
                        );
                      }}
                    />
                  </td>

                  <td>₹{Number(item.amount).toLocaleString("en-IN")}</td>

                  <td>
                    <Button
                      variant="danger"
                      size="sm"
                      className="ame-billing-remove"
                      aria-label={`Remove ${item.productName} (${item.unitType})`}
                      onClick={() => removeItem(item.productId, item.unitType)}
                    >
                      <span className="ame-remove-text">Remove</span>
                      <FiTrash2 className="ame-remove-icon" aria-hidden="true" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrapper>
      )}
    </Card>
  );
}

export default BillingItemsTable;
