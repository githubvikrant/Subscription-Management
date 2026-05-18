import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

export default function SubscriptionForm({ onSubmit, defaultValues, onCancel }) {
  const validationSchema = Yup.object().shape({
    user_email: Yup.string().email("Invalid email").required("Email required"),
    plan_name: Yup.string().required("Plan name required"),
    start_date: Yup.date().required("Start date required"),
    end_date: Yup.date()
      .min(Yup.ref("start_date"), "End date must be after start date")
      .required("End date required"),
    monthly_cost: Yup.number().min(0, "Must be positive").required(),
    status: Yup.string()
      .oneOf(["Active", "Expired", "Cancelled"], "Invalid status")
      .required(),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues,
  });

  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Email</label>
        <input
          {...register("user_email")}
          placeholder="jane.doe@email.com"
          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500"
        />
        <p className="mt-1 text-sm text-red-600">{errors.user_email?.message}</p>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Plan Name</label>
        <input
          {...register("plan_name")}
          placeholder="Pro / Enterprise"
          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500"
        />
        <p className="mt-1 text-sm text-red-600">{errors.plan_name?.message}</p>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Start Date</label>
        <input
          type="date"
          {...register("start_date")}
          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-500"
        />
        <p className="mt-1 text-sm text-red-600">{errors.start_date?.message}</p>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">End Date</label>
        <input
          type="date"
          {...register("end_date")}
          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-500"
        />
        <p className="mt-1 text-sm text-red-600">{errors.end_date?.message}</p>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Monthly Cost</label>
        <div className="relative">
          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">$</span>
          <input
            type="number"
            step="0.01"
            {...register("monthly_cost")}
            placeholder="0.00"
            className="w-full rounded-lg border border-gray-300 bg-white pl-7 pr-3 py-2 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
        <p className="mt-1 text-sm text-red-600">{errors.monthly_cost?.message}</p>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Status</label>
        <select
          {...register("status")}
          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          <option value="">Select status</option>
          <option value="Active">Active</option>
          <option value="Expired">Expired</option>
          <option value="Cancelled">Cancelled</option>
        </select>
        <p className="mt-1 text-sm text-red-600">{errors.status?.message}</p>
      </div>

      <div className="sm:col-span-2 mt-2 flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700"
        >
          Save
        </button>
      </div>
    </form>
  );
}
