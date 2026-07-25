"use client";

import { useState } from "react";

export default function ReportArchivePage() {
  const [loading, setLoading] = useState(false);

  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [reportType, setReportType] = useState("");

  const handleGeneratePDF = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!month || !year || !reportType) {
      alert("Please select Month, Year, and Report Type");
      return;
    }

    try {
      setLoading(true);

      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1];

      const apiUrl = new URL(
        `${process.env.NEXT_PUBLIC_API_URL}/tasks/report/pdf`,
      );
      if (month) apiUrl.searchParams.append("month", month);
      if (year) apiUrl.searchParams.append("year", year);
      if (reportType) apiUrl.searchParams.append("type", reportType);

      const response = await fetch(apiUrl.toString(), {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to generate PDF");
      }

      const blob = await response.blob();

      const fileUrl = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = fileUrl;
      a.download = `Orbitask-Report-${month}-${year}.pdf`;
      document.body.appendChild(a);
      a.click();

      a.remove();
      window.URL.revokeObjectURL(fileUrl);
    } catch (error) {
      console.error(error);
      alert("Terjadi kesalahan saat mengunduh PDF.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 w-full min-w-0">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Report Archive</h1>
        <p className="text-gray-500 mt-1">
          Generate and download task reports.
        </p>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#EFEDEC] max-w-3xl mx-auto">
        <h2 className="text-lg font-semibold mb-6 border-b border-[#EFEDEC] pb-4">
          Download PDF
        </h2>
        <form
          onSubmit={handleGeneratePDF}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-700">
              Month
            </label>
            <select
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="w-full border border-[#EFEDEC] rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-black/20 outline-none bg-gray-50/50"
            >
              <option value="" disabled>
                Select Month
              </option>
              <option value="01">January</option>
              <option value="02">February</option>
              <option value="03">March</option>
              <option value="04">April</option>
              <option value="05">May</option>
              <option value="06">June</option>
              <option value="07">July</option>
              <option value="08">August</option>
              <option value="09">September</option>
              <option value="10">October</option>
              <option value="11">November</option>
              <option value="12">December</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-700">
              Year
            </label>
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="w-full border border-[#EFEDEC] rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-black/20 outline-none bg-gray-50/50"
            >
              <option value="" disabled>
                Select Year
              </option>
              <option value="2024">2024</option>
              <option value="2025">2025</option>
              <option value="2026">2026</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-semibold mb-2 text-gray-700">
              Report Type
            </label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full border border-[#EFEDEC] rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-black/20 outline-none bg-gray-50/50"
            >
              <option value="" disabled>
                Select Report Type
              </option>
              <option value="monthly">Monthly Summary</option>
            </select>
          </div>

          <div className="md:col-span-2 flex justify-end pt-4 border-t border-[#EFEDEC]">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-lg bg-black text-white text-sm font-bold hover:opacity-90 transition disabled:opacity-50 flex items-center gap-2"
            >
              {loading ? "Generating..." : "Generate PDF"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
