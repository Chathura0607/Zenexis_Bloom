"use client";

import React, { useMemo, useState } from "react";
import { jsPDF } from "jspdf";
import { SavedDocument } from "@/lib/types";
import { Copy, Download, Plus, Printer, Save, Search, Trash2 } from "lucide-react";

interface DocumentsFormsScreenProps {
  savedDocs: SavedDocument[];
  isTrial: boolean;
  onSaveDoc: (doc: SavedDocument) => void;
  onRequestUpgrade: (reason: string) => void;
}

interface DocTemplateDef {
  id: string;
  titleEn: string;
  titleSi: string;
  category: string;
  desc: string;
  isInvoiceLike?: boolean;
  bodyEn: string;
  bodySi: string;
}

const DOC_CATEGORIES = [
  "All",
  "General Government & Request Letters",
  "Grama Niladhari & Divisional Secretariat Letters",
  "Personal Certificates & Official Forms",
  "School & Education Letters",
  "Employment & Career Documents",
  "Business & Financial Documents",
  "House, Land & Vehicle Documents",
  "Medical & Insurance Letters",
  "Other Public Service Documents",
];

const DOC_TEMPLATES_30: DocTemplateDef[] = [
  {
    id: "gen-request",
    titleEn: "General Request Letter",
    titleSi: "පොදු ඉල්ලීම් ලිපිය",
    category: "General Government & Request Letters",
    desc: "Submit a formal request to a public office or institution.",
    bodyEn: "Date: {{date}}\n\nTo: {{recipient}}\n\nDear Sir / Madam,\n\nSubject: {{subject}}\n\nI, {{sender}}, residing at {{address}} (NIC: {{nic}}), kindly request your assistance regarding {{details}}.\n\nThank you.\nYours faithfully,\n{{sender}}",
    bodySi: "දිනය: {{date}}\n\n{{recipient}} වෙත,\n\nමහත්මයාණනි / මහත්මියනි,\n\nවිෂය: {{subject}}\n\n{{address}} ලිපිනයේ පදිංචි {{sender}} (ජා.හැ.අංකය: {{nic}}) වන මම, {{details}} සම්බන්ධයෙන් කාරුණිකව ඉල්ලා සිටිමි.\n\nස්තුතියි,\nමෙයට විශ්වාසී,\n{{sender}}",
  },
  {
    id: "gen-complaint",
    titleEn: "Complaint Letter",
    titleSi: "පැමිණිලි ලිපිය",
    category: "General Government & Request Letters",
    desc: "Official written complaint to local authority or service provider.",
    bodyEn: "Date: {{date}}\nTo: {{recipient}}\n\nSubject: Formal Complaint regarding {{subject}}\n\nI wish to bring to your urgent attention that {{details}}.\n\nSincerely,\n{{sender}}\n{{address}}",
    bodySi: "දිනය: {{date}}\n{{recipient}} වෙත,\n\nවිෂය: {{subject}} පිළිබඳ පැමිණිල්ල\n\n{{details}} පිළිබඳව ඔබතුමාගේ කඩිනම් අවධානය යොමු කරන මෙන් කාරුණිකව ඉල්ලා සිටිමි.\n\nමෙයට,\n{{sender}}",
  },
  {
    id: "gen-permission",
    titleEn: "Permission Request Letter",
    titleSi: "අවසර ඉල්ලීමේ ලිපිය",
    category: "General Government & Request Letters",
    desc: "Request permission for an event, utility, or activity.",
    bodyEn: "Date: {{date}}\nTo: {{recipient}}\n\nSubject: Requesting Permission for {{subject}}\n\nWe kindly request approval for {{details}}.\n\nYours faithfully,\n{{sender}}",
    bodySi: "දිනය: {{date}}\n{{recipient}} වෙත,\n\nවිෂය: {{subject}} සඳහා අවසර ඉල්ලීම\n\n{{details}} සඳහා ඔබගේ අනුමැතිය ලබා දෙන මෙන් කාරුණිකව ඉල්ලා සිටිමු.\n\nමෙයට,\n{{sender}}",
  },
  {
    id: "gn-letter",
    titleEn: "Letter to Grama Niladhari",
    titleSi: "ග්‍රාම නිලධාරී වෙත ලිපිය",
    category: "Grama Niladhari & Divisional Secretariat Letters",
    desc: "Make a formal request to your Grama Niladhari.",
    bodyEn: "Date: {{date}}\nGrama Niladhari,\nDivision: {{recipient}}\n\nSubject: {{subject}}\n\nI, {{sender}} of {{address}} (NIC: {{nic}}), request {{details}}.\n\nThank you,\n{{sender}}",
    bodySi: "දිනය: {{date}}\nග්‍රාම නිලධාරීතුමා,\n{{recipient}} වසම.\n\nවිෂය: {{subject}}\n\n{{address}} ලිපිනයේ පදිංචි {{sender}} (ජා.හැ.අංකය: {{nic}}) වන මා හට {{details}} සඳහා නිර්දේශය ලබා දෙන මෙන් කාරුණිකව ඉල්ලා සිටිමි.\n\nස්තුතියි,\n{{sender}}",
  },
  {
    id: "ds-letter",
    titleEn: "Letter to Divisional Secretariat",
    titleSi: "ප්‍රාදේශීය ලේකම් වෙත ලිපිය",
    category: "Grama Niladhari & Divisional Secretariat Letters",
    desc: "Address a formal request to the Divisional Secretary.",
    bodyEn: "Date: {{date}}\nDivisional Secretary,\n{{recipient}}\n\nSubject: {{subject}}\n\n{{details}}\n\nYours faithfully,\n{{sender}}",
    bodySi: "දිනය: {{date}}\nප්‍රාදේශීය ලේකම්තුමා,\n{{recipient}}.\n\nවිෂය: {{subject}}\n\n{{details}}\n\nමෙයට විශ්වාසී,\n{{sender}}",
  },
  {
    id: "gn-residence",
    titleEn: "Residence Confirmation Request",
    titleSi: "පදිංචිය සනාථ කිරීමේ ඉල්ලීම",
    category: "Grama Niladhari & Divisional Secretariat Letters",
    desc: "Request written confirmation of your residence.",
    bodyEn: "Date: {{date}}\nGrama Niladhari, {{recipient}}\n\nSubject: Residence Confirmation\n\nI confirm I have been residing at {{address}} since {{details}}. Kindly issue a residence certificate.\n\n{{sender}} (NIC: {{nic}})",
    bodySi: "දිනය: {{date}}\nග්‍රාම නිලධාරීතුමා, {{recipient}}\n\nවිෂය: පදිංචිය සනාථ කිරීමේ සහතිකයක් ඉල්ලීම\n\nමම {{address}} ලිපිනයේ {{details}} සිට පදිංචිව සිටින අතර ඒ සඳහා පදිංචි සහතිකයක් නිකුත් කරන මෙන් ඉල්ලා සිටිමි.\n\n{{sender}}",
  },
  {
    id: "gn-income",
    titleEn: "Income Certificate Request",
    titleSi: "ආදායම් සහතික ඉල්ලීම",
    category: "Grama Niladhari & Divisional Secretariat Letters",
    desc: "Request an official income confirmation certificate.",
    bodyEn: "Date: {{date}}\nTo: {{recipient}}\n\nSubject: Request for Income Certificate\n\nPlease issue an income certificate for {{sender}} (NIC: {{nic}}) for {{details}}.",
    bodySi: "දිනය: {{date}}\n{{recipient}} වෙත,\n\nවිෂය: ආදායම් සහතිකයක් ලබා ගැනීම\n\n{{details}} කටයුත්ත සඳහා {{sender}} (ජා.හැ.අංකය: {{nic}}) වන මා හට ආදායම් සහතිකයක් නිකුත් කරන මෙන් ඉල්ලා සිටිමි.",
  },
  {
    id: "cert-copy",
    titleEn: "Certificate Copy Request",
    titleSi: "සහතික පිටපත් ඉල්ලීම",
    category: "Personal Certificates & Official Forms",
    desc: "Request a certified duplicate of birth/marriage certificate.",
    bodyEn: "Date: {{date}}\nRegistrar / Office: {{recipient}}\n\nSubject: Certified Copy Request — {{subject}}\n\nDetails: {{details}}\nApplicant: {{sender}} ({{nic}})",
    bodySi: "දිනය: {{date}}\n{{recipient}} වෙත,\n\nවිෂය: {{subject}} සහතික පිටපතක් ඉල්ලීම\n\nවිස්තර: {{details}}\nඅයදුම්කරු: {{sender}} ({{nic}})",
  },
  {
    id: "auth-letter",
    titleEn: "Authorization Letter",
    titleSi: "බලය පැවරීමේ ලිපිය",
    category: "Personal Certificates & Official Forms",
    desc: "Authorize a representative to collect documents on your behalf.",
    bodyEn: "Date: {{date}}\nTo: {{recipient}}\n\nSubject: Letter of Authorization\n\nI, {{sender}} (NIC: {{nic}}), hereby authorize {{details}} to act/collect documents on my behalf.",
    bodySi: "දිනය: {{date}}\n{{recipient}} වෙත,\n\nවිෂය: බලය පැවරීමේ ලිපිය\n\n{{sender}} (ජා.හැ.අංකය: {{nic}}) වන මම, {{details}} හට මා වෙනුවෙන් අදාළ ලේඛන භාර ගැනීමට බලය පවරමි.",
  },
  {
    id: "affidavit-draft",
    titleEn: "Affidavit Draft",
    titleSi: "දිවුරුම් ප්‍රකාශ කෙටුම්පත",
    category: "Personal Certificates & Official Forms",
    desc: "Standard Sri Lankan affidavit format for JP attestation.",
    bodyEn: "AFFIDAVIT\n\nI, {{sender}} of {{address}} (Holder of NIC No. {{nic}}), being a Buddhist/Citizen, do hereby solemnly, sincerely and truly declare and affirm as follows:\n\n1. {{details}}\n\nSworn/Affirmed at Colombo on {{date}} before me (Justice of the Peace).",
    bodySi: "දිවුරුම් ප්‍රකාශය\n\n{{address}} ලිපිනයේ පදිංචි ජාතික හැඳුනුම්පත් අංක {{nic}} දරන {{sender}} වන මම මෙයින් ගෞරවයෙන් හා සත්‍ය ලෙස දිවුරා ප්‍රකාශ කර සිටින්නේ:\n\n1. {{details}}\n\n{{date}} දින සාමදාන විනිශ්චයකාරතුමා ඉදිරිපිටදී අත්සන් තබන ලදී.",
  },
  {
    id: "school-leave",
    titleEn: "School Leave Letter",
    titleSi: "පාසල් නිවාඩු ලිපිය",
    category: "School & Education Letters",
    desc: "Inform class teacher of student absence.",
    bodyEn: "Date: {{date}}\nThe Class Teacher,\n{{recipient}}\n\nDear Teacher,\n\nKindly excuse my child {{sender}} for being absent due to {{details}}.\n\nThank you,\nParent / Guardian",
    bodySi: "දිනය: {{date}}\nපන්ති භාර ගුරුතුමා / ගුරුතුමිය,\n{{recipient}}\n\nගුරුතුමනි / ගුරුතුමියනි,\n\nමගේ දරුවා වන {{sender}} හට {{details}} හේතුවෙන් පාසලට පැමිණීමට නොහැකි වූ බැවින් එම නිවාඩුව අනුමත කරන මෙන් කාරුණිකව ඉල්ලා සිටිමි.",
  },
  {
    id: "school-principal",
    titleEn: "Letter to Principal",
    titleSi: "විදුහල්පති වෙත ලිපිය",
    category: "School & Education Letters",
    desc: "Formal parent or student letter to the School Principal.",
    bodyEn: "Date: {{date}}\nThe Principal,\n{{recipient}}\n\nSubject: {{subject}}\n\n{{details}}\n\nYours faithfully,\n{{sender}}",
    bodySi: "දිනය: {{date}}\nවිදුහල්පතිතුමා,\n{{recipient}}.\n\nවිෂය: {{subject}}\n\n{{details}}\n\nමෙයට,\n{{sender}}",
  },
  {
    id: "school-admission",
    titleEn: "School Admission Request",
    titleSi: "පාසල් ඇතුළත් කිරීමේ ඉල්ලීම",
    category: "School & Education Letters",
    desc: "Apply for school admission or grade transfer.",
    bodyEn: "Date: {{date}}\nThe Principal, {{recipient}}\n\nSubject: Request for School Admission\n\nI kindly request admission for my child for {{details}}.\n\nParent: {{sender}} ({{nic}})",
    bodySi: "දිනය: {{date}}\nවිදුහල්පතිතුමා, {{recipient}}\n\nවිෂය: පාසලට ඇතුළත් කර ගැනීමේ ඉල්ලීම\n\n{{details}} සඳහා මගේ දරුවා පාසලට ඇතුළත් කර ගන්නා මෙන් ඉල්ලා සිටිමි.",
  },
  {
    id: "school-scholarship",
    titleEn: "Scholarship Request Letter",
    titleSi: "ශිෂ්‍යත්ව ආධාර ඉල්ලීම",
    category: "School & Education Letters",
    desc: "Apply for financial or educational scholarship assistance.",
    bodyEn: "Date: {{date}}\nTo: {{recipient}}\n\nSubject: Scholarship Assistance Request\n\n{{details}}\n\nApplicant: {{sender}}",
    bodySi: "දිනය: {{date}}\n{{recipient}} වෙත,\n\nවිෂය: ශිෂ්‍යත්ව ආධාර ඉල්ලීම\n\n{{details}}\n\n{{sender}}",
  },
  {
    id: "school-exam-cert",
    titleEn: "Exam Certificate Copy Request",
    titleSi: "විභාග සහතික පිටපත් ඉල්ලීම",
    category: "School & Education Letters",
    desc: "Request O/L or A/L result verification / duplicate.",
    bodyEn: "Date: {{date}}\nCommissioner General of Examinations,\n{{recipient}}\n\nSubject: Duplicate Exam Certificate\n\n{{details}}\n\n{{sender}} ({{nic}})",
    bodySi: "දිනය: {{date}}\nවිභාග කොමසාරිස් ජනරාල්,\n{{recipient}}\n\nවිෂය: විභාග සහතික පිටපතක් ලබා ගැනීම\n\n{{details}}\n\n{{sender}}",
  },
  {
    id: "emp-job-app",
    titleEn: "Job Application",
    titleSi: "රැකියා අයදුම්පත",
    category: "Employment & Career Documents",
    desc: "Formal application letter for a job vacancy.",
    bodyEn: "Date: {{date}}\nHR Manager,\n{{recipient}}\n\nSubject: Application for the Post of {{subject}}\n\nWith reference to your advertisement, I wish to apply for {{subject}}. {{details}}\n\nYours faithfully,\n{{sender}}",
    bodySi: "දිනය: {{date}}\nමානව සම්පත් කළමනාකරු,\n{{recipient}}\n\nවිෂය: {{subject}} තනතුර සඳහා අයදුම් කිරීම\n\n{{details}}\n\nමෙයට,\n{{sender}}",
  },
  {
    id: "emp-cover",
    titleEn: "Cover Letter",
    titleSi: "ආවරණ ලිපිය",
    category: "Employment & Career Documents",
    desc: "Professional cover letter accompanying a CV.",
    bodyEn: "Date: {{date}}\nHiring Manager, {{recipient}}\n\nDear Hiring Manager,\n\nI am excited to apply for {{subject}}. {{details}}\n\nBest regards,\n{{sender}}",
    bodySi: "දිනය: {{date}}\n{{recipient}} වෙත,\n\n{{subject}} තනතුර සඳහා මගේ ජීව දත්ත පත්‍රිකාව මෙයින් ඉදිරිපත් කරමි. {{details}}",
  },
  {
    id: "emp-resignation",
    titleEn: "Resignation Letter",
    titleSi: "සේවයෙන් ඉල්ලා අස්වීමේ ලිපිය",
    category: "Employment & Career Documents",
    desc: "Polite notice of resignation from employment.",
    bodyEn: "Date: {{date}}\nThe Manager, {{recipient}}\n\nSubject: Letter of Resignation\n\nPlease accept this letter as formal notification that I am resigning from my position effective {{details}}.\n\nSincerely,\n{{sender}}",
    bodySi: "දිනය: {{date}}\nකළමනාකාරතුමා, {{recipient}}\n\nවිෂය: සේවයෙන් ඉල්ලා අස්වීම\n\n{{details}} දින සිට මම මගේ තනතුරෙන් ඉල්ලා අස්වන බව කාරුණිකව දන්වා සිටිමි.\n\n{{sender}}",
  },
  {
    id: "emp-service-cert",
    titleEn: "Service Certificate Request",
    titleSi: "සේවා සහතික ඉල්ලීම",
    category: "Employment & Career Documents",
    desc: "Ask for a certificate confirming your employment.",
    bodyEn: "Date: {{date}}\nHR Department, {{recipient}}\n\nSubject: Request for Service Certificate\n\nKindly issue a service certificate confirming my employment period: {{details}}.\n\n{{sender}}",
    bodySi: "දිනය: {{date}}\n{{recipient}} වෙත,\n\nවිෂය: සේවා සහතිකයක් ඉල්ලීම\n\n{{details}} සේවා කාලය සනාථ කරමින් සේවා සහතිකයක් නිකුත් කරන මෙන් ඉල්ලා සිටිමි.",
  },
  {
    id: "emp-leave",
    titleEn: "Leave Request Letter",
    titleSi: "රැකියා නිවාඩු ඉල්ලීම",
    category: "Employment & Career Documents",
    desc: "Request annual, casual, or medical leave from work.",
    bodyEn: "Date: {{date}}\nThe Manager, {{recipient}}\n\nSubject: Leave Request\n\nI kindly request leave for {{details}}.\n\nThank you,\n{{sender}}",
    bodySi: "දිනය: {{date}}\nකළමනාකාරතුමා, {{recipient}}\n\nවිෂය: නිවාඩු අනුමත කර ගැනීම\n\n{{details}} සඳහා නිවාඩු අනුමත කර දෙන මෙන් ඉල්ලා සිටිමි.",
  },
  {
    id: "biz-invoice",
    titleEn: "Invoice",
    titleSi: "ඉන්වොයිසිය (Invoice)",
    category: "Business & Financial Documents",
    desc: "Record items, quantities, unit prices & LKR total.",
    isInvoiceLike: true,
    bodyEn: "INVOICE",
    bodySi: "ඉන්වොයිසිය (INVOICE)",
  },
  {
    id: "biz-quotation",
    titleEn: "Quotation",
    titleSi: "මිල ගණන් පත්‍රය (Quotation)",
    category: "Business & Financial Documents",
    desc: "Quote prices for goods or printing services.",
    isInvoiceLike: true,
    bodyEn: "QUOTATION",
    bodySi: "මිල ගණන් පත්‍රය (QUOTATION)",
  },
  {
    id: "biz-receipt",
    titleEn: "Receipt",
    titleSi: "ලදුපත (Receipt)",
    category: "Business & Financial Documents",
    desc: "Record a payment received from a customer.",
    isInvoiceLike: true,
    bodyEn: "OFFICIAL RECEIPT",
    bodySi: "ලදුපත (RECEIPT)",
  },
  {
    id: "biz-voucher",
    titleEn: "Payment Voucher",
    titleSi: "ගෙවීම් වවුචරය",
    category: "Business & Financial Documents",
    desc: "Internal petty cash or expense payment voucher.",
    isInvoiceLike: true,
    bodyEn: "PAYMENT VOUCHER",
    bodySi: "ගෙවීම් වවුචරය (PAYMENT VOUCHER)",
  },
  {
    id: "prop-vehicle",
    titleEn: "Vehicle Sale Agreement Draft",
    titleSi: "වාහන විකිණීමේ ගිවිසුම",
    category: "House, Land & Vehicle Documents",
    desc: "Standard buyer/seller vehicle transfer agreement draft.",
    bodyEn: "VEHICLE SALE AGREEMENT\nDate: {{date}}\nSeller: {{sender}} (NIC: {{nic}})\nBuyer: {{recipient}}\nVehicle & Price Details: {{details}}",
    bodySi: "වාහන විකිණීමේ ගිවිසුම\nදිනය: {{date}}\nවිකුණුම්කරු: {{sender}} ({{nic}})\nගැණුම්කරු: {{recipient}}\nවිස්තර: {{details}}",
  },
  {
    id: "prop-rent",
    titleEn: "House Rental Agreement Draft",
    titleSi: "නිවාස කුලී ගිවිසුම",
    category: "House, Land & Vehicle Documents",
    desc: "Monthly residential lease & key money terms draft.",
    bodyEn: "HOUSE RENTAL AGREEMENT\nDate: {{date}}\nLandlord: {{sender}}\nTenant: {{recipient}}\nProperty & Terms: {{details}}",
    bodySi: "නිවාස කුලී ගිවිසුම\nදිනය: {{date}}\nහිමිකරු: {{sender}}\nකුලීකරු: {{recipient}}\nකොන්දේසි: {{details}}",
  },
  {
    id: "med-record",
    titleEn: "Medical Record Copy Request",
    titleSi: "වෛද්‍ය වාර්තා ඉල්ලීම",
    category: "Medical & Insurance Letters",
    desc: "Request clinic or hospital medical report copies.",
    bodyEn: "Date: {{date}}\nMedical Officer In-Charge, {{recipient}}\n\nSubject: Request for Medical Record Copy\n\nPatient: {{sender}} (NIC: {{nic}})\nDetails: {{details}}",
    bodySi: "දිනය: {{date}}\nවෛද්‍ය අධිකාරිතුමා, {{recipient}}\n\nවිෂය: වෛද්‍ය වාර්තා පිටපතක් ඉල්ලීම\n\nරෝගියා: {{sender}} ({{nic}})\nවිස්තර: {{details}}",
  },
  {
    id: "med-insurance",
    titleEn: "Insurance Claim Letter",
    titleSi: "රක්ෂණ වන්දි ඉල්ලීම",
    category: "Medical & Insurance Letters",
    desc: "Submit a medical or vehicle insurance claim notice.",
    bodyEn: "Date: {{date}}\nClaims Manager, {{recipient}}\n\nSubject: Insurance Claim — {{subject}}\n\nPolicyholder: {{sender}}\nClaim Details: {{details}}",
    bodySi: "දිනය: {{date}}\nහිමිකම් කළමනාකරු, {{recipient}}\n\nවිෂය: රක්ෂණ වන්දි ඉල්ලීම — {{subject}}\n\n{{details}}",
  },
  {
    id: "pub-passport",
    titleEn: "Passport / NIC Service Cover Note",
    titleSi: "විදේශ ගමන් බලපත්‍ර / හැඳුනුම්පත් සටහන",
    category: "Other Public Service Documents",
    desc: "Cover note & checklist for Sri Lankan Passport / DRP NIC submissions.",
    bodyEn: "Date: {{date}}\nDepartment of Immigration / Registration of Persons\n\nApplicant: {{sender}} (NIC: {{nic}})\nAddress: {{address}}\nRemarks: {{details}}",
    bodySi: "දිනය: {{date}}\nආගමන විගමන / පුද්ගලයින් ලියාපදිංචි කිරීමේ දෙපාර්තමේන්තුව\n\nඅයදුම්කරු: {{sender}} ({{nic}})\nලිපිනය: {{address}}\nවිස්තර: {{details}}",
  },
  {
    id: "pub-utility",
    titleEn: "CEB / Water Board New Connection Letter",
    titleSi: "විදුලි / ජල සැපයුම් ඉල්ලීම",
    category: "Other Public Service Documents",
    desc: "Request a new electricity or water meter connection.",
    bodyEn: "Date: {{date}}\nArea Engineer, {{recipient}}\n\nSubject: New Service Connection Request\n\nApplicant: {{sender}}\nPremises Address: {{address}}\nDetails: {{details}}",
    bodySi: "දිනය: {{date}}\nප්‍රාදේශීය ඉංජිනේරුතුමා, {{recipient}}\n\nවිෂය: නව සේවා සැපයුමක් ඉල්ලීම\n\n{{address}} ස්ථානය සඳහා {{details}}.",
  },
];

