import { Link } from "react-router-dom";
import {
  FaBath,
  FaBed,
  FaCheck,
  FaFan,
  FaTv,
  FaUserGroup,
  FaWifi,
} from "react-icons/fa6";

// Edit these to match your project
const CURRENCY = "$";
const FALLBACK_IMAGE = "/img/room-1.jpg";

const AMENITY_ICONS = {
  wifi: FaWifi,
  "free wifi": FaWifi,
  ac: FaFan,
  "air conditioning": FaFan,
  bed: FaBed,
  bath: FaBath,
  bathroom: FaBath,
  tv: FaTv,
};

const getAmenityIcon = (name) =>
  AMENITY_ICONS[String(name).toLowerCase()] || FaCheck;

const RoomCard = ({ room }) => {
  const title = room.name || room.title || `${room.roomType} Room`;
  const image = room.image || room.images?.[0] || FALLBACK_IMAGE;

  const amenities = Array.isArray(room.amenities) ? room.amenities : [];

  const features = [
    ...(room.capacity
      ? [
          {
            Icon: FaUserGroup,
            label: `${room.capacity} ${room.capacity > 1 ? "Guests" : "Guest"}`,
          },
        ]
      : []),
    ...amenities.slice(0, 3).map((name) => ({
      Icon: getAmenityIcon(name),
      label: name,
    })),
  ].slice(0, 4);

  return (
    <article className="group flex h-full flex-col gap-4 rounded-lg bg-white p-4 shadow-md transition-shadow duration-500 hover:shadow-xl sm:flex-row sm:p-5">
      {/* Price and features */}
      <div className="flex shrink-0 overflow-hidden rounded bg-slate-100 text-center sm:w-20 sm:flex-col sm:justify-between sm:pb-4">
        <div className="bg-[#c9a45c] px-5 py-3 text-[#0e2a4a] sm:px-0">
          <p className="text-lg font-semibold">
            {CURRENCY}
            {room.price}
          </p>
          <small className="text-xs">Per Night</small>
        </div>

        <div className="flex flex-1 items-center justify-around gap-2 px-3 py-2 sm:contents">
          {features.map(({ Icon, label }) => (
            <div
              key={label}
              className="flex flex-col items-center px-1 text-[#0e2a4a]"
            >
              <Icon className="text-[#c9a45c]" aria-hidden="true" />
              <p className="mt-1 break-words text-xs leading-tight">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Details */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="relative mb-3 overflow-hidden rounded bg-gray-200">
          <img
            src={image}
            alt={title}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = FALLBACK_IMAGE;
            }}
            className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
          {room.roomType && (
            <span className="absolute left-0 top-0 bg-[#0e2a4a]/60 px-3 py-1 text-sm text-white">
              {room.roomType}
            </span>
          )}
        </div>

        <h2 className="font-serif text-xl text-[#0e2a4a]">{title}</h2>

        {room.roomNumber && (
          <p className="text-sm text-gray-500">Room {room.roomNumber}</p>
        )}

        {room.description && (
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-gray-600">
            {room.description}
          </p>
        )}

        <div className="mt-auto pt-4">
          <Link
            to={`/rooms/${room._id}`}
            className="inline-flex w-full items-center justify-center rounded-md bg-[#c9a45c] px-4 py-2.5 font-serif tracking-wide text-[#0e2a4a] transition-colors duration-300 hover:bg-[#b48f4a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e2a4a] focus-visible:ring-offset-2"
          >
            Check Availability
          </Link>
        </div>
      </div>
    </article>
  );
};

export default RoomCard;
