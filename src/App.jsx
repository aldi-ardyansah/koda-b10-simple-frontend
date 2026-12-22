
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
    const response = await fetch(`${API}/users`, { headers });
    const result = await response.json();

    if (response.ok) {
      setUsers(result.data || []);
    } else {
      setMessage(result.message);
    }
  }

  useEffect(() => {
    if (isAuthenticated) {
      fetchUsers();
    }
  }, [isAuthenticated]);

  async function handleAuth(e) {
    e.preventDefault();

    const endpoint = isLogin ? "/users/login" : "/users/register";
    const body = isLogin
      ? { email, password }
      : { name, email, password };

    const response = await fetch(API + endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const result = await response.json();
    setMessage(result.message);

    if (response.ok) {
      if (isLogin) {
        setIsAuthenticated(true);
      } else {
        setIsLogin(true);
        setPassword("");
      }
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const editing = editingId !== null;
    const url = editing
      ? `${API}/users/${editingId}`
      : `${API}/users`;

    const response = await fetch(url, {
      method: editing ? "PUT" : "POST",
      headers,
      body: JSON.stringify({ name, email }),
    });

    const result = await response.json();
    setMessage(result.message);

    if (response.ok) {
      setName("");
      setEmail("");
      setEditingId(null);
      fetchUsers();
    }
  }

  function handleEdit(user) {
    setEditingId(user.id);
    setName(user.name);
    setEmail(user.email);
  }

  async function handleDelete(id) {
    if (!confirm("Delete this user?")) return;

    const response = await fetch(`${API}/users/${id}`, {
      method: "DELETE",
      headers,
    });

    const result = await response.json();
    setMessage(result.message);

    if (response.ok) {
      fetchUsers();
    }
  }

  function handleLogout() {
    setIsAuthenticated(false);
    setUsers([]);
    setMessage("");
  }

  const inputClass = "w-full rounded border border-gray-300 px-3 py-2";

  return (
    <div className="min-h-screen p-6">
      <div className="mx-auto max-w-3xl">
        <h1 className="mb-4 text-center text-3xl font-bold">
          User Management
        </h1>

        {message && <p className="mb-4 text-blue-600">{message}</p>}

        {!isAuthenticated ? (
          <div className="mx-auto max-w-md rounded-lg bg-white p-6 shadow">
            <div className="mb-4 flex gap-4">
              <button onClick={() => setIsLogin(true)}>Login</button>
              <button onClick={() => setIsLogin(false)}>Register</button>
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

              <button className="w-full rounded bg-blue-600 p-2 text-white">
                {isLogin ? "Login" : "Register"}
              </button>
            </form>
          </div>
        ) : (
          <div className="rounded-lg bg-white p-6 shadow">
            <div className="mb-5 flex justify-between">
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
                {editingId ? "Update User" : "Add User"}
              </button>

              {editingId && (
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
        )}
      </div>
    </div>
  );
}
