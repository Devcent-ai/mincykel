import { Info, Loader2 } from "lucide-react";
import React, { useState } from "react";
import { CreditCard } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { useMutation, useQuery } from "@tanstack/react-query";
import getFileUrl from "@/lib/getFileUrl";
import { differenceInCalendarDays, format } from "date-fns";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useAuth } from "@/context/auth.context";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";

export default function Checkout() {
  const searchParams = useSearchParams();
  const { user } = useAuth();

  const bikeId = searchParams.get("bike");
  const quantity = searchParams.get("quantity");
  const startDate = searchParams.get("startDate");
  const endDate = searchParams.get("endDate");

  const dateRange = {
    from: new Date(startDate),
    to: new Date(endDate),
  };

  const { data: bike, status } = useQuery({
    queryKey: ["bike", bikeId],
    queryFn: async () => {
      const response = await api.get(`/bikes/${bikeId}`);
      return response?.data?.data;
    },
  });

  const days = dateRange.to
    ? differenceInCalendarDays(dateRange.to, dateRange.from)
    : 0;
  const total = bike?.dailyRate * days;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-6">
          {status === "success" && (
            <OrderDetails bike={bike} quantity={quantity} />
          )}

          <LesseeInformationSection 
            user={user}
            bikeId={bikeId}
            startDate={startDate}
            endDate={endDate}
            days={days}
            total={total}
            bike={bike}
          />
        </div>

        <div>
          <OrderSummary
            dateRange={`${format(dateRange.from, "dd MMM, HH:mm")} - ${format(
              dateRange.to,
              "dd MMM, HH:mm"
            )}`}
            subtotal={bike?.dailyRate}
            discount={0}
            bike={bike}
            days={days}
            total={total}
            quantity={quantity}
          />
        </div>
      </div>
    </div>
  );
}

interface LesseeInformationSectionProps {
  user: any;
  bikeId: string;
  startDate: string;
  endDate: string;
  days: number;
  total: number;
  bike: any;
}

