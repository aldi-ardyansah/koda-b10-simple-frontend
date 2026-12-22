import { useEffect, useState } from "react";

const API = "http://localhost:9000";

export default function App() {
  const [users, setUsers] = useState([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [isLogin, setIsLogin] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");

  const headers = {
    "Content-Type": "application/json",
    Authorization: "hello",
  };

  async function fetchUsers() {
    try {
      const response = await fetch(`${API}/users`, {
        headers,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to get users");
      }

      setUsers(
        Array.isArray(result.data)
          ? result.data
          : result.data?.users || result.users || []
      );
    } catch (error) {
      setMessage(error.message);
    }
  }

  useEffect(() => {
    if (isAuthenticated) {
      fetchUsers();
    }
  }, [isAuthenticated]);

  async function handleAuth(e) {
    e.preventDefault();

    const endpoint = isLogin
      ? "/users/login"
      : "/users/register";

    const body = isLogin
      ? { email, password }
      : { name, email, password };

    try {
      const response = await fetch(`${API}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Authentication failed");
      }

      setMessage(result.message || "Success");

      if (isLogin) {
        setIsAuthenticated(true);
      } else {
        setIsLogin(true);
        setPassword("");
      }
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const editing = editingId !== null;

    try {
      const response = await fetch(
        editing ? `${API}/users/${editingId}` : `${API}/users`,
        {
          method: editing ? "PUT" : "POST",
          headers,
          body: JSON.stringify({ name, email }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to save user");
      }

      setName("");
      setEmail("");
      setEditingId(null);
      setMessage(result.message || "User saved");

      fetchUsers();
    } catch (error) {
      setMessage(error.message);
    }
  }

  function handleEdit(user) {
    setEditingId(user.id);
    setName(user.name);
    setEmail(user.email);
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this user?")) return;

    try {
      const response = await fetch(`${API}/users/${id}`, {
        method: "DELETE",
        headers,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete user");
      }

      setMessage(result.message || "User deleted");
      fetchUsers();
    } catch (error) {
      setMessage(error.message);
    }
  }

  function handleLogout() {
    setIsAuthenticated(false);
    setUsers([]);
    setMessage("");
  }

  const inputClass =
    "w-full rounded border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none";

  return (
    <div className="min-h-screen p-6">
      <div className="mx-auto max-w-3xl">
        <h1 className="mb-2 text-3xl font-bold">
          Simple User Management
        </h1>

        <p className="mb-6 text-gray-500">
          React + Tailwind CSS Practice
        </p>

        {message && (
          <div className="mb-4 rounded bg-blue-100 p-3 text-blue-700">
            {message}
          </div>
        )}

        {!isAuthenticated ? (
          <div className="mx-auto max-w-md rounded-lg bg-white p-6 shadow">
            <div className="mb-5 flex gap-4">
              <button
                onClick={() => setIsLogin(true)}
                className="font-semibold text-blue-600"
              >
                Login
              </button>

              <button
                onClick={() => setIsLogin(false)}
                className="font-semibold text-blue-600"
              >
                Register
              </button>
            </div>

            <h2 className="mb-4 text-xl font-bold">
              {isLogin ? "Login" : "Register"}
            </h2>

            <form onSubmit={handleAuth} className="space-y-4">
              {!isLogin && (
                <input
                  className={inputClass}
                  placeholder="Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              )}

              <input
                className={inputClass}
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <input
                className={inputClass}
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button className="w-full rounded bg-blue-600 p-2 text-white hover:bg-blue-700">
                {isLogin ? "Login" : "Register"}
              </button>
            </form>
          </div>
        ) : (
          <div className="rounded-lg bg-white p-6 shadow">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold">User List</h2>

              <button
                onClick={handleLogout}
                className="rounded bg-red-500 px-4 py-2 text-white"
              >
                Logout
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mb-6 space-y-3">
              <input
                className={inputClass}
                placeholder="Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <input
                className={inputClass}
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <button className="rounded bg-blue-600 px-4 py-2 text-white">
                {editingId !== null ? "Update User" : "Add User"}
              </button>

              {editingId !== null && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setName("");
                    setEmail("");
                  }}
                  className="ml-2 rounded bg-gray-400 px-4 py-2 text-white"
                >
                  Cancel
                </button>
              )}
            </form>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b">
                    <th className="p-2">ID</th>
                    <th className="p-2">Name</th>
                    <th className="p-2">Email</th>
                    <th className="p-2">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} className="border-b">
                      <td className="p-2">{user.id}</td>
                      <td className="p-2">{user.name}</td>
                      <td className="p-2">{user.email}</td>
                      <td className="space-x-2 p-2">
                        <button
                          onClick={() => handleEdit(user)}
                          className="rounded bg-yellow-500 px-2 py-1 text-white"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(user.id)}
                          className="rounded bg-red-500 px-2 py-1 text-white"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {users.length === 0 && (
                <p className="py-5 text-center text-gray-500">
                  No users found.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
