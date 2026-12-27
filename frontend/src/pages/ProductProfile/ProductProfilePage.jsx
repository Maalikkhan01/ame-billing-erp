import PageLoader from "../../components/loading/PageLoader";
import { useState } from "react";
import { useParams } from "react-router-dom";

import MainLayout from "../../components/layout/MainLayout";
import "./ProductProfilePage.css";

import useProductProfile from "../../hooks/useProductProfile";
import useCategories from "../../hooks/useCategories";

import { updateProduct, deleteProduct } from "../../services/productService";
import { useNavigate } from "react-router-dom";
import PageHeader from "../../components/ui/PageHeader";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import FormField from "../../components/ui/FormField";

const ALL_UNITS = [
  "PIECE",
  "Ladi",
  "PACKET",
  "GRAM",
  "KG",
  "SET",
  "Jar",
  "OUTER",
  "BOX",
  "BAG",
];

function ProductProfilePage() {
  const { id } = useParams();

  const { product, loading, refreshProduct } = useProductProfile(id);

  const [isEditing, setIsEditing] = useState(false);

  const navigate = useNavigate();
  const { categories } = useCategories();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    units: [],
  });

  if (loading) {
    return <MainLayout><PageLoader label="Loading product details..." variant="table" /></MainLayout>;
  }

  if (!product) {
    return <MainLayout>Product not found</MainLayout>;
  }

  const startEdit = () => {
    setFormData({
      measurementType: product.measurementType,

      category: product.category,

      brand: product.brand || "",
      name: product.name,
      description: product.description || "",

      units: ALL_UNITS.map((type) => {
        const existingUnit = product.units?.find((unit) => unit.type === type);

        return {
          type,
          enabled: !!existingUnit,

          parentUnit: existingUnit?.parentUnit || "",

          quantity: existingUnit?.quantity || 1,

          openingStock: existingUnit?.openingStock || "",

          lowStockAlert: existingUnit?.lowStockAlert || 5,

          mrp: existingUnit?.mrp || "",

          costPrice: existingUnit?.costPrice || "",

          price: existingUnit?.price || "",
        };
      }),
    });

    setIsEditing(true);
  };

  const handleSave = async () => {
    try {
      await updateProduct(id, {
        measurementType: formData.measurementType,

        category: formData.category,

        brand: formData.brand,

        name: formData.name,

        description: formData.description,

        units: formData.units
          .filter((unit) => unit.enabled)
          .map((unit) => ({
            type: unit.type,

            parentUnit: unit.parentUnit || null,

            quantity: Number(unit.quantity || 1),

            openingStock: Number(unit.openingStock || 0),

            lowStockAlert: Number(unit.lowStockAlert || 5),

            mrp: Number(unit.mrp || 0),

            costPrice: Number(unit.costPrice || 0),

            price: Number(unit.price),
          })),
      });

      await refreshProduct();

      setIsEditing(false);

      alert("Product updated successfully");
    } catch (error) {
      console.log(error);

      alert("Failed to update product");
    }
  };
  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?",
    );

    if (!confirmed) return;

    try {
      await deleteProduct(id);

      alert("Product deleted successfully");

      navigate("/products");
    } catch (error) {
      console.log(error);

      alert("Failed to delete product");
    }
  };

  return (
    <MainLayout>
      <PageHeader
        title="Product Profile"
        right={
          <Button variant="secondary" onClick={() => navigate("/products")}>
            Back
          </Button>
        }
      />
      <Card>
        <h2 className="product-name">{product.name}</h2>

        {!isEditing ? (
          <>
            <div className="product-section">
              <h3>General Information</h3>

              <p className="product-info">
                <strong>Measurement Type:</strong> {product.measurementType}
              </p>

              <p className="product-info">
                <strong>Category:</strong> {product.category}
              </p>

              <p className="product-info">
                <strong>Brand:</strong> {product.brand || "-"}
              </p>

              <p className="product-info">
                <strong>Description:</strong>
                {product.description || "-"}
              </p>
            </div>

            <div className="product-section">
              <h3>Available Units</h3>

              {product.units?.map((unit) => (
                <p key={unit.type} className="product-info">
                  <strong>{unit.type}</strong>
                  Parent :{unit.parentUnit || "Base Unit"}
                  <br />
                  Quantity :{unit.quantity}
                  <br />
                  Opening Stock :{unit.openingStock}
                  <br />
                  Low Stock Alert :{unit.lowStockAlert}
                  <br />
                  MRP : ₹{unit.mrp}
                  <br />
                  Cost : ₹{unit.costPrice}
                  <br />
                  Selling : ₹{unit.price}
                  <br />
                  Profit : ₹
                  {Math.max(
                    Number(unit.price || 0) - Number(unit.costPrice || 0),
                    0,
                  )}
                  <br />
                  Margin :{" "}
                  {Number(unit.price || 0) > 0
                    ? (
                        ((Number(unit.price || 0) -
                          Number(unit.costPrice || 0)) /
                          Number(unit.price || 0)) *
                        100
                      ).toFixed(1)
                    : 0}
                  %
                </p>
              ))}
            </div>

            <div className="profile-actions">
              <Button onClick={startEdit}>Edit Product</Button>

              <Button variant="danger" onClick={handleDelete}>
                Delete Product
              </Button>
            </div>
          </>
        ) : (
          <div className="product-edit-form">
            <FormField
              as="select"
              value={formData.measurementType}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  measurementType: e.target.value,
                })
              }
            >
              <option value="COUNT">COUNT</option>
              <option value="WEIGHT">WEIGHT</option>
              <option value="VOLUME">VOLUME</option>
              <option value="PACKED">PACKED</option>
            </FormField>

            <FormField
              as="select"
              value={formData.category}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  category: e.target.value,
                })
              }
            >
              <option value="">Select Category</option>

              {categories.map((item) => (
                <option key={item._id} value={item.name}>
                  {item.name}
                </option>
              ))}
            </FormField>

            <FormField
              placeholder="Brand"
              value={formData.brand}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  brand: e.target.value,
                })
              }
            />
            <FormField
              placeholder="Product Name"
              value={formData.name}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  name: e.target.value,
                })
              }
            />

            <textarea
              placeholder="Description"
              value={formData.description}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  description: e.target.value,
                })
              }
            />

            <div className="units-editor">
              <h3>Available Units</h3>

              {formData.units.map((unit, index) => (
                <div key={unit.type} className="unit-edit-row">
                  <label className="unit-checkbox">
                    <input
                      type="checkbox"
                      checked={unit.enabled}
                      onChange={(e) => {
                        const updated = [...formData.units];

                        updated[index].enabled = e.target.checked;

                        if (!e.target.checked) {
                          updated[index].parentUnit = "";

                          updated[index].quantity = 1;

                          updated[index].openingStock = "";

                          updated[index].lowStockAlert = 5;

                          updated[index].mrp = "";

                          updated[index].costPrice = "";

                          updated[index].price = "";
                        }

                        setFormData({
                          ...formData,
                          units: updated,
                        });
                      }}
                    />

                    {unit.type}
                  </label>

                  {unit.enabled && (
                    <div className="unit-fields">
                      <FormField
                        as="select"
                        value={unit.parentUnit}
                        onChange={(e) => {
                          const updated = [...formData.units];

                          updated[index].parentUnit = e.target.value;

                          if (!e.target.value) {
                            updated[index].quantity = 1;
                          }

                          setFormData({
                            ...formData,
                            units: updated,
                          });
                        }}
                      >
                        <option value="">No Parent (Base Unit)</option>

                        {formData.units
                          .filter((u) => u.enabled && u.type !== unit.type)
                          .map((u) => (
                            <option key={u.type} value={u.type}>
                              {u.type}
                            </option>
                          ))}
                      </FormField>

                      <FormField
                        type="number"
                        placeholder="Quantity"
                        value={unit.quantity}
                        disabled={!unit.parentUnit}
                        onChange={(e) => {
                          const updated = [...formData.units];

                          updated[index].quantity = e.target.value;

                          setFormData({
                            ...formData,
                            units: updated,
                          });
                        }}
                      />

                      <FormField
                        type="number"
                        placeholder="Opening Stock"
                        value={unit.openingStock}
                        onChange={(e) => {
                          const updated = [...formData.units];

                          updated[index].openingStock = e.target.value;

                          setFormData({
                            ...formData,
                            units: updated,
                          });
                        }}
                      />

                      <FormField
                        type="number"
                        placeholder="Low Stock Alert"
                        value={unit.lowStockAlert}
                        onChange={(e) => {
                          const updated = [...formData.units];

                          updated[index].lowStockAlert = e.target.value;

                          setFormData({
                            ...formData,
                            units: updated,
                          });
                        }}
                      />
                      <FormField
                        type="number"
                        placeholder="MRP"
                        value={unit.mrp}
                        onChange={(e) => {
                          const updated = [...formData.units];

                          updated[index].mrp = e.target.value;

                          setFormData({
                            ...formData,
                            units: updated,
                          });
                        }}
                      />

                      <FormField
                        type="number"
                        step="0.01"
                        placeholder="Cost Price"
                        value={unit.costPrice}
                        onChange={(e) => {
                          const updated = [...formData.units];

                          updated[index].costPrice = e.target.value;

                          setFormData({
                            ...formData,
                            units: updated,
                          });
                        }}
                      />

                      <FormField
                        type="number"
                        step="0.01"
                        placeholder="Selling Price"
                        value={unit.price}
                        onChange={(e) => {
                          const updated = [...formData.units];

                          updated[index].price = e.target.value;

                          setFormData({
                            ...formData,
                            units: updated,
                          });
                        }}
                      />

                      <div className="profit-preview">
                        <span>
                          Profit :
                          <strong>
                            ₹
                            {Math.max(
                              Number(unit.price || 0) -
                                Number(unit.costPrice || 0),
                              0,
                            )}
                          </strong>
                        </span>

                        <span>
                          Margin :
                          <strong>
                            {Number(unit.price || 0) > 0
                              ? (
                                  ((Number(unit.price || 0) -
                                    Number(unit.costPrice || 0)) /
                                    Number(unit.price || 0)) *
                                  100
                                ).toFixed(1)
                              : 0}
                            %
                          </strong>
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="profile-actions">
              <Button variant="success" onClick={handleSave}>
                Save
              </Button>

              <Button variant="secondary" onClick={() => setIsEditing(false)}>
                Cancel
              </Button>
            </div>
          </div>
        )}
      </Card>
    </MainLayout>
  );
}

export default ProductProfilePage;