function LesseeInformationSection({
  user,
  bikeId,
  startDate,
  endDate,
  days,
  total,
  bike,
}: LesseeInformationSectionProps) {
  const [formData, setFormData] = useState({
    // Contact Information
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    email: user?.email || "",
    phone: user?.phone || "",
    
    // Address
    street: "",
    zipCode: "",
    city: "",
    country: "",
    
    // Identification
    governmentId: user?.governmentId || "",
    personalNumber: user?.personalNumber || "",
    
    // Emergency Contact
    emergencyContactName: user?.emergencyContactName || "",
    emergencyContactPhone: user?.emergencyContactPhone || "",
    emergencyContactEmail: user?.emergencyContactEmail || "",
    emergencyContactRelation: user?.emergencyContactRelation || "",
    
    // Intended Use
    intendedUse: "",
    
    // Terms Agreement
    termsAgreed: false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.firstName.trim()) newErrors.firstName = "First name is required";
    if (!formData.lastName.trim()) newErrors.lastName = "Last name is required";
    if (!formData.email.trim()) newErrors.email = "Email is required";
    if (!formData.phone.trim()) newErrors.phone = "Phone number is required";
    if (!formData.street.trim()) newErrors.street = "Street address is required";
    if (!formData.zipCode.trim()) newErrors.zipCode = "Zip code is required";
    if (!formData.city.trim()) newErrors.city = "City is required";
    if (!formData.country.trim()) newErrors.country = "Country is required";
    if (!formData.governmentId.trim()) newErrors.governmentId = "Government ID is required";
    if (!formData.emergencyContactName.trim()) newErrors.emergencyContactName = "Emergency contact name is required";
    if (!formData.emergencyContactPhone.trim()) newErrors.emergencyContactPhone = "Emergency contact phone is required";
    if (!formData.intendedUse.trim()) newErrors.intendedUse = "Please describe intended use";
    if (!formData.termsAgreed) newErrors.termsAgreed = "You must agree to the terms";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const createBookingMutation = useMutation({
    mutationFn: async (data: any) => {
      // First update user profile with emergency contact and government ID
      await api.put("/auth/profile", {
        governmentId: data.governmentId,
        emergencyContactName: data.emergencyContactName,
        emergencyContactPhone: data.emergencyContactPhone,
        emergencyContactEmail: data.emergencyContactEmail,
        emergencyContactRelation: data.emergencyContactRelation,
      });

      // Create booking
      const bookingResponse = await api.post("/booking/create", {
        bikeId: bikeId,
        startTime: startDate,
        endTime: endDate,
        totalAmount: total,
        days: days,
        intendedUse: data.intendedUse,
        termsAgreed: true,
        termsAgreedAt: new Date().toISOString(),
      });

      return bookingResponse.data;
    },
    onSuccess: (data) => {
      if (data.url) {
        window.location.href = data.url;
      } else {
        toast.success("Booking created successfully!");
      }
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to create booking");
    },
  });

  const handleSubmit = () => {
    if (!validateForm()) {
      toast.error("Please fill in all required fields");
      return;
    }
    createBookingMutation.mutate(formData);
  };

  return (
    <div className="space-y-6">
      {/* Contact Information */}
      <div className="bg-white p-6 border rounded-lg shadow-sm">
        <h2 className="text-lg font-semibold mb-6">Contact Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              First Name<span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.firstName}
              onChange={(e) => handleChange("firstName", e.target.value)}
              className={`w-full p-3 border rounded-lg ${errors.firstName ? "border-red-500" : ""}`}
              placeholder="First name"
            />
            {errors.firstName && <p className="text-xs text-red-500 mt-1">{errors.firstName}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Last Name<span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.lastName}
              onChange={(e) => handleChange("lastName", e.target.value)}
              className={`w-full p-3 border rounded-lg ${errors.lastName ? "border-red-500" : ""}`}
              placeholder="Last name"
            />
            {errors.lastName && <p className="text-xs text-red-500 mt-1">{errors.lastName}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email<span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => handleChange("email", e.target.value)}
              className={`w-full p-3 border rounded-lg ${errors.email ? "border-red-500" : ""}`}
              placeholder="email@example.com"
            />
            {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone Number<span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => handleChange("phone", e.target.value)}
              className={`w-full p-3 border rounded-lg ${errors.phone ? "border-red-500" : ""}`}
              placeholder="+46 70 123 45 67"
            />
            {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
          </div>
        </div>
      </div>

      {/* Address */}
      <div className="bg-white p-6 border rounded-lg shadow-sm">
        <h2 className="text-lg font-semibold mb-6">Address</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Street and Number<span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.street}
              onChange={(e) => handleChange("street", e.target.value)}
              className={`w-full p-3 border rounded-lg ${errors.street ? "border-red-500" : ""}`}
              placeholder="Street address"
            />
            {errors.street && <p className="text-xs text-red-500 mt-1">{errors.street}</p>}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Zip Code<span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.zipCode}
                onChange={(e) => handleChange("zipCode", e.target.value)}
                className={`w-full p-3 border rounded-lg ${errors.zipCode ? "border-red-500" : ""}`}
                placeholder="12345"
              />
              {errors.zipCode && <p className="text-xs text-red-500 mt-1">{errors.zipCode}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                City<span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => handleChange("city", e.target.value)}
                className={`w-full p-3 border rounded-lg ${errors.city ? "border-red-500" : ""}`}
                placeholder="Stockholm"
              />
              {errors.city && <p className="text-xs text-red-500 mt-1">{errors.city}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Country<span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.country}
                onChange={(e) => handleChange("country", e.target.value)}
                className={`w-full p-3 border rounded-lg ${errors.country ? "border-red-500" : ""}`}
                placeholder="Sweden"
              />
              {errors.country && <p className="text-xs text-red-500 mt-1">{errors.country}</p>}
            </div>
          </div>
        </div>
      </div>

      {/* Identification */}
      <div className="bg-white p-6 border rounded-lg shadow-sm">
        <h2 className="text-lg font-semibold mb-6">Identification</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Government ID (Driver's License/Passport)<span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.governmentId}
              onChange={(e) => handleChange("governmentId", e.target.value)}
              className={`w-full p-3 border rounded-lg ${errors.governmentId ? "border-red-500" : ""}`}
              placeholder="ID number"
            />
            {errors.governmentId && <p className="text-xs text-red-500 mt-1">{errors.governmentId}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Personal Number (Optional)
            </label>
            <input
              type="text"
              value={formData.personalNumber}
              onChange={(e) => handleChange("personalNumber", e.target.value)}
              className="w-full p-3 border rounded-lg"
              placeholder="Personal number"
            />
          </div>
        </div>
      </div>

      {/* Emergency Contact */}
      <div className="bg-white p-6 border rounded-lg shadow-sm">
        <h2 className="text-lg font-semibold mb-6">Emergency Contact</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Name<span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.emergencyContactName}
              onChange={(e) => handleChange("emergencyContactName", e.target.value)}
              className={`w-full p-3 border rounded-lg ${errors.emergencyContactName ? "border-red-500" : ""}`}
              placeholder="Full name"
            />
            {errors.emergencyContactName && <p className="text-xs text-red-500 mt-1">{errors.emergencyContactName}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Relationship
            </label>
            <input
              type="text"
              value={formData.emergencyContactRelation}
              onChange={(e) => handleChange("emergencyContactRelation", e.target.value)}
              className="w-full p-3 border rounded-lg"
              placeholder="Spouse, Friend, etc."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone<span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              value={formData.emergencyContactPhone}
              onChange={(e) => handleChange("emergencyContactPhone", e.target.value)}
              className={`w-full p-3 border rounded-lg ${errors.emergencyContactPhone ? "border-red-500" : ""}`}
              placeholder="+46 70 123 45 67"
            />
            {errors.emergencyContactPhone && <p className="text-xs text-red-500 mt-1">{errors.emergencyContactPhone}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email (Optional)
            </label>
            <input
              type="email"
              value={formData.emergencyContactEmail}
              onChange={(e) => handleChange("emergencyContactEmail", e.target.value)}
              className="w-full p-3 border rounded-lg"
              placeholder="email@example.com"
            />
          </div>
        </div>
      </div>

      {/* Intended Use */}
      <div className="bg-white p-6 border rounded-lg shadow-sm">
        <h2 className="text-lg font-semibold mb-6">Intended Use</h2>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Please describe how, where, and what the bike will be used for<span className="text-red-500">*</span>
          </label>
          <Textarea
            value={formData.intendedUse}
            onChange={(e) => handleChange("intendedUse", e.target.value)}
            className={`w-full p-3 border rounded-lg min-h-[100px] ${errors.intendedUse ? "border-red-500" : ""}`}
            placeholder="e.g., Daily commuting to work, weekend city exploration, short trips around Stockholm..."
          />
          {errors.intendedUse && <p className="text-xs text-red-500 mt-1">{errors.intendedUse}</p>}
        </div>
      </div>

      {/* Terms Agreement */}
      <div className="bg-white p-6 border rounded-lg shadow-sm">
        <div className="flex items-start gap-3">
          <Checkbox
            checked={formData.termsAgreed}
            onCheckedChange={(checked) => handleChange("termsAgreed", checked)}
            className="mt-1"
          />
          <div className="flex-1">
            <label className="text-sm font-medium text-gray-700">
              I agree to the Terms and Conditions of the lease agreement<span className="text-red-500">*</span>
            </label>
            {errors.termsAgreed && <p className="text-xs text-red-500 mt-1">{errors.termsAgreed}</p>}
            <p className="text-xs text-gray-500 mt-2">
              By checking this box, you acknowledge that you have read, understood, and agree to be bound by 
              the lease terms, including responsibilities for maintenance, insurance, and return conditions.
            </p>
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <div className="flex justify-end">
        <Button
          onClick={handleSubmit}
          disabled={createBookingMutation.isLoading}
          className="bg-primary text-white px-8 py-2 rounded-lg font-medium"
        >
          {createBookingMutation.isLoading && (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          )}
          Continue to Payment
        </Button>
      </div>
    </div>
  );
}

function OrderDetails({ bike, quantity }: any) {
  return (
    <div className="border p-3 rounded-lg mb-4">
      <h2 className="text-base font-semibold mb-4">Order Details</h2>

      <div className="flex gap-4">
        <img
          src={getFileUrl(bike?.images[0].path)}
          alt={`${bike.brand} ${bike.model}`}
          className="w-40 h-32 border object-contain rounded-lg"
        />

        <div className="flex-1">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-semibold text-[17px]">{bike.brand}</h3>
              <p className="text-gray-600">{bike.model}</p>
              <p className="text-gray-600">
                {bike.category} - {bike.size}
              </p>
            </div>
            <div className="text-right">
              <p className="font-semibold">{bike.dailyRate} SEK / day</p>
            </div>
          </div>

          <div className="mt-2">
            <p className="text-gray-600">Quantity: {quantity} Bike(s)</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function OrderSummary({
  dateRange,
  discount,
  bike,
  days,
  total,
  quantity,
}: any) {
  return (
    <div className="sticky top-20">
      <div className="bg-white p-4 rounded-lg border">
        <h2 className="text-base font-semibold mb-4">Booking overview</h2>

        <div className="bg-gray-100 p-3 rounded-lg mb-6">
          <span className="text-gray-600">{dateRange}</span>
        </div>

        <div className="space-y-3 mb-6">
          <div className="flex justify-between">
            <div className="flex items-center gap-2">
              <span>Days</span>
              <Info className="h-4 w-4 text-gray-400" />
            </div>
            <span> {days} </span>
          </div>
          <div className="flex justify-between">
            <div className="flex items-center gap-2">
              <span>Subtotal</span>
              <Info className="h-4 w-4 text-gray-400" />
            </div>
            <span>SEK {total} </span>
          </div>

          {discount > 0 && (
            <div className="flex justify-between text-green-600">
              <div className="flex items-center gap-2">
                <span>Discount</span>
                <Info className="h-4 w-4" />
              </div>
              <span>SEK -{discount} </span>
            </div>
          )}
        </div>

        <div className="border-t pt-4">
          <div className="flex justify-between font-bold text-lg mb-1">
            <span>Total amount</span>
            <span> SEK {total?.toFixed(2)}</span>
          </div>
          <p className="text-sm text-gray-500 text-right">incl. VAT</p>
        </div>
      </div>
    </div>
  );
}
