import Card from "../ui/Card";
import Button from "../ui/Button";

function BillActions({
  items,
  holdingBill,
  savingBill,
  handleHoldBill,
  handleSave,
}) {
  return (
    <Card title="Bill Actions" className="bill-action-card">
      <div className="action-buttons">
        <Button
          variant="warning"
          loading={holdingBill}
          disabled={items.length === 0 || holdingBill || savingBill}
          onClick={handleHoldBill}
        >
          {holdingBill ? "Holding..." : "Hold Bill"}
        </Button>

        <Button
          variant="primary"
          loading={savingBill}
          disabled={items.length === 0 || savingBill || holdingBill}
          onClick={handleSave}
        >
          {savingBill ? "Creating..." : "Create Bill"}
        </Button>
      </div>
    </Card>
  );
}

export default BillActions;
