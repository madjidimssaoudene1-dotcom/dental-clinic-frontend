import { useEffect, useState } from "react";

import {
  getUsers,
  createUser,
  updateUser,
  changeUserRole,
  resetUserPassword,
  deleteUser,
} from "../../api/userApi";

/**
 * Users Management Page
 *
 * Allows an admin to:
 * - View all clinic users
 * - Create a new user
 * - Edit a user's name and email
 * - Change a user's role
 * - Reset a user's password
 * - Delete a user
 */
function UsersPage() {
  // Store the list of users.
  const [users, setUsers] = useState([]);

  // Loading state.
  const [loading, setLoading] = useState(true);

  // Error message.
  const [error, setError] = useState("");

  // Success message.
  const [success, setSuccess] = useState("");

  // Control the create-user form.
  const [showForm, setShowForm] = useState(false);

  // Create-user form data.
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "assistant",
  });

  // Loading state for creating a user.
  const [creating, setCreating] = useState(false);

  // Store the ID of the user currently being edited.
  const [editingUserId, setEditingUserId] = useState(null);

  // Edit-user form data.
  const [editFormData, setEditFormData] = useState({
    name: "",
    email: "",
  });

  // Loading state for updating a user.
  const [updating, setUpdating] = useState(false);

  // Store the ID of the user whose role is being changed.
  const [changingRoleUserId, setChangingRoleUserId] = useState(null);

  // Temporary role selected by the admin.
  const [selectedRole, setSelectedRole] = useState("");

  // Loading state for changing a role.
  const [changingRole, setChangingRole] = useState(false);

  // Store the ID of the user whose password is being reset.
  const [resettingPasswordUserId, setResettingPasswordUserId] = useState(null);

  // Password reset form data.
  const [passwordFormData, setPasswordFormData] = useState({
    password: "",
    confirmPassword: "",
  });

  // Loading state for resetting a password.
  const [resettingPassword, setResettingPassword] = useState(false);

  /**
   * Load all users from the backend.
   */
  const loadUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getUsers();

      setUsers(data.users || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load users.");
    } finally {
      setLoading(false);
    }
  };

  /**
   * Load users when the page opens.
   */
  useEffect(() => {
    loadUsers();
  }, []);

  /**
   * Handle create-user form input changes.
   */
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  /**
   * Create a new user.
   */
  const handleCreateUser = async (event) => {
    event.preventDefault();

    try {
      setCreating(true);
      setError("");
      setSuccess("");

      await createUser(formData);

      setSuccess("User created successfully.");

      // Reset the form.
      setFormData({
        name: "",
        email: "",
        password: "",
        role: "assistant",
      });

      // Hide the form.
      setShowForm(false);

      // Reload the users list.
      await loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create user.");
    } finally {
      setCreating(false);
    }
  };

  /**
   * Start editing a user.
   */
  const handleStartEdit = (user) => {
    setEditingUserId(user._id);

    setEditFormData({
      name: user.name,
      email: user.email,
    });

    setError("");
    setSuccess("");
  };

  /**
   * Cancel user editing.
   */
  const handleCancelEdit = () => {
    setEditingUserId(null);

    setEditFormData({
      name: "",
      email: "",
    });

    setError("");
  };

  /**
   * Handle edit-user form input changes.
   */
  const handleEditChange = (event) => {
    const { name, value } = event.target;

    setEditFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  /**
   * Save changes to a user.
   */
  const handleUpdateUser = async (event) => {
    event.preventDefault();

    try {
      setUpdating(true);
      setError("");
      setSuccess("");

      await updateUser(editingUserId, editFormData);

      setSuccess("User updated successfully.");

      // Exit edit mode.
      setEditingUserId(null);

      setEditFormData({
        name: "",
        email: "",
      });

      // Reload the users list.
      await loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update user.");
    } finally {
      setUpdating(false);
    }
  };

  /**
   * Start changing a user's role.
   */
  const handleStartRoleChange = (user) => {
    setChangingRoleUserId(user._id);
    setSelectedRole(user.role);

    setError("");
    setSuccess("");
  };

  /**
   * Cancel role editing.
   */
  const handleCancelRoleChange = () => {
    setChangingRoleUserId(null);
    setSelectedRole("");

    setError("");
  };

  /**
   * Save the user's new role.
   */
  const handleChangeRole = async (userId) => {
    try {
      setChangingRole(true);
      setError("");
      setSuccess("");

      await changeUserRole(userId, selectedRole);

      setSuccess("User role updated successfully.");

      // Exit role editing.
      setChangingRoleUserId(null);
      setSelectedRole("");

      // Reload the users list.
      await loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to change user role.");
    } finally {
      setChangingRole(false);
    }
  };

  /**
   * Start resetting a user's password.
   */
  const handleStartPasswordReset = (user) => {
    setResettingPasswordUserId(user._id);

    setPasswordFormData({
      password: "",
      confirmPassword: "",
    });

    setError("");
    setSuccess("");
  };

  /**
   * Cancel password reset.
   */
  const handleCancelPasswordReset = () => {
    setResettingPasswordUserId(null);

    setPasswordFormData({
      password: "",
      confirmPassword: "",
    });

    setError("");
  };

  /**
   * Handle password reset form input changes.
   */
  const handlePasswordChange = (event) => {
    const { name, value } = event.target;

    setPasswordFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  /**
   * Reset a user's password.
   */
  const handleResetPassword = async (event) => {
    event.preventDefault();

    // Check that both passwords match.
    if (passwordFormData.password !== passwordFormData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    // Check minimum password length.
    if (passwordFormData.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    try {
      setResettingPassword(true);
      setError("");
      setSuccess("");

      await resetUserPassword(
        resettingPasswordUserId,
        passwordFormData.password,
      );

      setSuccess("User password reset successfully.");

      // Exit password reset mode.
      setResettingPasswordUserId(null);

      setPasswordFormData({
        password: "",
        confirmPassword: "",
      });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to reset user password.");
    } finally {
      setResettingPassword(false);
    }
  };

  /**
   * Delete a user.
   */
  const handleDeleteUser = async (userId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this user?",
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await deleteUser(userId);

      setSuccess("User deleted successfully.");

      // Reload the users list.
      await loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete user.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">User Management</h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage dentists, assistants and administrators.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowForm((previous) => !previous);
            setError("");
            setSuccess("");
          }}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          {showForm ? "Cancel" : "Add User"}
        </button>
      </div>

      {/* Success message */}
      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Create user form */}
      {showForm && (
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-lg font-semibold text-gray-800">
            Create New User
          </h2>

          <form
            onSubmit={handleCreateUser}
            className="grid grid-cols-1 gap-4 md:grid-cols-2"
          >
            {/* Name */}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Name
              </label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                placeholder="Enter user name"
              />
            </div>

            {/* Email */}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Email
              </label>

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                placeholder="Enter email address"
              />
            </div>

            {/* Password */}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Password
              </label>

              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                minLength={6}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                placeholder="Minimum 6 characters"
              />
            </div>

            {/* Role */}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Role
              </label>

              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
              >
                <option value="assistant">Assistant</option>

                <option value="dentist">Dentist</option>

                <option value="admin">Admin</option>
              </select>
            </div>

            {/* Submit button */}
            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={creating}
                className="rounded-lg bg-green-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {creating ? "Creating..." : "Create User"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Users table */}
      <div className="overflow-hidden rounded-xl bg-white shadow-sm">
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-800">Clinic Users</h2>
        </div>

        {loading ? (
          <div className="p-6 text-sm text-gray-500">Loading users...</div>
        ) : users.length === 0 ? (
          <div className="p-6 text-sm text-gray-500">No users found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-xs font-semibold uppercase text-gray-500">
                    Name
                  </th>

                  <th className="px-6 py-3 text-xs font-semibold uppercase text-gray-500">
                    Email
                  </th>

                  <th className="px-6 py-3 text-xs font-semibold uppercase text-gray-500">
                    Role
                  </th>

                  <th className="px-6 py-3 text-xs font-semibold uppercase text-gray-500">
                    Created
                  </th>

                  <th className="px-6 py-3 text-right text-xs font-semibold uppercase text-gray-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-200">
                {users.map((user) => (
                  <tr key={user._id}>
                    {/* Name */}
                    <td className="px-6 py-4 text-sm font-medium text-gray-800">
                      {editingUserId === user._id ? (
                        <input
                          type="text"
                          name="name"
                          value={editFormData.name}
                          onChange={handleEditChange}
                          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                        />
                      ) : (
                        user.name
                      )}
                    </td>

                    {/* Email */}
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {editingUserId === user._id ? (
                        <input
                          type="email"
                          name="email"
                          value={editFormData.email}
                          onChange={handleEditChange}
                          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                        />
                      ) : (
                        user.email
                      )}
                    </td>

                    {/* Role */}
                    <td className="px-6 py-4">
                      {changingRoleUserId === user._id ? (
                        <select
                          value={selectedRole}
                          onChange={(event) =>
                            setSelectedRole(event.target.value)
                          }
                          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
                        >
                          <option value="assistant">Assistant</option>

                          <option value="dentist">Dentist</option>

                          <option value="admin">Admin</option>
                        </select>
                      ) : (
                        <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium capitalize text-blue-700">
                          {user.role}
                        </span>
                      )}
                    </td>

                    {/* Created date */}
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right">
                      {editingUserId === user._id ? (
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={handleUpdateUser}
                            disabled={updating}
                            className="rounded-lg bg-green-600 px-3 py-2 text-xs font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {updating ? "Saving..." : "Save"}
                          </button>

                          <button
                            type="button"
                            onClick={handleCancelEdit}
                            disabled={updating}
                            className="rounded-lg bg-gray-200 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-300"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : changingRoleUserId === user._id ? (
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleChangeRole(user._id)}
                            disabled={changingRole}
                            className="rounded-lg bg-green-600 px-3 py-2 text-xs font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {changingRole ? "Saving..." : "Save"}
                          </button>

                          <button
                            type="button"
                            onClick={handleCancelRoleChange}
                            disabled={changingRole}
                            className="rounded-lg bg-gray-200 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-300"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : resettingPasswordUserId === user._id ? (
                        <form
                          onSubmit={handleResetPassword}
                          className="flex flex-col items-end gap-2"
                        >
                          <input
                            type="password"
                            name="password"
                            value={passwordFormData.password}
                            onChange={handlePasswordChange}
                            placeholder="New password"
                            minLength={6}
                            required
                            className="w-48 rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                          />

                          <input
                            type="password"
                            name="confirmPassword"
                            value={passwordFormData.confirmPassword}
                            onChange={handlePasswordChange}
                            placeholder="Confirm password"
                            minLength={6}
                            required
                            className="w-48 rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                          />

                          <div className="flex justify-end gap-2">
                            <button
                              type="submit"
                              disabled={resettingPassword}
                              className="rounded-lg bg-green-600 px-3 py-2 text-xs font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {resettingPassword ? "Saving..." : "Save"}
                            </button>

                            <button
                              type="button"
                              onClick={handleCancelPasswordReset}
                              disabled={resettingPassword}
                              className="rounded-lg bg-gray-200 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-300"
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      ) : (
                        <div className="flex justify-end gap-3">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(user)}
                            className="text-sm font-medium text-blue-600 hover:text-blue-800"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleStartRoleChange(user)}
                            className="text-sm font-medium text-purple-600 hover:text-purple-800"
                          >
                            Role
                          </button>

                          <button
                            type="button"
                            onClick={() => handleStartPasswordReset(user)}
                            className="text-sm font-medium text-orange-600 hover:text-orange-800"
                          >
                            Password
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteUser(user._id)}
                            className="text-sm font-medium text-red-600 hover:text-red-800"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default UsersPage;
