import { CalendarIcon, MapPin, Search } from "lucide-react";
import { useState } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import BikeCard from "@/components/BikeCard";
import { useRouter } from "next/router";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

import BikeCardSkeleton from "@/components/BikeCardSkeleton";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import React from "react";
import { cn } from "@/lib/utils";
import Autocomplete from "react-google-autocomplete";

export default function Home() {
  return (
    <div>
      <div className="bg-primary py-10 sm:py-20 px-4 relative">
        <img
          className="absolute object-cover z-0 opacity-35 left-0 w-full top-0 h-full"
          src="/pattern.png"
          alt=""
        />
        <div className="relative z-40">
          <div className="max-w-4xl mx-auto text-center text-white mb-8">
            <h1 className="md:text-4xl text-2xl leading-9 md:leading-[60px] font-bold mb-4">
              Rent bikes from Europe's largest online bike rental platform
            </h1>
          </div>
          <SearchBar />
        </div>
      </div>
      <FrequentlyBooked />
      <PopularCities />
      <RecentryBooked />
    </div>
  );
}

function SearchBar() {
  const router = useRouter();

  const [date, setDate] = useState<any | undefined>({
    from: null,
    to: null,
  });

  const [address, setAddress] = useState<any>({
    formatted_address: "",
    latitude: 0,
    longitude: 0,
  });

  const [quantity, setQuantity] = useState<any>("");
  
  const [errors, setErrors] = useState<{
    address?: string;
    date?: string;
    quantity?: string;
  }>({});

  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);

  const handleSearch = () => {
    setHasAttemptedSubmit(true);
    const newErrors: typeof errors = {};

    // Validate address
    if (!address?.formatted_address || address?.formatted_address.trim() === "") {
      newErrors.address = "Please select a location";
    }

    // Validate dates
    if (!date?.from || !date?.to) {
      newErrors.date = "Please select both start and end dates";
    } else {
      // Check if dates are in the past
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const fromDate = new Date(date.from);
      fromDate.setHours(0, 0, 0, 0);
      
      if (fromDate < today) {
        newErrors.date = "Start date cannot be in the past";
      }
    }

    // Validate quantity
    if (!quantity || quantity.trim() === "" || parseInt(quantity) < 1) {
      newErrors.quantity = "Please enter a valid number of bikes (minimum 1)";
    }

    // Set errors
    setErrors(newErrors);

    // If there are errors, don't proceed
    if (Object.keys(newErrors).length > 0) {
      // Scroll to first error field for better UX
      setTimeout(() => {
        const firstErrorField = document.querySelector('[class*="border-red-500"]');
        if (firstErrorField) {
          firstErrorField.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }, 100);
      return;
    }

    // Clear errors and proceed with search
    setErrors({});
    setHasAttemptedSubmit(false);
    router.push(
      `/search?address=${
        address?.formatted_address
      }&numberOfBikes=${quantity}&from=${format(
        date?.from,
        "yyyy-MM-dd"
      )}&to=${format(date?.to, "yyyy-MM-dd")}&latitude=${
        address?.latitude
      }&longitude=${address?.longitude}`
    );
  };

  const isFormValid = () => {
    return (
      address?.formatted_address &&
      date?.from &&
      date?.to &&
      quantity &&
      parseInt(quantity) >= 1
    );
  };

  return (
    <>
      <div className="flex flex-col sm:flex-row items-center gap-4 bg-white rounded-lg sm:rounded-full p-2 shadow-lg max-w-4xl mx-auto">
        <div className={cn(
          "flex-1 sm:border-l-0 sm:border-r-0 sm:rounded-none sm:border-y-0 rounded-lg text-sm sm:w-fit border w-full sm:bg-white bg-slate-100 flex flex-col transition-colors",
          errors.address && "border-red-500"
        )}>
          <div className="flex items-center px-4">
            <Search className={cn(
              "h-5 w-5",
              errors.address ? "text-red-400" : "text-gray-400"
            )} />
            <Autocomplete
              apiKey={"AIzaSyDmgrmJuvPpY95DES70wZfBFJMh4E-6xcc"}
              placeholder="Enter a location"
              onPlaceSelected={(place) => {
                setAddress({
                  formatted_address: place?.formatted_address,
                  latitude: place?.geometry?.location.lat(),
                  longitude: place?.geometry?.location.lng(),
                });
                // Clear error when address is selected
                if (errors.address) {
                  setErrors((prev) => ({ ...prev, address: undefined }));
                }
              }}
              options={{
                types: ["geocode"], // Focus on geographic addresses
                fields: ["address_components", "geometry", "formatted_address"],
                strictBounds: false,
                componentRestrictions: { country: [] },
              }}
              className={cn(
                "w-full bg-transparent p-2 focus:outline-none",
                errors.address && "text-red-500"
              )}
              style={{ width: "100%" }}
            />
          </div>
          {errors.address && (
            <p className="text-xs text-red-500 px-4 pb-1 font-medium">{errors.address}</p>
          )}
        </div>

        <div className={cn(
          "flex-1 sm:border-r-0 sm:rounded-none sm:border-y-0 rounded-lg text-sm sm:w-fit border sm:bg-white w-full bg-slate-100 flex flex-col transition-colors",
          errors.date && "border-red-500"
        )}>
          <Popover>
            <PopoverTrigger asChild>
              <a className={cn(
                "flex items-center gap-2 font-medium cursor-pointer px-4 py-2",
                errors.date ? "text-red-500" : "text-gray-500"
              )}>
                <CalendarIcon className={cn(
                  "h-5 w-5",
                  errors.date ? "text-red-400" : "text-gray-400"
                )} />
                {date?.from && date?.to ? (
                  <span className="ml-2">
                    {format(date.from, "dd MMM")} - {format(date.to, "dd MMM")}
                  </span>
                ) : (
                  <span className="ml-2">Select Dates</span>
                )}
              </a>
            </PopoverTrigger>
            <PopoverContent side="bottom" sideOffset={20} className="p-0">
              <Calendar
                mode="range"
                selected={date}
                onSelect={(selectedDate) => {
                  setDate(selectedDate);
                  // Clear error when date is selected
                  if (errors.date) {
                    setErrors((prev) => ({ ...prev, date: undefined }));
                  }
                }}
                numberOfMonths={2}
                pagedNavigation
                showOutsideDays={false}
                fromDate={new Date()}
                fromMonth={new Date()}
                defaultMonth={new Date()}
                disabled={(date) => {
                  const today = new Date();
                  today.setHours(0, 0, 0, 0);
                  const dateToCheck = new Date(date);
                  dateToCheck.setHours(0, 0, 0, 0);
                  return dateToCheck < today;
                }}
                className="rounded-md border p-2"
              />
            </PopoverContent>
          </Popover>
          {errors.date && (
            <p className="text-xs text-red-500 px-4 pb-1 font-medium">{errors.date}</p>
          )}
        </div>

        <div className={cn(
          "flex-1 sm:border-r-0 sm:rounded-none sm:border-y-0 !border-l rounded-lg text-sm sm:w-fit border sm:bg-white w-full bg-slate-100 flex flex-col transition-colors",
          errors.quantity && "border-red-500"
        )}>
          <input
            type="number"
            placeholder="Number of bikes"
            min="1"
            className={cn(
              "w-full p-2 bg-transparent focus:outline-none",
              errors.quantity && "text-red-500"
            )}
            value={quantity}
            onChange={(e) => {
              setQuantity(e.target.value);
              // Clear error when quantity is entered
              if (errors.quantity) {
                setErrors((prev) => ({ ...prev, quantity: undefined }));
              }
            }}
          />
          {errors.quantity && (
            <p className="text-xs text-red-500 px-4 pb-1 font-medium">{errors.quantity}</p>
          )}
        </div>

        <button
          onClick={handleSearch}
          className={cn(
            "bg-primary hover:bg-[#307448] sm:w-fit w-full text-white px-6 py-2 rounded-full cursor-pointer transition-all duration-200",
            !isFormValid() && hasAttemptedSubmit && "animate-pulse ring-2 ring-red-400 ring-offset-2",
            !isFormValid() && !hasAttemptedSubmit && "opacity-90"
          )}
          title={!isFormValid() ? "Please fill in all required fields" : ""}
        >
          Search
        </button>
      </div>
    </>
  );
}

