"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Mail,
  MapPin,
  Phone,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Navigation,
  Send,
  ShieldCheck,
  User,
  Building2,
  Briefcase,
  MessageSquare,
  Factory,
  Hash,
  Calendar,
  Layers,
} from "lucide-react";
import {
  COMPANY,
  DEFAULT_SKILL_CATEGORIES,
  INDUSTRY_OPTIONS,
  SERVICE_OPTIONS,
  SKILL_CATEGORIES_BY_SERVICE,
} from "@/lib/company";
import {
  buildEnquiryPlainText,
  buildEnquiryWhatsAppUrl,
  type EnquiryDraft,
} from "@/lib/enquiry-schema";
import { Reveal, SectionHeading } from "./MotionPrimitives";
import { WhatsAppIcon } from "./icons/WhatsAppIcon";
import { EnquiryFallbackActions } from "./EnquiryFallbackActions";

interface ContactSectionProps {
  selectedService: string;
  onServiceChange: (service: string) => void;
}

interface FormValues {
  contactPerson: string;
  companyName: string;
  phone: string;
  email: string;
  requiredService: string;
  industry: string;
  quantity: string;
  skillCategory: string;
  customSkillCategory: string;
  location: string;
  expectedJoiningDate: string;
  joiningFlexible: boolean;
  additionalRequirements: string;
  /** Hidden honeypot field for spam protection */
  website: string;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

interface SubmissionState {
  status: "idle" | "submitting" | "success" | "fallback" | "error";
  message?: string;
  gmailComposeUrl?: string;
  mailtoFallbackUrl?: string;
  formattedEnquiryText?: string;
}

const initialValues: FormValues = {
  contactPerson: "",
  companyName: "",
  phone: "",
  email: "",
  requiredService: "",
  industry: "",
  quantity: "",
  skillCategory: "",
  customSkillCategory: "",
  location: "",
  expectedJoiningDate: "",
  joiningFlexible: false,
  additionalRequirements: "",
  website: "",
};

function resolveEffectiveSkill(values: FormValues): string {
  if (values.skillCategory === "Other") {
    return values.customSkillCategory.trim() || "Other";
  }
  return values.skillCategory.trim();
}

function resolveEffectiveJoining(values: FormValues): string {
  if (values.joiningFlexible) return "Flexible / Undecided";
  return values.expectedJoiningDate.trim();
}

function toDraft(values: FormValues): EnquiryDraft {
  return {
    contactPerson: values.contactPerson.trim(),
    companyName: values.companyName.trim(),
    phone: values.phone.trim(),
    email: values.email.trim(),
    requiredService: values.requiredService.trim(),
    industry: values.industry.trim(),
    quantity: values.quantity.trim(),
    skillCategory: resolveEffectiveSkill(values),
    location: values.location.trim(),
    expectedJoiningDate: resolveEffectiveJoining(values),
    additionalRequirements: values.additionalRequirements.trim(),
  };
}

function validateForm(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  if (!values.contactPerson.trim() || values.contactPerson.trim().length < 2) {
    errors.contactPerson = "Please enter the contact person's name.";
  }

  if (!values.companyName.trim() || values.companyName.trim().length < 2) {
    errors.companyName = "Please enter your company or establishment name.";
  }

  const digitsOnly = values.phone.replace(/\D/g, "");
  if (!values.phone.trim()) {
    errors.phone = "Please enter your phone number.";
  } else if (digitsOnly.length < 10) {
    errors.phone = "Please enter a valid phone number (at least 10 digits).";
  }

  if (!values.email.trim()) {
    errors.email = "Please enter your email address.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  if (!values.requiredService.trim()) {
    errors.requiredService = "Please select a required service.";
  }

  if (values.quantity.trim() && !/^[1-9]\d{0,5}$/.test(values.quantity.trim())) {
    errors.quantity = "Please enter a positive whole number.";
  }

  return errors;
}

export function ContactSection({
  selectedService,
  onServiceChange,
}: ContactSectionProps) {
  const [values, setValues] = useState<FormValues>({
    ...initialValues,
    requiredService: selectedService,
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submission, setSubmission] = useState<SubmissionState>({
    status: "idle",
  });

  const isTestModeClient =
    process.env.NEXT_PUBLIC_ENQUIRY_TEST_MODE !== "false";

  const confirmedWhatsAppPhone = !isTestModeClient
    ? COMPANY.phones.find((phone) => phone.whatsappConfirmed)
    : undefined;

  const skillOptions =
    SKILL_CATEGORIES_BY_SERVICE[values.requiredService] ??
    DEFAULT_SKILL_CATEGORIES;

  useEffect(() => {
    if (selectedService) {
      setValues((prev) => ({
        ...prev,
        requiredService: selectedService,
        skillCategory:
          prev.requiredService === selectedService ? prev.skillCategory : "",
        customSkillCategory:
          prev.requiredService === selectedService
            ? prev.customSkillCategory
            : "",
      }));
      setErrors((prev) => ({ ...prev, requiredService: undefined }));
      setSubmission((prev) =>
        prev.status === "success" ? prev : { status: "idle" }
      );
    }
  }, [selectedService]);

  const handleFieldChange = <K extends keyof FormValues>(
    field: K,
    value: FormValues[K]
  ) => {
    setValues((prev) => {
      const next = { ...prev, [field]: value };
      if (field === "requiredService") {
        next.skillCategory = "";
        next.customSkillCategory = "";
      }
      if (field === "joiningFlexible" && value === true) {
        next.expectedJoiningDate = "";
      }
      return next;
    });
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    if (submission.status === "error" || submission.status === "fallback") {
      setSubmission({ status: "idle" });
    }
    if (field === "requiredService" && typeof value === "string") {
      onServiceChange(value);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submission.status === "submitting") return;

    const validationErrors = validateForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmission({ status: "idle" });
      return;
    }

    setSubmission({ status: "submitting" });
    const draft = toDraft(values);

    try {
      const response = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...draft,
          confirmedByUser: true,
          privacyAccepted: true,
          website: values.website,
        }),
      });

      const data = (await response.json()) as {
        delivered?: boolean;
        configured?: boolean;
        message?: string;
        error?: string;
        gmailComposeUrl?: string;
        mailtoFallbackUrl?: string;
        formattedEnquiryText?: string;
        fieldErrors?: Record<string, string>;
      };

      const fallbackText =
        data.formattedEnquiryText || buildEnquiryPlainText(draft);

      if (response.ok && data.delivered) {
        setSubmission({
          status: "success",
          message:
            data.message ||
            "Thank you! Your enquiry has been submitted successfully.",
        });
        setValues({ ...initialValues });
        setErrors({});
        onServiceChange("");
        return;
      }

      if (data.fieldErrors) {
        setErrors({
          contactPerson: data.fieldErrors.contactPerson,
          companyName: data.fieldErrors.companyName,
          phone: data.fieldErrors.phone,
          email: data.fieldErrors.email,
          requiredService: data.fieldErrors.requiredService,
          quantity: data.fieldErrors.quantity,
        });
      }

      setSubmission({
        status: "fallback",
        message:
          "We couldn't send your enquiry right now. Please try an alternative contact option.",
        gmailComposeUrl: data.gmailComposeUrl,
        mailtoFallbackUrl: data.mailtoFallbackUrl,
        formattedEnquiryText: fallbackText,
      });
    } catch {
      setSubmission({
        status: "fallback",
        message:
          "We couldn't send your enquiry right now. Please try an alternative contact option.",
        formattedEnquiryText: buildEnquiryPlainText(draft),
      });
    }
  };

  const whatsappPreparedUrl = confirmedWhatsAppPhone
    ? buildEnquiryWhatsAppUrl(
        toDraft(values),
        confirmedWhatsAppPhone.whatsappHref
      )
    : null;

  const inputBaseClass = (hasError: boolean) =>
    `w-full min-w-0 rounded-sm border bg-white px-3.5 py-2.5 text-sm text-[#0f1f30] placeholder:text-[#94a3b8] transition-colors focus:border-[#062442] focus:outline-none focus:ring-2 focus:ring-[#ff8500]/40 disabled:bg-slate-50 ${
      hasError ? "border-red-600" : "border-[#cbd5e1]"
    }`;

  const isSubmitting = submission.status === "submitting";

  return (
    <section
      id="contact"
      className="overflow-x-hidden bg-white py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Contact & Enquiry"
            title="Connect With Maasati Services"
            description="Reach us directly by phone or email, visit our Boisar office, or submit a structured manpower enquiry through the form below."
          />
        </Reveal>

        <div className="mt-12 grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column — Official Contact Details */}
          <Reveal className="lg:col-span-5">
            <div className="rounded-md border border-[#dbe2ea] bg-[#f5f7fa] p-6 sm:p-7">
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-[#062442]">
                    Official Contact Information
                  </h3>
                  <p className="mt-1.5 text-sm text-[#4b5c6e]">
                    Speak with our team regarding manpower supply, full-time
                    staffing, or contractual workforce requirements.
                  </p>
                </div>

                <div className="space-y-5">
                  <div className="flex items-start gap-4">
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-[#062442] text-[#ff8500] shadow-xs"
                      aria-hidden="true"
                    >
                      <Phone className="h-4 w-4 shrink-0" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#4b5c6e]">
                        Phone Number
                      </p>
                      <div className="mt-1.5 flex flex-col gap-2">
                        {COMPANY.phones.map((phone) => (
                          <div
                            key={phone.display}
                            className="flex flex-wrap items-center gap-2.5"
                          >
                            <a
                              href={phone.href}
                              className="inline-flex items-center gap-1.5 text-base font-semibold text-[#062442] transition-colors hover:text-[#e07500]"
                            >
                              <span>{phone.display}</span>
                            </a>
                            {phone.whatsappEnabled ? (
                              <a
                                href={phone.whatsappHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                title={
                                  phone.whatsappConfirmed
                                    ? `Chat on WhatsApp (${phone.display})`
                                    : `Open WhatsApp chat link for ${phone.display} (if registered)`
                                }
                                aria-label={`Open WhatsApp chat link for ${phone.display}`}
                                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#25D366]/35 bg-[#25D366]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#128C4B] transition-all hover:border-[#25D366] hover:bg-[#25D366] hover:text-white"
                              >
                                <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />
                                <span>WhatsApp</span>
                              </a>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-[#062442] text-[#ff8500] shadow-xs"
                      aria-hidden="true"
                    >
                      <Mail className="h-4 w-4 shrink-0" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#4b5c6e]">
                        Email Address
                      </p>
                      <a
                        href={COMPANY.email.href}
                        className="mt-1.5 inline-flex items-center gap-2 break-all text-base font-semibold text-[#062442] transition-colors hover:text-[#e07500]"
                      >
                        <Mail
                          className="h-4 w-4 shrink-0 text-[#ff8500]"
                          aria-hidden="true"
                        />
                        <span>{COMPANY.email.display}</span>
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-[#062442] text-[#ff8500] shadow-xs"
                      aria-hidden="true"
                    >
                      <MapPin className="h-4 w-4 shrink-0" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#4b5c6e]">
                        Office Address
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#0f1f30]">
                        {COMPANY.address}
                      </p>
                      <a
                        href={COMPANY.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#062442] underline decoration-[#ff8500] decoration-2 underline-offset-4 transition-colors hover:text-[#e07500]"
                      >
                        <Navigation
                          className="h-3.5 w-3.5 shrink-0 text-[#ff8500]"
                          aria-hidden="true"
                        />
                        <span>Get Directions</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 border-t border-[#dbe2ea] pt-4">
                <p className="text-xs leading-relaxed text-[#4b5c6e]">
                  For urgent manpower requirements, please reach out directly on
                  our official phone number above.
                </p>
              </div>
            </div>
          </Reveal>

          {/* Right Column — Complete Manpower Enquiry Form */}
          <Reveal delay={0.1} className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              aria-label="Manpower Enquiry Form"
              className="rounded-md border border-[#dbe2ea] bg-white p-6 shadow-xs sm:p-8"
            >
              <h3 className="text-lg font-bold text-[#062442]">
                Manpower Enquiry Form
              </h3>
              <p className="mt-1 text-sm text-[#4b5c6e]">
                Fields marked with <span className="text-red-600">*</span> are
                required. Additional workforce details are optional if undecided.
              </p>

              {/* Honeypot spam protection field */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="enquiry-website">Website</label>
                <input
                  id="enquiry-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={values.website}
                  onChange={(e) => handleFieldChange("website", e.target.value)}
                />
              </div>

              {/* Section 1: Contact Information */}
              <fieldset className="mt-6 min-w-0">
                <legend className="flex w-full items-center gap-2 border-b border-[#dbe2ea] pb-2 text-xs font-bold uppercase tracking-[0.14em] text-[#062442]">
                  <span
                    className="h-2 w-2 rounded-xs bg-[#ff8500]"
                    aria-hidden="true"
                  />
                  <span>Contact Information</span>
                </legend>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="min-w-0">
                    <label
                      htmlFor="enquiry-contact-person"
                      className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-[#062442]"
                    >
                      <User
                        className="h-3.5 w-3.5 shrink-0 text-[#ff8500]"
                        aria-hidden="true"
                      />
                      <span>
                        Contact Person <span className="text-red-600">*</span>
                      </span>
                    </label>
                    <input
                      id="enquiry-contact-person"
                      name="contactPerson"
                      type="text"
                      autoComplete="name"
                      disabled={isSubmitting}
                      value={values.contactPerson}
                      onChange={(e) =>
                        handleFieldChange("contactPerson", e.target.value)
                      }
                      aria-invalid={Boolean(errors.contactPerson)}
                      aria-describedby={
                        errors.contactPerson
                          ? "enquiry-contact-person-error"
                          : undefined
                      }
                      placeholder="Full name"
                      className={inputBaseClass(Boolean(errors.contactPerson))}
                    />
                    {errors.contactPerson ? (
                      <p
                        id="enquiry-contact-person-error"
                        role="alert"
                        className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-700"
                      >
                        <AlertCircle
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{errors.contactPerson}</span>
                      </p>
                    ) : null}
                  </div>

                  <div className="min-w-0">
                    <label
                      htmlFor="enquiry-company-name"
                      className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-[#062442]"
                    >
                      <Building2
                        className="h-3.5 w-3.5 shrink-0 text-[#ff8500]"
                        aria-hidden="true"
                      />
                      <span>
                        Company Name <span className="text-red-600">*</span>
                      </span>
                    </label>
                    <input
                      id="enquiry-company-name"
                      name="companyName"
                      type="text"
                      autoComplete="organization"
                      disabled={isSubmitting}
                      value={values.companyName}
                      onChange={(e) =>
                        handleFieldChange("companyName", e.target.value)
                      }
                      aria-invalid={Boolean(errors.companyName)}
                      aria-describedby={
                        errors.companyName
                          ? "enquiry-company-name-error"
                          : undefined
                      }
                      placeholder="Company or unit name"
                      className={inputBaseClass(Boolean(errors.companyName))}
                    />
                    {errors.companyName ? (
                      <p
                        id="enquiry-company-name-error"
                        role="alert"
                        className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-700"
                      >
                        <AlertCircle
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{errors.companyName}</span>
                      </p>
                    ) : null}
                  </div>

                  <div className="min-w-0">
                    <label
                      htmlFor="enquiry-phone"
                      className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-[#062442]"
                    >
                      <Phone
                        className="h-3.5 w-3.5 shrink-0 text-[#ff8500]"
                        aria-hidden="true"
                      />
                      <span>
                        Phone Number <span className="text-red-600">*</span>
                      </span>
                    </label>
                    <input
                      id="enquiry-phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      disabled={isSubmitting}
                      value={values.phone}
                      onChange={(e) =>
                        handleFieldChange("phone", e.target.value)
                      }
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={
                        errors.phone ? "enquiry-phone-error" : undefined
                      }
                      placeholder="+91 98XXXXXXXX"
                      className={inputBaseClass(Boolean(errors.phone))}
                    />
                    {errors.phone ? (
                      <p
                        id="enquiry-phone-error"
                        role="alert"
                        className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-700"
                      >
                        <AlertCircle
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{errors.phone}</span>
                      </p>
                    ) : null}
                  </div>

                  <div className="min-w-0">
                    <label
                      htmlFor="enquiry-email"
                      className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-[#062442]"
                    >
                      <Mail
                        className="h-3.5 w-3.5 shrink-0 text-[#ff8500]"
                        aria-hidden="true"
                      />
                      <span>
                        Email Address <span className="text-red-600">*</span>
                      </span>
                    </label>
                    <input
                      id="enquiry-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      disabled={isSubmitting}
                      value={values.email}
                      onChange={(e) =>
                        handleFieldChange("email", e.target.value)
                      }
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={
                        errors.email ? "enquiry-email-error" : undefined
                      }
                      placeholder="you@company.com"
                      className={inputBaseClass(Boolean(errors.email))}
                    />
                    {errors.email ? (
                      <p
                        id="enquiry-email-error"
                        role="alert"
                        className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-700"
                      >
                        <AlertCircle
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{errors.email}</span>
                      </p>
                    ) : null}
                  </div>
                </div>
              </fieldset>

              {/* Section 2: Workforce Requirements */}
              <fieldset className="mt-7 min-w-0">
                <legend className="flex w-full items-center gap-2 border-b border-[#dbe2ea] pb-2 text-xs font-bold uppercase tracking-[0.14em] text-[#062442]">
                  <span
                    className="h-2 w-2 rounded-xs bg-[#ff8500]"
                    aria-hidden="true"
                  />
                  <span>Workforce Requirements</span>
                </legend>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="min-w-0 sm:col-span-2">
                    <label
                      htmlFor="enquiry-service"
                      className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-[#062442]"
                    >
                      <Briefcase
                        className="h-3.5 w-3.5 shrink-0 text-[#ff8500]"
                        aria-hidden="true"
                      />
                      <span>
                        Required Service <span className="text-red-600">*</span>
                      </span>
                    </label>
                    <select
                      id="enquiry-service"
                      name="requiredService"
                      disabled={isSubmitting}
                      value={values.requiredService}
                      onChange={(e) =>
                        handleFieldChange("requiredService", e.target.value)
                      }
                      aria-invalid={Boolean(errors.requiredService)}
                      aria-describedby={
                        errors.requiredService
                          ? "enquiry-service-error"
                          : undefined
                      }
                      className={inputBaseClass(
                        Boolean(errors.requiredService)
                      )}
                    >
                      <option value="" className="bg-white text-[#4b5c6e]">
                        Select a manpower service
                      </option>
                      {SERVICE_OPTIONS.map((service) => (
                        <option
                          key={service}
                          value={service}
                          className="bg-white text-[#0f1f30]"
                        >
                          {service}
                        </option>
                      ))}
                    </select>
                    {errors.requiredService ? (
                      <p
                        id="enquiry-service-error"
                        role="alert"
                        className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-700"
                      >
                        <AlertCircle
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{errors.requiredService}</span>
                      </p>
                    ) : null}
                  </div>

                  <div className="min-w-0">
                    <label
                      htmlFor="enquiry-industry"
                      className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-[#062442]"
                    >
                      <Factory
                        className="h-3.5 w-3.5 shrink-0 text-[#ff8500]"
                        aria-hidden="true"
                      />
                      <span>
                        Industry{" "}
                        <span className="text-xs font-normal text-[#64748b]">
                          (Optional)
                        </span>
                      </span>
                    </label>
                    <select
                      id="enquiry-industry"
                      name="industry"
                      disabled={isSubmitting}
                      value={values.industry}
                      onChange={(e) =>
                        handleFieldChange("industry", e.target.value)
                      }
                      className={inputBaseClass(false)}
                    >
                      <option value="" className="bg-white text-[#4b5c6e]">
                        Select industry
                      </option>
                      {INDUSTRY_OPTIONS.map((ind) => (
                        <option
                          key={ind}
                          value={ind}
                          className="bg-white text-[#0f1f30]"
                        >
                          {ind}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="min-w-0">
                    <label
                      htmlFor="enquiry-quantity"
                      className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-[#062442]"
                    >
                      <Hash
                        className="h-3.5 w-3.5 shrink-0 text-[#ff8500]"
                        aria-hidden="true"
                      />
                      <span>
                        Workforce Quantity{" "}
                        <span className="text-xs font-normal text-[#64748b]">
                          (Optional)
                        </span>
                      </span>
                    </label>
                    <input
                      id="enquiry-quantity"
                      name="quantity"
                      type="number"
                      min={1}
                      step={1}
                      inputMode="numeric"
                      disabled={isSubmitting}
                      value={values.quantity}
                      onChange={(e) =>
                        handleFieldChange("quantity", e.target.value)
                      }
                      aria-invalid={Boolean(errors.quantity)}
                      aria-describedby={
                        errors.quantity ? "enquiry-quantity-error" : undefined
                      }
                      placeholder="e.g. 25"
                      className={inputBaseClass(Boolean(errors.quantity))}
                    />
                    {errors.quantity ? (
                      <p
                        id="enquiry-quantity-error"
                        role="alert"
                        className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-700"
                      >
                        <AlertCircle
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{errors.quantity}</span>
                      </p>
                    ) : null}
                  </div>

                  <div className="min-w-0 sm:col-span-2">
                    <label
                      htmlFor="enquiry-skill-category"
                      className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-[#062442]"
                    >
                      <Layers
                        className="h-3.5 w-3.5 shrink-0 text-[#ff8500]"
                        aria-hidden="true"
                      />
                      <span>
                        Skill Category{" "}
                        <span className="text-xs font-normal text-[#64748b]">
                          (Optional)
                        </span>
                      </span>
                    </label>
                    <select
                      id="enquiry-skill-category"
                      name="skillCategory"
                      disabled={isSubmitting}
                      value={values.skillCategory}
                      onChange={(e) =>
                        handleFieldChange("skillCategory", e.target.value)
                      }
                      className={inputBaseClass(false)}
                    >
                      <option value="" className="bg-white text-[#4b5c6e]">
                        Select skill category
                      </option>
                      {skillOptions.map((skill) => (
                        <option
                          key={skill}
                          value={skill}
                          className="bg-white text-[#0f1f30]"
                        >
                          {skill}
                        </option>
                      ))}
                    </select>
                  </div>

                  {values.skillCategory === "Other" ? (
                    <div className="min-w-0 sm:col-span-2">
                      <label
                        htmlFor="enquiry-custom-skill"
                        className="mb-1.5 block text-xs font-semibold text-[#062442]"
                      >
                        Specify Skill Category{" "}
                        <span className="font-normal text-[#64748b]">
                          (Optional)
                        </span>
                      </label>
                      <input
                        id="enquiry-custom-skill"
                        name="customSkillCategory"
                        type="text"
                        disabled={isSubmitting}
                        value={values.customSkillCategory}
                        onChange={(e) =>
                          handleFieldChange(
                            "customSkillCategory",
                            e.target.value
                          )
                        }
                        placeholder="Describe the required role or skill category"
                        className={inputBaseClass(false)}
                      />
                    </div>
                  ) : null}

                  <div className="min-w-0">
                    <label
                      htmlFor="enquiry-location"
                      className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-[#062442]"
                    >
                      <MapPin
                        className="h-3.5 w-3.5 shrink-0 text-[#ff8500]"
                        aria-hidden="true"
                      />
                      <span>
                        Job Location{" "}
                        <span className="text-xs font-normal text-[#64748b]">
                          (Optional)
                        </span>
                      </span>
                    </label>
                    <input
                      id="enquiry-location"
                      name="location"
                      type="text"
                      disabled={isSubmitting}
                      value={values.location}
                      onChange={(e) =>
                        handleFieldChange("location", e.target.value)
                      }
                      placeholder="City / Industrial area"
                      className={inputBaseClass(false)}
                    />
                  </div>

                  <div className="min-w-0">
                    <label
                      htmlFor="enquiry-joining-date"
                      className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-[#062442]"
                    >
                      <Calendar
                        className="h-3.5 w-3.5 shrink-0 text-[#ff8500]"
                        aria-hidden="true"
                      />
                      <span>
                        Expected Joining Date{" "}
                        <span className="text-xs font-normal text-[#64748b]">
                          (Optional)
                        </span>
                      </span>
                    </label>
                    <input
                      id="enquiry-joining-date"
                      name="expectedJoiningDate"
                      type="date"
                      disabled={isSubmitting || values.joiningFlexible}
                      value={values.expectedJoiningDate}
                      onChange={(e) =>
                        handleFieldChange("expectedJoiningDate", e.target.value)
                      }
                      className={inputBaseClass(false)}
                    />
                    <label className="mt-2 inline-flex items-center gap-2 text-xs text-[#4b5c6e] cursor-pointer">
                      <input
                        type="checkbox"
                        disabled={isSubmitting}
                        checked={values.joiningFlexible}
                        onChange={(e) =>
                          handleFieldChange("joiningFlexible", e.target.checked)
                        }
                        className="accent-[#ff8500]"
                      />
                      <span>Flexible / Undecided joining date</span>
                    </label>
                  </div>

                  <div className="min-w-0 sm:col-span-2">
                    <label
                      htmlFor="enquiry-additional"
                      className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-[#062442]"
                    >
                      <MessageSquare
                        className="h-3.5 w-3.5 shrink-0 text-[#ff8500]"
                        aria-hidden="true"
                      />
                      <span>
                        Additional Requirements{" "}
                        <span className="text-xs font-normal text-[#64748b]">
                          (Optional)
                        </span>
                      </span>
                    </label>
                    <textarea
                      id="enquiry-additional"
                      name="additionalRequirements"
                      rows={3}
                      disabled={isSubmitting}
                      value={values.additionalRequirements}
                      onChange={(e) =>
                        handleFieldChange(
                          "additionalRequirements",
                          e.target.value
                        )
                      }
                      placeholder="Shift timings, qualifications, site details, or any additional context..."
                      className={inputBaseClass(false)}
                    />
                  </div>
                </div>
              </fieldset>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#062442] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#0d355e] disabled:cursor-not-allowed disabled:opacity-65 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2
                        className="h-4 w-4 shrink-0 animate-spin text-[#ff8500]"
                        aria-hidden="true"
                      />
                      <span>Sending Enquiry...</span>
                    </>
                  ) : (
                    <>
                      <Send
                        className="h-4 w-4 shrink-0 text-[#ff8500]"
                        aria-hidden="true"
                      />
                      <span>Send Enquiry</span>
                    </>
                  )}
                </button>

                {whatsappPreparedUrl ? (
                  <a
                    href={whatsappPreparedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-sm border border-[#25D366]/50 bg-[#25D366]/10 px-5 py-3.5 text-sm font-semibold text-[#128C4B] transition-colors hover:bg-[#25D366] hover:text-white"
                  >
                    <WhatsAppIcon className="h-4 w-4 shrink-0" />
                    <span>Send via WhatsApp</span>
                  </a>
                ) : null}
              </div>

              <div className="mt-4 flex items-start gap-2.5 rounded-sm border border-[#dbe2ea] bg-[#f5f7fa] p-3.5 text-xs leading-relaxed text-[#4b5c6e]">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#062442]"
                  aria-hidden="true"
                />
                <p>
                  <strong className="text-[#062442]">Privacy Notice:</strong>{" "}
                  Your enquiry details are transmitted directly to Maasati
                  Services ({COMPANY.email.display}) by email solely to respond
                  to your staffing request. This website does not permanently
                  store enquiry details in a database.
                </p>
              </div>

              {submission.status === "success" ? (
                <div
                  role="status"
                  className="mt-4 flex items-start gap-2.5 rounded-sm border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-950"
                >
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold">
                      {submission.message ||
                        "Thank you! Your enquiry has been submitted successfully."}
                    </p>
                    <p className="mt-1 text-xs text-emerald-800">
                      For urgent requirements, please call{" "}
                      {COMPANY.phones[0].display}.
                    </p>
                  </div>
                </div>
              ) : null}

              {submission.status === "fallback" ? (
                <div
                  role="alert"
                  className="mt-4 space-y-3 rounded-sm border border-[#ff8500]/55 bg-[#fff8ef] p-4 text-xs leading-relaxed text-[#0f1f30]"
                >
                  <div className="flex items-start gap-2">
                    <AlertCircle
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#d97000]"
                      aria-hidden="true"
                    />
                    <p className="font-semibold text-[#062442]">
                      {submission.message ||
                        "We couldn't send your enquiry right now. Please try an alternative contact option."}
                    </p>
                  </div>
                  <EnquiryFallbackActions
                    gmailComposeUrl={submission.gmailComposeUrl}
                    mailtoFallbackUrl={submission.mailtoFallbackUrl}
                    formattedEnquiryText={submission.formattedEnquiryText || ""}
                    onRetry={() => {
                      const form = document.querySelector<HTMLFormElement>(
                        'form[aria-label="Manpower Enquiry Form"]'
                      );
                      form?.requestSubmit();
                    }}
                  />
                </div>
              ) : null}

              {/* Keep clean semantic form end */}
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
