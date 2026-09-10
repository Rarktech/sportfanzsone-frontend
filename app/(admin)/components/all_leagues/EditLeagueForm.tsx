"use client";
import { useState } from "react";
import InputGroup from "@/app/(admin)/components/InputGroup";
import TextareaGroup from "@/app/(admin)/components/TextareaGroup";
import { editLeagueSchema } from "@/lib/validation/editLeagueSchema";
import { Button } from "@/app/components/ui/button";
import DropzoneUploader from "@/app/(admin)/components/DropzoneUploader";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/app/components/ui/select";

import {
  DialogFooter,
  DialogClose,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/dialog";

import Swal from "sweetalert2";
import { League } from "@/types";

interface EditLeagueFormProps {
  league: League;
  setData?: React.Dispatch<React.SetStateAction<League[]>>;
}

export default function EditLeagueForm({
  league,
  setData,
}: EditLeagueFormProps) {
  const [form, setForm] = useState({
    name: league.name || "",
    description: league.description || "",
    logo: null as File | null,
    backgroundImage: null as File | null,
    sortOrder: league.sortOrder || null,
  });

  const [errors, setErrors] = useState<
    Partial<Record<keyof typeof form, string>>
  >({});

  const validateForm = () => {
    const result = editLeagueSchema.safeParse(form);
    if (!result.success) {
      const fieldErrors: typeof errors = {};
      result.error.issues.forEach((issue) => {
        const key = issue.path[0] as keyof typeof form;
        fieldErrors[key] = issue.message;
      });
      setErrors(fieldErrors);
      return false;
    }
    setErrors({});
    return true;
  };

  const handleChange = <K extends keyof typeof form>(
    key: K,
    value: (typeof form)[K]
  ) => {
    setForm((prev) => {
      const updatedForm = { ...prev, [key]: value };
      const result = editLeagueSchema.safeParse(updatedForm);
      if (!result.success) {
        const fieldError = result.error.issues.find(
          (issue) => issue.path[0] === key
        );
        setErrors((prevErrors) => ({
          ...prevErrors,
          [key]: fieldError?.message || "",
        }));
      } else {
        setErrors((prevErrors) => ({
          ...prevErrors,
          [key]: "",
        }));
      }
      return updatedForm;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    console.log("Form submitted:", form);
    e.preventDefault();

    if (!validateForm()) return;

    const Toast = Swal.mixin({
      toast: true,
      position: "bottom-end",
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true,
      didOpen: (toast) => {
        toast.onmouseenter = Swal.stopTimer;
        toast.onmouseleave = Swal.resumeTimer;
      },
    });

    try {
      const formData = new FormData();

      formData.append("name", form.name);
      formData.append("description", form.description);
      formData.append("sortOrder", form.sortOrder?.toString() || "");
      if (form.logo) formData.append("logo", form.logo);
      if (form.backgroundImage)
        formData.append("backgroundImage", form.backgroundImage);

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_DOMAIN_URL}/api/admin/edit_league/${league.id}`,
        {
          method: "POST",
          credentials: "include",
          body: formData,
        }
      );
      const data = await res.json();

      console.log("Response data:", res);
      console.log("Response data:", data);
      if (res.ok || data.status === "success") {
        Toast.fire({
          icon: "success",
          title: data.message || "League updated successfully!",
        });

        if (setData) {
          setData((prevData) =>
            prevData.map((u) =>
              u.id === league.id
                ? {
                    ...u,
                    ...form,
                    logo: form.logo ? URL.createObjectURL(form.logo) : u.logo,
                    backgroundImage: form.backgroundImage
                      ? URL.createObjectURL(form.backgroundImage)
                      : u.backgroundImage,
                  }
                : u
            )
          );
        }
      } else {
        if (data.message) {
          Toast.fire({
            icon: "error",
            title: data.message,
          });
        }
        if (data.errors?.length > 0) {
          console.log("Field errors:", data.errors);
          const fieldErrors: Partial<typeof errors> = {};
          data.errors.forEach(
            (error: { field: keyof typeof form; message: string }) => {
              fieldErrors[error.field] = error.message;
            }
          );
          setErrors((prevErrors) => ({ ...prevErrors, ...fieldErrors }));
        }
      }
    } catch {
      Toast.fire({
        icon: "error",
        title: "Error updating league",
      });
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <DialogHeader className="mb-4 md:mb-6">
        <DialogTitle>Edit League</DialogTitle>
      </DialogHeader>
      <div className="mb-5">
        <InputGroup
          id={"name" as keyof typeof form}
          label="Name"
          type="text"
          errors={errors}
          form={form}
          handleChange={handleChange}
        />
      </div>

      <TextareaGroup
        id={"description" as keyof typeof form}
        label="Description"
        form={form}
        errors={errors}
        handleChange={handleChange}
      />

      <div className="mb-5">
        <div className="mb-2 sm:mb-3 md:mb-4">
          <label className="mb-1 block text-sm font-medium" htmlFor="sortOrder">
            Sort Order
          </label>
          <Select
            value={form.sortOrder?.toString() || "not-set"}
            onValueChange={(value) => {
              const numValue = value === "not-set" ? null : parseInt(value);
              handleChange("sortOrder" as keyof typeof form, numValue);
            }}
          >
            <SelectTrigger className={errors.sortOrder ? "border-red-500" : ""}>
              <SelectValue placeholder="Select sort order" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="not-set">Not Set</SelectItem>
              {Array.from({ length: 100 }, (_, i) => i + 1).map((num) => (
                <SelectItem key={num} value={num.toString()}>
                  {num}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.sortOrder && (
            <p className="text-red-500 text-left text-sm">{errors.sortOrder}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 w-full">
        <DropzoneUploader
          label="Logo"
          file={form.logo}
          accept={{ "image/*": [] }}
          error={errors.logo}
          onFileSelect={(file) => handleChange("logo", file)}
          initialUrl={league.logo || ""}
        />
        <DropzoneUploader
          label="Background Image"
          file={form.backgroundImage}
          accept={{ "image/*": [] }}
          error={errors.backgroundImage}
          onFileSelect={(file) => handleChange("backgroundImage", file)}
          initialUrl={league.backgroundImage || ""}
        />
      </div>

      <DialogFooter className="mt-2 sm:mt-3 md:mt-4">
        <DialogClose asChild>
          <Button variant="secondary">Cancel</Button>
        </DialogClose>
        <Button variant="default" type="submit">
          Continue
        </Button>
      </DialogFooter>
    </form>
  );
}
