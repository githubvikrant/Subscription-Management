import React, { useEffect, useState } from "react";
import SubscriptionTable from "../components/SubscriptionTable.jsx";
import SubscriptionForm from "../components/SubscriptionForm.jsx";
import Modal from "../components/Modal.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import API from "../services/api.js";
import { toast } from "react-toastify";

export default function Home() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [editingSub, setEditingSub] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);

  const fetchSubscriptions = async () => {
    try {
      const { data } = await API.get("/subscriptions");
      setSubscriptions(data);
    } catch {
      toast.error("Failed to fetch subscriptions");
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const handleAddOrEdit = async (formData) => {
    try {
      if (editingSub) {
        await API.put(`/subscriptions/${editingSub.subscription_id}`, formData);
        toast.success("Subscription updated");
      } else {
        await API.post("/subscriptions", formData);
        toast.success("Subscription added");
      }
      setEditingSub(null);
      setIsFormOpen(false);
      fetchSubscriptions();
    } catch {
      toast.error("Error saving subscription");
    }
  };

  const askDelete = (sub) => setPendingDelete(sub);

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    try {
      await API.delete(`/subscriptions/${pendingDelete.subscription_id}`);
      toast.success("Deleted successfully");
      setPendingDelete(null);
      fetchSubscriptions();
    } catch {
      toast.error("Failed to delete");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white">
        <div className="mx-auto max-w-6xl px-4 py-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Subscription Management System</h1>
              <p className="text-sm text-gray-600">Manage plans, billing, and lifecycle at a glance.</p>
            </div>
            <button
              className="inline-flex items-center justify-center rounded-lg bg-green-600 px-4 py-2 text-white shadow-sm hover:bg-green-700 w-full sm:w-auto"
              onClick={() => {
                setEditingSub(null);
                setIsFormOpen(true);
              }}
            >
              Add Subscription
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <SubscriptionTable
          subscriptions={subscriptions}
          onEdit={(sub) => {
            setEditingSub(sub);
            setIsFormOpen(true);
          }}
          onDelete={askDelete}
        />
      </main>

      <Modal
        isOpen={isFormOpen}
        title={editingSub ? "Edit Subscription" : "Add Subscription"}
        onClose={() => {
          setIsFormOpen(false);
          setEditingSub(null);
        }}
        footer={null}
      >
        <SubscriptionForm
          defaultValues={
            editingSub || {
              user_email: "",
              plan_name: "",
              start_date: "",
              end_date: "",
              monthly_cost: "",
              status: "",
            }
          }
          onSubmit={handleAddOrEdit}
          onCancel={() => {
            setIsFormOpen(false);
            setEditingSub(null);
          }}
        />
      </Modal>

      <ConfirmDialog
        isOpen={!!pendingDelete}
        title="Delete Subscription"
        message={`Are you sure you want to delete subscription for \n${pendingDelete?.user_email}? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