export function DocumentsFormsScreen({
  savedDocs,
  isTrial,
  onSaveDoc,
  onRequestUpgrade,
}: DocumentsFormsScreenProps) {
  const [lang, setLang] = useState<"en" | "si">("en");
  const [cat, setCat] = useState("All");
  const [query, setQuery] = useState("");
  const [activeTpl, setActiveTpl] = useState<DocTemplateDef>(DOC_TEMPLATES_30[0]);

  const [fields, setFields] = useState({
    date: new Date().toISOString().slice(0, 10),
    sender: "A.B.C. Perera",
    nic: "199512345678",
    address: "No. 15, Main Street, Gampaha",
    recipient: "Divisional Secretariat, Gampaha",
    subject: "Official Request",
    details: "please provide the necessary confirmation at your earliest convenience",
    invoiceNo: "INV-2026-001",
    businessName: "Zenexis Bookshop & Print Studio",
  });

  const [lineItems, setLineItems] = useState([
    { desc: "Name Stickers (A4 Sheet)", qty: 2, unitPrice: 250 },
    { desc: "A4 Colour Printout", qty: 5, unitPrice: 80 },
  ]);

  const [customBody, setCustomBody] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return DOC_TEMPLATES_30.filter((d) => {
      if (cat !== "All" && d.category !== cat) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return d.titleEn.toLowerCase().includes(q) || d.titleSi.includes(query) || d.desc.toLowerCase().includes(q);
      }
      return true;
    });
  }, [cat, query]);

  const invoiceTotal = lineItems.reduce((sum, it) => sum + it.qty * it.unitPrice, 0);

  const renderedText = useMemo(() => {
    if (customBody !== null) return customBody;
    if (activeTpl.isInvoiceLike) {
      const header = lang === "si" ? activeTpl.bodySi : activeTpl.bodyEn;
      const rowsTxt = lineItems
        .map((it, i) => `${i + 1}. ${it.desc}  |  Qty: ${it.qty} × Rs. ${it.unitPrice} = Rs. ${(it.qty * it.unitPrice).toFixed(2)}`)
        .join("\n");
      return `${header}\n\n${fields.businessName}\n${fields.address}\n\nRef No: ${fields.invoiceNo}\nDate: ${fields.date}\nBill To: ${fields.recipient}\n\nItems:\n${rowsTxt}\n\nTOTAL AMOUNT (LKR): Rs. ${invoiceTotal.toFixed(2)}\n\nNotes: ${fields.details}`;
    }
    const raw = lang === "si" ? activeTpl.bodySi : activeTpl.bodyEn;
    return raw
      .replaceAll("{{date}}", fields.date)
      .replaceAll("{{sender}}", fields.sender)
      .replaceAll("{{nic}}", fields.nic)
      .replaceAll("{{address}}", fields.address)
      .replaceAll("{{recipient}}", fields.recipient)
      .replaceAll("{{subject}}", fields.subject)
      .replaceAll("{{details}}", fields.details);
  }, [activeTpl, lang, fields, lineItems, invoiceTotal, customBody]);

  return (
    <div className="space-y-5">
      <div className="no-print rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">30 SRI LANKAN TEMPLATES</p>
          <h1 className="text-xl font-extrabold mt-0.5">Documents & Forms</h1>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl bg-[var(--surface-input)] p-1 border border-[var(--line-blue)] text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setLang("si");
                setCustomBody(null);
              }}
              className={`px-3 py-1 rounded-lg cursor-pointer ${lang === "si" ? "bg-[var(--primary-blue)] text-white" : ""}`}
            >
              සිංහල
            </button>
            <button
              type="button"
              onClick={() => {
                setLang("en");
                setCustomBody(null);
              }}
              className={`px-3 py-1 rounded-lg cursor-pointer ${lang === "en" ? "bg-[var(--primary-blue)] text-white" : ""}`}
            >
              English
            </button>
          </div>
        </div>
      </div>

      <div className="no-print rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-3">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[var(--muted)] absolute left-3 top-2.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search in Sinhala or English..."
            className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] pl-9 pr-3 text-xs"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {DOC_CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                cat === c ? "bg-[var(--primary-blue)] text-white" : "bg-[var(--surface-input)] text-[var(--muted)]"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left List */}
        <div className="no-print xl:col-span-5 space-y-2 max-h-[650px] overflow-y-auto pr-1">
          {filtered.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => {
                setActiveTpl(d);
                setCustomBody(null);
              }}
              className={`w-full p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                activeTpl.id === d.id
                  ? "bg-[var(--surface)] border-[var(--primary-blue)] ring-2 ring-[var(--primary-blue)]/20"
                  : "bg-[var(--surface)] border-[var(--line-blue)] hover:border-[var(--primary-blue)]"
              }`}
            >
              <p className="text-sm font-bold">{lang === "si" ? d.titleSi : d.titleEn}</p>
              <p className="text-[11px] text-[var(--muted)] mt-0.5">{d.desc}</p>
              <p className="text-[10px] font-semibold text-[var(--brand)] mt-1">{d.category}</p>
            </button>
          ))}
        </div>

        {/* Right Form & Editable Final Document */}
        <div className="xl:col-span-7 space-y-4">
          <div className="no-print rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-3 text-xs">
            <h2 className="text-sm font-bold">{lang === "si" ? activeTpl.titleSi : activeTpl.titleEn}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="date"
                value={fields.date}
                onChange={(e) => {
                  setCustomBody(null);
                  setFields({ ...fields, date: e.target.value });
                }}
                className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
              />
              <input
                type="text"
                value={activeTpl.isInvoiceLike ? fields.businessName : fields.sender}
                onChange={(e) => {
                  setCustomBody(null);
                  setFields(activeTpl.isInvoiceLike ? { ...fields, businessName: e.target.value } : { ...fields, sender: e.target.value });
                }}
                placeholder={activeTpl.isInvoiceLike ? "Business name" : "Your name"}
                className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
              />
              <input
                type="text"
                value={fields.recipient}
                onChange={(e) => {
                  setCustomBody(null);
                  setFields({ ...fields, recipient: e.target.value });
                }}
                placeholder={activeTpl.isInvoiceLike ? "Customer name" : "Recipient / Office"}
                className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
              />
              <input
                type="text"
                value={activeTpl.isInvoiceLike ? fields.invoiceNo : fields.nic}
                onChange={(e) => {
                  setCustomBody(null);
                  setFields(activeTpl.isInvoiceLike ? { ...fields, invoiceNo: e.target.value } : { ...fields, nic: e.target.value });
                }}
                placeholder={activeTpl.isInvoiceLike ? "Document No." : "NIC Number"}
                className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
              />
              <input
                type="text"
                value={fields.address}
                onChange={(e) => {
                  setCustomBody(null);
                  setFields({ ...fields, address: e.target.value });
                }}
                placeholder="Address"
                className="sm:col-span-2 h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
              />
            </div>

            {activeTpl.isInvoiceLike && (
              <div className="space-y-2 border-t border-[var(--line-blue)] pt-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold">Items & Pricing (Total: Rs. {invoiceTotal.toFixed(2)})</span>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomBody(null);
                      setLineItems([...lineItems, { desc: "New Item", qty: 1, unitPrice: 100 }]);
                    }}
                    className="text-[var(--primary-blue)] font-bold inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add row
                  </button>
                </div>
                {lineItems.map((it, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      type="text"
                      value={it.desc}
                      onChange={(e) => {
                        setCustomBody(null);
                        setLineItems(lineItems.map((x, idx) => (idx === i ? { ...x, desc: e.target.value } : x)));
                      }}
                      className="flex-1 h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                    />
                    <input
                      type="number"
                      value={it.qty}
                      onChange={(e) => {
                        setCustomBody(null);
                        setLineItems(lineItems.map((x, idx) => (idx === i ? { ...x, qty: Number(e.target.value) || 0 } : x)));
                      }}
                      className="w-16 h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2 text-center"
                    />
                    <input
                      type="number"
                      value={it.unitPrice}
                      onChange={(e) => {
                        setCustomBody(null);
                        setLineItems(lineItems.map((x, idx) => (idx === i ? { ...x, unitPrice: Number(e.target.value) || 0 } : x)));
                      }}
                      className="w-24 h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2 text-right"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setCustomBody(null);
                        setLineItems(lineItems.filter((_, idx) => idx !== i));
                      }}
                      className="p-1 text-rose-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="print-only-sheet rounded-2xl bg-white text-slate-900 border border-slate-300 p-6 shadow-md space-y-3">
            <div className="no-print flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Edit the final document</span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(renderedText);
                    const btn = document.getElementById("doc-copy-btn");
                    if (btn) {
                      const prev = btn.textContent;
                      btn.textContent = "Copied!";
                      setTimeout(() => { btn.textContent = prev || "Copy"; }, 1400);
                    }
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" /> <span id="doc-copy-btn">Copy</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (isTrial) {
                      onRequestUpgrade("Downloading document PDF requires Full Access");
                      return;
                    }
                    if (typeof document !== "undefined" && "fonts" in document) {
                      await document.fonts.ready;
                    }
                    const wPx = 1240;
                    const hPx = 1754;
                    const pad = 96;
                    const c = document.createElement("canvas");
                    c.width = wPx;
                    c.height = hPx;
                    const ctx = c.getContext("2d");
                    if (!ctx) return;
                    const fontStack = `"Noto Sans Sinhala", "Noto Sans Tamil", "Inter", Arial, sans-serif`;
                    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
                    const maxW = wPx - pad * 2;
                    const lineH = 38;
                    const lines: string[] = [];
                    ctx.font = `500 24px ${fontStack}`;
                    for (const para of renderedText.split(/\r?\n/)) {
                      const words = para.split(/\s+/).filter(Boolean);
                      if (words.length === 0) { lines.push(""); continue; }
                      let cur = "";
                      for (const w of words) {
                        const t = cur ? `${cur} ${w}` : w;
                        if (ctx.measureText(t).width <= maxW || !cur) cur = t;
                        else { lines.push(cur); cur = w; }
                      }
                      if (cur) lines.push(cur);
                    }
                    const perPage = Math.max(10, Math.floor((hPx - pad * 2 - 48) / lineH));
                    const pages = Math.max(1, Math.ceil(lines.length / perPage));
                    for (let p = 0; p < pages; p++) {
                      if (p > 0) pdf.addPage("a4", "portrait");
                      ctx.fillStyle = "#ffffff";
                      ctx.fillRect(0, 0, wPx, hPx);
                      ctx.fillStyle = "#0f172a";
                      ctx.textAlign = "left";
                      ctx.textBaseline = "top";
                      if (p === 0) {
                        ctx.font = `700 28px ${fontStack}`;
                        ctx.fillText(lang === "si" ? activeTpl.titleSi : activeTpl.titleEn, pad, pad - 12);
                        ctx.fillStyle = "#cbd5e1";
                        ctx.fillRect(pad, pad + 32, maxW, 2);
                      }
                      ctx.font = `500 24px ${fontStack}`;
                      ctx.fillStyle = "#1e293b";
                      const slice = lines.slice(p * perPage, (p + 1) * perPage);
                      slice.forEach((ln, idx) => {
                        ctx.fillText(ln, pad, pad + (p === 0 ? 52 : 0) + idx * lineH);
                      });
                      pdf.addImage(c.toDataURL("image/png"), "PNG", 0, 0, 210, 297, undefined, "FAST");
                    }
                    pdf.save(`${activeTpl.id}.pdf`);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-300 text-slate-800 text-xs font-bold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> PDF
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onSaveDoc({
                      id: `doc-${Date.now()}`,
                      templateId: activeTpl.id,
                      title: lang === "si" ? activeTpl.titleSi : activeTpl.titleEn,
                      language: lang,
                      content: renderedText,
                      fields,
                      updatedAt: Date.now(),
                    })
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" /> Save on this device
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (isTrial) {
                      onRequestUpgrade("Printing documents requires Full Access");
                      return;
                    }
                    window.print();
                  }}
                  className="inline-flex items-center gap-1 px-4 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" /> Print
                </button>
              </div>
            </div>

            <textarea
              rows={16}
              value={renderedText}
              onChange={(e) => setCustomBody(e.target.value)}
              className="w-full rounded-xl border border-slate-200 p-4 text-sm leading-relaxed font-sans outline-none resize-y"
            />
          </div>

          {savedDocs.length > 0 && (
            <div className="no-print rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-2">
              <p className="text-xs font-bold">Recently saved documents ({savedDocs.length})</p>
              <div className="flex flex-wrap gap-2">
                {savedDocs.map((sd) => (
                  <button
                    key={sd.id}
                    type="button"
                    onClick={() => setCustomBody(sd.content)}
                    className="px-3 py-1 rounded-xl bg-[var(--surface-input)] border border-[var(--line-blue)] text-xs font-semibold cursor-pointer"
                  >
                    {sd.title}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
