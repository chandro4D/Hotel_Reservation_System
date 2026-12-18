import { useEffect, useState } from "react";

import api from "../services/api";
import RoomCard from "../components/RoomCard";

const Rooms = () => {
  const [rooms, setRooms] = useState([]);
  const [roomType, setRoomType] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const loadRooms = async () => {
    setLoading(true);
    setLoadError("");

    try {
      const response = await api.get("/rooms", {
        params: {
          roomType: roomType || undefined,
        },
      });

      setRooms(response.data);
    } catch (error) {
      console.error(error);
      setLoadError("We couldn't load the rooms. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRooms();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    loadRooms();
  };

  return (
    <main className="min-h-screen bg-slate-100 px-4 pb-16 pt-32">
      <div className="mx-auto max-w-7xl">
        {/* Heading */}
        <header className="mx-auto mb-8 max-w-xl text-center">
          <h1 className="font-serif text-4xl text-[#0e2a4a] sm:text-5xl">
            Our Rooms
          </h1>
          <p className="mt-3 text-gray-600">
            Choose the room that fits your stay at Dream Hotel.
          </p>
        </header>

        {/* Filter */}
        <form
          onSubmit={handleSearch}
          className="mx-auto mb-10 flex max-w-xl flex-col gap-3 rounded-lg bg-white p-4 shadow-md sm:flex-row"
        >
          <label htmlFor="roomType" className="sr-only">
            Room type
          </label>
          <select
            id="roomType"
            value={roomType}
            onChange={(e) => setRoomType(e.target.value)}
            className="w-full flex-1 rounded-md border border-gray-300 bg-white px-4 py-3 text-gray-800 transition focus:border-[#c9a45c] focus:outline-none focus:ring-2 focus:ring-[#c9a45c]/40"
          >
            <option value="">All Rooms</option>

            <option value="Standard">Standard</option>

            <option value="Deluxe">Deluxe</option>

            <option value="Suite">Suite</option>
          </select>

          <button
            type="submit"
            disabled={loading}
            className="rounded-md bg-[#c9a45c] px-8 py-3 font-serif tracking-wide text-[#0e2a4a] transition-colors duration-300 hover:bg-[#b48f4a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e2a4a] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Search
          </button>
        </form>

        {/* Results */}
        {loading ? (
          <p className="py-16 text-center text-gray-600" role="status">
            Loading rooms...
          </p>
        ) : loadError ? (
          <div
            role="alert"
            className="mx-auto max-w-xl rounded-md border border-red-200 bg-red-50 px-4 py-3 text-center text-sm text-red-700"
          >
            {loadError}
          </div>
        ) : rooms.length === 0 ? (
          <p className="py-16 text-center text-gray-600">
            No rooms found. Try a different room type.
          </p>
        ) : (
          <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
            {rooms.map((room) => (
              <RoomCard key={room._id} room={room} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export default Rooms;
