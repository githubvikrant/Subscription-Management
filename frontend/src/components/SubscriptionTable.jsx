import React from "react";

export default function SubscriptionTable({ subscriptions, onEdit, onDelete }) {
  const calculateRemainingDays = (endDate) => {
    const today = new Date();
    const end = new Date(endDate);
    const diffTime = end - today;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[800px] text-left">
          <thead className="bg-gray-50 text-sm text-gray-600">
            <tr>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium hidden lg:table-cell">Plan</th>
              <th className="px-4 py-3 font-medium hidden md:table-cell">Start</th>
              <th className="px-4 py-3 font-medium hidden md:table-cell">End</th>
              <th className="px-4 py-3 font-medium hidden lg:table-cell">Monthly Cost</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium hidden md:table-cell">Remaining Days</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm">
            {subscriptions.map((sub) => {
              const remainingDays = calculateRemainingDays(sub.end_date);
              const badgeColor =
                remainingDays < 0
                  ? "bg-red-100 text-red-700 ring-red-600/20"
                  : sub.status === "Active"
                  ? "bg-green-100 text-green-700 ring-green-600/20"
                  : "bg-gray-100 text-gray-700 ring-gray-600/20";

              return (
                <tr key={sub.subscription_id}>
                  <td className="px-4 py-3 text-gray-800 whitespace-normal break-words">{sub.user_email}</td>
                  <td className="px-4 py-3 text-gray-800 hidden lg:table-cell">{sub.plan_name}</td>
                  <td className="px-4 py-3 text-gray-700 hidden md:table-cell">{sub.start_date}</td>
                  <td className="px-4 py-3 text-gray-700 hidden md:table-cell">{sub.end_date}</td>
                  <td className="px-4 py-3 font-medium text-gray-900 hidden lg:table-cell">${sub.monthly_cost}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${badgeColor}`}>
                      {sub.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
                      remainingDays < 0
                        ? "bg-red-50 text-red-700 ring-red-600/20"
                        : remainingDays <= 7
                        ? "bg-amber-50 text-amber-700 ring-amber-600/20"
                        : "bg-sky-50 text-sky-700 ring-sky-600/20"
                    }`}>
                      {remainingDays}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <button
                        className="inline-flex items-center justify-center rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 w-full sm:w-auto"
                        onClick={() => onEdit(sub)}
                      >
                        Edit
                      </button>
                      <button
                        className="inline-flex items-center justify-center rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 w-full sm:w-auto"
                        onClick={() => onDelete(sub)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
