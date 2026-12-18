import { useEffect, useState } from "react";
import Swal from "sweetalert2";

import api from "../services/api";

const CURRENCY = "৳";
const FALLBACK_IMAGE = "/img/room-1.jpg";

const initialForm = {
  roomNumber: "",
  roomType: "",
  price: "",
  description: "",
  image: "",
  capacity: 1,
  amenities: "",
};

const fieldClass =
  "w-full rounded-md border border-gray-300 bg-white px-4 py-3 text-gray-800 placeholder-gray-400 transition focus:border-[#c9a45c] focus:outline-none focus:ring-2 focus:ring-[#c9a45c]/40";
const labelClass = "mb-1.5 block text-sm font-medium text-gray-700";

const ManageRooms = () => {
  const [rooms, setRooms] = useState([]);

  const [form, setForm] = useState(initialForm);

  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmingId, setConfirmingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const loadRooms = async () => {
    try {
      const response = await api.get("/rooms");

      setRooms(response.data);
    } catch (err) {
      console.error(err);
      setError("We couldn't load the rooms. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRooms();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSaving(true);

    const roomData = {
      ...form,
      price: Number(form.price),
      capacity: Number(form.capacity),
      amenities: form.amenities
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    };

    const wasEditing = Boolean(editingId);

    try {
      if (wasEditing) {
        await api.put(`/rooms/${editingId}`, roomData);
      } else {
        await api.post("/rooms", roomData);
      }

      setForm(initialForm);
      setEditingId(null);

      Swal.fire({
        icon: "success",
        title: wasEditing ? "Room updated" : "Room added",
        text: wasEditing
          ? "The room has been updated successfully."
          : "The new room has been added successfully.",
        timer: 1500,
        showConfirmButton: false,
      });

      await loadRooms();
    } catch (err) {
      console.error(err);

      const message =
        err.response?.data?.message ||
        "We couldn't save the room. Please try again.";

      setError(message);

      Swal.fire({
        icon: "error",
        title: "Save failed",
        text: message,
        confirmButtonColor: "#c9a45c",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (room) => {
    setEditingId(room._id);
    setError("");

    setForm({
      roomNumber: room.roomNumber ?? "",
      roomType: room.roomType ?? "",
      price: room.price ?? "",
      description: room.description ?? "",
      image: room.image ?? "",
      capacity: room.capacity ?? 1,
      amenities: (room.amenities || []).join(", "),
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setForm(initialForm);
    setEditingId(null);
    setError("");
  };

  const handleDelete = async (id) => {
    setDeletingId(id);

    try {
      await api.delete(`/rooms/${id}`);

      if (editingId === id) {
        handleCancelEdit();
      }

      Swal.fire({
        icon: "success",
        title: "Room deleted",
        text: "The room has been deleted successfully.",
        timer: 1500,
        showConfirmButton: false,
      });

      await loadRooms();
    } catch (err) {
      console.error(err);

      const message =
        err.response?.data?.message ||
        "We couldn't delete the room. Please try again.";

      setError(message);

      Swal.fire({
        icon: "error",
        title: "Delete failed",
        text: message,
        confirmButtonColor: "#c9a45c",
      });
    } finally {
      setDeletingId(null);
      setConfirmingId(null);
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 px-4 pb-16 pt-32">
      <div className="mx-auto max-w-6xl">
        <header className="mb-10">
          <h1 className="font-serif text-4xl text-[#0e2a4a] sm:text-5xl">
            Manage Rooms
          </h1>
          <p className="mt-3 text-gray-600">
            Add new rooms and update or remove the ones you already have.
          </p>
        </header>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {/* Add / edit form */}
        <section className="mb-12 rounded-lg bg-white p-6 shadow-md sm:p-8">
          <h2 className="mb-6 font-serif text-2xl text-[#0e2a4a]">
            {editingId ? "Edit Room" : "Add a Room"}
          </h2>

          <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="roomNumber" className={labelClass}>
                Room Number
              </label>
              <input
                id="roomNumber"
                name="roomNumber"
                placeholder="Room Number"
                value={form.roomNumber}
                onChange={handleChange}
                required
                className={fieldClass}
              />
            </div>

            <div>
              <label htmlFor="roomType" className={labelClass}>
                Room Type
              </label>
              <input
                id="roomType"
                name="roomType"
                list="room-types"
                placeholder="Room Type"
                value={form.roomType}
                onChange={handleChange}
                required
                className={fieldClass}
              />
              <datalist id="room-types">
                <option value="Standard" />
                <option value="Deluxe" />
                <option value="Suite" />
              </datalist>
            </div>

            <div>
              <label htmlFor="price" className={labelClass}>
                Price ({CURRENCY} per night)
              </label>
              <input
                id="price"
                name="price"
                type="number"
                min="0"
                placeholder="Price"
                value={form.price}
                onChange={handleChange}
                required
                className={fieldClass}
              />
            </div>

            <div>
              <label htmlFor="capacity" className={labelClass}>
                Capacity (guests)
              </label>
              <input
                id="capacity"
                name="capacity"
                type="number"
                min="1"
                placeholder="Capacity"
                value={form.capacity}
                onChange={handleChange}
                required
                className={fieldClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="image" className={labelClass}>
                Image URL
              </label>
              <input
                id="image"
                name="image"
                placeholder="Image URL"
                value={form.image}
                onChange={handleChange}
                className={fieldClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="amenities" className={labelClass}>
                Amenities
              </label>
              <input
                id="amenities"
                name="amenities"
                placeholder="Amenities: AC, WiFi, TV"
                value={form.amenities}
                onChange={handleChange}
                className={fieldClass}
              />
              <p className="mt-1.5 text-sm text-gray-500">
                Separate each amenity with a comma.
              </p>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="description" className={labelClass}>
                Description
              </label>
              <textarea
                id="description"
                name="description"
                rows={4}
                placeholder="Description"
                value={form.description}
                onChange={handleChange}
                className={`${fieldClass} resize-y`}
              />
            </div>

            <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row">
              <button
                type="submit"
                disabled={saving}
                className="rounded-md bg-[#c9a45c] px-8 py-3 font-serif tracking-wide text-[#0e2a4a] transition-colors duration-300 hover:bg-[#b48f4a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e2a4a] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Saving..." : editingId ? "Update Room" : "Add Room"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  disabled={saving}
                  className="rounded-md border border-gray-300 bg-white px-8 py-3 font-serif tracking-wide text-gray-700 transition-colors duration-300 hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a45c] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Room list */}
        <section>
          <h2 className="mb-6 font-serif text-2xl text-[#0e2a4a]">All Rooms</h2>

          {loading ? (
            <p className="py-10 text-center text-gray-600" role="status">
              Loading rooms...
            </p>
          ) : rooms.length === 0 ? (
            !error && (
              <p className="rounded-lg bg-white px-6 py-10 text-center text-gray-600 shadow-md">
                No rooms yet. Add your first room above.
              </p>
            )
          ) : (
            <ul className="space-y-4">
              {rooms.map((room) => {
                const confirming = confirmingId === room._id;
                const busy = deletingId === room._id;

                return (
                  <li
                    key={room._id}
                    className={`flex flex-col gap-4 rounded-lg bg-white p-4 shadow-md sm:flex-row sm:items-center sm:p-5 ${
                      editingId === room._id ? "ring-2 ring-[#c9a45c]" : ""
                    }`}
                  >
                    <img
                      src={room.image || FALLBACK_IMAGE}
                      alt=""
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = FALLBACK_IMAGE;
                      }}
                      className="h-40 w-full shrink-0 rounded bg-gray-200 object-cover sm:h-20 sm:w-28"
                    />

                    <div className="min-w-0 flex-1">
                      <h3 className="font-serif text-xl text-[#0e2a4a]">
                        Room {room.roomNumber}
                      </h3>
                      <p className="text-gray-600">{room.roomType}</p>
                      <p className="mt-1 font-medium text-[#0e2a4a]">
                        {CURRENCY}
                        {room.price}
                        <span className="ml-1 text-sm font-normal text-gray-500">
                          / night
                        </span>
                      </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                      {confirming ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleDelete(room._id)}
                            disabled={busy}
                            className="rounded-md bg-red-600 px-5 py-2.5 font-serif tracking-wide text-white transition-colors duration-300 hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {busy ? "Deleting..." : "Yes, delete"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmingId(null)}
                            disabled={busy}
                            className="rounded-md border border-gray-300 bg-white px-5 py-2.5 font-serif tracking-wide text-gray-700 transition-colors duration-300 hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a45c] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            Keep
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => handleEdit(room)}
                            aria-label={`Edit room ${room.roomNumber}`}
                            className="rounded-md bg-[#c9a45c] px-5 py-2.5 font-serif tracking-wide text-[#0e2a4a] transition-colors duration-300 hover:bg-[#b48f4a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e2a4a] focus-visible:ring-offset-2"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmingId(room._id)}
                            aria-label={`Delete room ${room.roomNumber}`}
                            className="rounded-md border border-red-300 bg-white px-5 py-2.5 font-serif tracking-wide text-red-700 transition-colors duration-300 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
};

export default ManageRooms;