function FrequentlyBooked() {
  const { data = [], status } = useQuery({
    queryKey: ["bikes"],
    queryFn: () =>
      api.get("/bikes/frequently-booked").then(({ data }) => data?.data),
  });
  return (
    <Carousel className="w-full">
      <div className="relative px-3 max-w-6xl mx-auto my-10">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-bold">Frequently Booked</h2>
          <div className="flex gap-2">
            <CarouselPrevious className="rounded-full" />
            <CarouselNext className="rounded-full" />
          </div>
        </div>

        {status === "loading" && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((e) => {
                return <BikeCardSkeleton />;
              })}
            </div>
          </>
        )}

        {status === "success" && (
          <CarouselContent className="-ml-1">
            {data?.map((bike, index) => (
              <CarouselItem
                key={index}
                className="pl-1 md:basis-1/2 lg:basis-1/4"
              >
                <div className="p-1 h-full">
                  <BikeCard bike={bike} />
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
        )}
      </div>
    </Carousel>
  );
}

function RecentryBooked() {
  const { data = [], status } = useQuery({
    queryKey: ["recent-booked"],
    queryFn: () =>
      api.get("/bikes/recent-booked").then(({ data }) => data?.data),
  });
  return (
    <Carousel className="w-full">
      <div className="relative px-3 max-w-6xl mx-auto my-10">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">Recentry Booked</h2>
          <div className="flex gap-2">
            <CarouselPrevious className="rounded-full" />
            <CarouselNext className="rounded-full" />
          </div>
        </div>

        {status === "loading" && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((e) => {
                return <BikeCardSkeleton />;
              })}
            </div>
          </>
        )}

        {status === "success" && (
          <CarouselContent className="-ml-1">
            {data?.map((bike, index) => (
              <CarouselItem
                key={index}
                className="pl-1 md:basis-1/2 lg:basis-1/4"
              >
                <div className="p-1 h-full">
                  <BikeCard bike={bike} />
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
        )}
      </div>
    </Carousel>
  );
}

interface City {
  name: string;
  country: string;
}

const cities: any[] = [
  // Popular Swedish Cities
  {
    name: "Stockholm",
    country: "Sweden",
    meta: {
      formatted_address: "Stockholm, Sweden",
      latitude: 59.3293,
      longitude: 18.0686,
    },
  },
  {
    name: "Göteborg",
    country: "Sweden",
    meta: {
      formatted_address: "Göteborg, Sweden",
      latitude: 57.7089,
      longitude: 11.9746,
    },
  },
  {
    name: "Malmö",
    country: "Sweden",
    meta: {
      formatted_address: "Malmö, Sweden",
      latitude: 55.6059,
      longitude: 13.0007,
    },
  },
  {
    name: "Uppsala",
    country: "Sweden",
    meta: {
      formatted_address: "Uppsala, Sweden",
      latitude: 59.8586,
      longitude: 17.6389,
    },
  },
  {
    name: "Lund",
    country: "Sweden",
    meta: {
      formatted_address: "Lund, Sweden",
      latitude: 55.7029,
      longitude: 13.1929,
    },
  },
  {
    name: "Västerås",
    country: "Sweden",
    meta: {
      formatted_address: "Västerås, Sweden",
      latitude: 59.6099,
      longitude: 16.5448,
    },
  },
  {
    name: "Örebro",
    country: "Sweden",
    meta: {
      formatted_address: "Örebro, Sweden",
      latitude: 59.2741,
      longitude: 15.2066,
    },
  },
  {
    name: "Linköping",
    country: "Sweden",
    meta: {
      formatted_address: "Linköping, Sweden",
      latitude: 58.4108,
      longitude: 15.6214,
    },
  },
  {
    name: "Helsingborg",
    country: "Sweden",
    meta: {
      formatted_address: "Helsingborg, Sweden",
      latitude: 56.0467,
      longitude: 12.6945,
    },
  },
  {
    name: "Jönköping",
    country: "Sweden",
    meta: {
      formatted_address: "Jönköping, Sweden",
      latitude: 57.7815,
      longitude: 14.1562,
    },
  },
  {
    name: "Norrköping",
    country: "Sweden",
    meta: {
      formatted_address: "Norrköping, Sweden",
      latitude: 58.5877,
      longitude: 16.1924,
    },
  },
  {
    name: "Umeå",
    country: "Sweden",
    meta: {
      formatted_address: "Umeå, Sweden",
      latitude: 63.8258,
      longitude: 20.2630,
    },
  },
  {
    name: "Gävle",
    country: "Sweden",
    meta: {
      formatted_address: "Gävle, Sweden",
      latitude: 60.6749,
      longitude: 17.1413,
    },
  },
  {
    name: "Karlstad",
    country: "Sweden",
    meta: {
      formatted_address: "Karlstad, Sweden",
      latitude: 59.3793,
      longitude: 13.5036,
    },
  },
  {
    name: "Luleå",
    country: "Sweden",
    meta: {
      formatted_address: "Luleå, Sweden",
      latitude: 65.5842,
      longitude: 22.1547,
    },
  },
  // Major European Cities
  {
    name: "Amsterdam",
    country: "Netherlands",
    meta: {
      formatted_address: "Amsterdam, Netherlands",
      latitude: 52.3676,
      longitude: 4.9041,
    },
  },
  {
    name: "Barcelona",
    country: "Spain",
    meta: {
      formatted_address: "Barcelona, Spain",
      latitude: 41.3851,
      longitude: 2.1734,
    },
  },
  {
    name: "Paris",
    country: "France",
    meta: {
      formatted_address: "Paris, France",
      latitude: 48.8566,
      longitude: 2.3522,
    },
  },
  {
    name: "Hamburg",
    country: "Germany",
    meta: {
      formatted_address: "Hamburg, Germany",
      latitude: 53.5511,
      longitude: 9.9937,
    },
  },
  {
    name: "München",
    country: "Germany",
    meta: {
      formatted_address: "Munich, Germany",
      latitude: 48.1351,
      longitude: 11.5820,
    },
  },
];

const PopularCities: React.FC = () => {
  const router = useRouter();
  return (
    <div className="bg-gradient-to-br bg-primary py-12 sm:px-6 lg:px-8">
      <div className="max-w-6xl px-4  mx-auto">
        <div className="flex items-center gap-2 mb-8">
          <MapPin className="w-5 h-5 text-white" />
          <h2 className="text-xl font-bold text-white">Popular Cities</h2>
        </div>

        <div className="flex flex-wrap gap-3">
          {cities.map((city) => (
            <button
              onClick={() => {
                if (city.meta) {
                  router.push(
                    `/search?address=${city.meta.formatted_address}&latitude=${city.meta.latitude}&longitude=${city.meta.longitude}`
                  );
                }
              }}
              key={city.name}
              className="inline-flex items-center px-4 py-2 bg-white rounded-md 
                         text-gray-800 hover:bg-gray-100 transition-all duration-200 
                         transform hover:scale-105 hover:shadow-lg"
            >
              <span className="text-sm font-medium">{city.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
