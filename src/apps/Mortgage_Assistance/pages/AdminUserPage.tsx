import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  User,
  UserCreate,
  UserUpdate,
  getUsers,
  createUser,
  updateUser,
  deleteUser,
} from "../api/userApi";
import LoadingSpinner from "../components/LoadingSpinner";

type ModalMode = "create" | "edit" | null;

const INIT_FORM = {
  name: "",
  email: "",
};

const AdminUserPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<ModalMode>(null);
  const [editTarget, setEditTarget] = useState<User | null>(null);
  const [form, setForm] = useState(INIT_FORM);
  const [saving, setSaving] = useState(false);

  const fetchAll = () => {
    setLoading(true);
    getUsers()
      .then((res) => setUsers(Array.isArray(res.data) ? res.data : []))
      .catch(() => toast.error("Failed to load users"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const openCreate = () => {
    setForm(INIT_FORM);
    setEditTarget(null);
    setModal("create");
  };

  const openEdit = (user: User) => {
    setEditTarget(user);
    setForm({
      name: user.name,
      email: user.email,
    });
    setModal("edit");
  };

  const handleSave = async () => {
    if (!form.name || !form.email) {
      toast.error("Name and Email are required.");
      return;
    }
    setSaving(true);
    try {
      if (modal === "create") {
        const payload: UserCreate = { name: form.name, email: form.email };
        await createUser(payload);
        toast.success("User created");
      } else if (editTarget) {
        const payload: UserUpdate = { name: form.name, email: form.email };
        await updateUser(editTarget.user_id, payload);
        toast.success("User updated");
      }
      setModal(null);
      fetchAll();
    } catch (err: any) {
      const msg =
        err?.response?.data?.detail ||
        `Failed to ${modal === "create" ? "create" : "update"} user`;
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (user: User) => {
    if (
      !window.confirm(
        `Delete user "${user.name}" (ID: ${user.user_id})? This cannot be undone.`,
      )
    )
      return;
    try {
      await deleteUser(user.user_id);
      toast.success("User deleted");
      fetchAll();
    } catch {
      toast.error("Failed to delete user");
    }
  };

  const handleNameChange = (v: string) => {
    setForm((f) => ({ ...f, name: v }));
  };

  const handleEmailChange = (v: string) => {
    setForm((f) => ({ ...f, email: v }));
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div className="border-l-4 border-usb-navy pl-4">
          <h1 className="text-2xl font-bold text-usb-navy">Users</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage user accounts (syncs to evaluator on update)
          </p>
        </div>
        <button
          onClick={openCreate}
          className="bg-usb-navy text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-blue-900 transition-colors shadow-sm"
        >
          + New User
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <LoadingSpinner size="lg" message="Loading users…" />
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-[#E2E8F0] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-usb-lightblue text-usb-navy font-semibold text-left">
                  <th className="px-4 py-3">User ID</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((user) => (
                  <tr
                    key={user.user_id}
                    className="hover:bg-usb-gray transition-colors"
                  >
                    <td className="px-4 py-3 text-gray-500">{user.user_id}</td>
                    <td className="px-4 py-3 font-medium text-gray-800">
                      {user.name}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{user.email}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => openEdit(user)}
                          className="bg-usb-navy text-white text-xs font-semibold px-2.5 py-1.5 rounded hover:bg-blue-900 transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(user)}
                          className="bg-red-50 text-red-600 border border-red-200 text-xs font-semibold px-2.5 py-1.5 rounded hover:bg-red-100 transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-12 text-center text-gray-400"
                    >
                      No users found. Create one to get started.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-lg font-bold text-usb-navy mb-4">
              {modal === "create" ? "New User" : `Edit — ${editTarget?.name}`}
            </h2>
            <div className="grid grid-cols-1 gap-4 mb-5">
              <Field
                label="Name *"
                value={form.name}
                onChange={handleNameChange}
              />
              <Field
                label="Email *"
                type="email"
                value={form.email}
                onChange={handleEmailChange}
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 bg-usb-navy text-white font-semibold py-2.5 rounded-lg hover:bg-blue-900 disabled:opacity-50 disabled:cursor-not-allowed text-sm transition-colors"
              >
                {saving
                  ? "Saving…"
                  : modal === "create"
                    ? "Create User"
                    : "Save Changes"}
              </button>
              <button
                onClick={() => setModal(null)}
                className="flex-1 border border-gray-300 text-gray-700 font-semibold py-2.5 rounded-lg hover:bg-gray-50 text-sm transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const Field: React.FC<{
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}> = ({ label, value, onChange, type = "text" }) => (
  <div>
    <label className="block text-xs font-medium text-gray-600 mb-1">
      {label}
    </label>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-usb-navy"
    />
  </div>
);

export default AdminUserPage;
