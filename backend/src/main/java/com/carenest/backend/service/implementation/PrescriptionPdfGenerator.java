package com.carenest.backend.service.implementation;

import com.carenest.backend.dto.MedicationItemDto;
import com.carenest.backend.dto.PrescriptionDto;
import com.lowagie.text.Chunk;
import com.lowagie.text.Document;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import org.springframework.stereotype.Component;

import java.awt.Color;
import java.io.ByteArrayOutputStream;

@Component
public class PrescriptionPdfGenerator {

    private static final Color BRAND_DARK = new Color(11, 59, 96);
    private static final Color BRAND_TEAL = new Color(14, 116, 144);
    private static final Color LIGHT_BG = new Color(241, 245, 249);
    private static final Color CARE_BG = new Color(236, 254, 255);

    public byte[] generate(PrescriptionDto rx) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        Document doc = new Document(PageSize.A4, 36, 36, 36, 36);
        PdfWriter.getInstance(doc, out);
        doc.open();

        Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 17, Color.WHITE);
        Font subFont = FontFactory.getFont(FontFactory.HELVETICA, 9.5f, new Color(224, 242, 254));
        Font sectionFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11.5f, BRAND_DARK);
        Font boldFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9.5f, Color.BLACK);
        Font bodyFont = FontFactory.getFont(FontFactory.HELVETICA, 9.5f, Color.DARK_GRAY);
        Font tableHeaderFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9.5f, Color.WHITE);

        // Hospital Header Banner
        PdfPTable header = new PdfPTable(1);
        header.setWidthPercentage(100);
        PdfPCell headerCell = new PdfPCell();
        headerCell.setBackgroundColor(BRAND_DARK);
        headerCell.setPadding(14);
        headerCell.setBorder(0);
        headerCell.addElement(new Paragraph(rx.getHospitalName() + " — Digital Prescription", titleFont));
        String hospMeta = (rx.getHospitalAddress() != null ? rx.getHospitalAddress() : "")
                + (rx.getHospitalPhone() != null ? "  |  Tel: " + rx.getHospitalPhone() : "");
        headerCell.addElement(new Paragraph(hospMeta, subFont));
        header.addCell(headerCell);
        doc.add(header);
        doc.add(Chunk.NEWLINE);

        // Doctor & Patient Meta Table
        PdfPTable meta = new PdfPTable(2);
        meta.setWidthPercentage(100);
        meta.setWidths(new float[]{1f, 1f});

        PdfPCell docCell = new PdfPCell();
        docCell.setBackgroundColor(LIGHT_BG);
        docCell.setPadding(10);
        docCell.setBorderColor(new Color(203, 213, 225));
        docCell.addElement(new Paragraph("Physician", sectionFont));
        docCell.addElement(new Paragraph("Dr. " + rx.getDoctorName(), boldFont));
        docCell.addElement(new Paragraph(rx.getDoctorSpecialization()
                + (rx.getDoctorQualification() != null ? " (" + rx.getDoctorQualification() + ")" : ""), bodyFont));

        PdfPCell patCell = new PdfPCell();
        patCell.setBackgroundColor(LIGHT_BG);
        patCell.setPadding(10);
        patCell.setBorderColor(new Color(203, 213, 225));
        patCell.addElement(new Paragraph("Patient & Visit", sectionFont));
        patCell.addElement(new Paragraph("Patient: " + rx.getPatientName(), boldFont));
        patCell.addElement(new Paragraph("Visit Date: " + rx.getAppointmentDate() + "   |   Rx #" + rx.getId(), bodyFont));

        meta.addCell(docCell);
        meta.addCell(patCell);
        doc.add(meta);
        doc.add(Chunk.NEWLINE);

        // Diagnosis & Clinical Notes
        doc.add(new Paragraph("Diagnosis", sectionFont));
        doc.add(new Paragraph(rx.getDiagnosis(), bodyFont));
        if (rx.getClinicalNotes() != null && !rx.getClinicalNotes().isBlank()) {
            doc.add(new Paragraph("Clinical Notes: " + rx.getClinicalNotes(), bodyFont));
        }
        doc.add(Chunk.NEWLINE);

        // Rx Medications Table
        doc.add(new Paragraph("Rx — Prescribed Medications", sectionFont));
        PdfPTable medTable = new PdfPTable(5);
        medTable.setWidthPercentage(100);
        medTable.setSpacingBefore(6);
        medTable.setWidths(new float[]{2.2f, 1.2f, 1.5f, 1.1f, 2.0f});

        String[] cols = {"Medicine", "Dosage", "Frequency", "Duration", "Instructions"};
        for (String col : cols) {
            PdfPCell th = new PdfPCell(new Phrase(col, tableHeaderFont));
            th.setBackgroundColor(BRAND_TEAL);
            th.setPadding(7);
            th.setBorderColor(Color.WHITE);
            medTable.addCell(th);
        }

        if (rx.getMedications() != null) {
            for (MedicationItemDto m : rx.getMedications()) {
                medTable.addCell(makeCell(m.getName(), boldFont));
                medTable.addCell(makeCell(m.getDosage(), bodyFont));
                medTable.addCell(makeCell(m.getFrequency(), bodyFont));
                medTable.addCell(makeCell(m.getDuration(), bodyFont));
                medTable.addCell(makeCell(m.getInstruction() != null ? m.getInstruction() : "-", bodyFont));
            }
        }
        doc.add(medTable);
        doc.add(Chunk.NEWLINE);

        // Care & Lifestyle Guidelines Box ("Ki Ki Mene Cholte Hobe")
        PdfPTable careBox = new PdfPTable(1);
        careBox.setWidthPercentage(100);
        PdfPCell careCell = new PdfPCell();
        careCell.setBackgroundColor(CARE_BG);
        careCell.setBorderColor(BRAND_TEAL);
        careCell.setBorderWidth(1.5f);
        careCell.setPadding(11);
        careCell.addElement(new Paragraph("Care & Lifestyle Guidelines (What to Follow)", sectionFont));

        appendLine(careCell, "Daily Routine / Lifestyle: ", rx.getLifestyleGuidelines(), boldFont, bodyFont);
        appendLine(careCell, "Dietary Advice: ", rx.getDietaryAdvice(), boldFont, bodyFont);
        appendLine(careCell, "Precautions & Warning Signs: ", rx.getPrecautions(), boldFont, bodyFont);
        appendLine(careCell, "Recommended Lab Tests: ", rx.getRecommendedTests(), boldFont, bodyFont);
        if (rx.getFollowUpDate() != null) {
            appendLine(careCell, "Next Follow-up Date: ", rx.getFollowUpDate().toString(), boldFont, bodyFont);
        }
        careBox.addCell(careCell);
        doc.add(careBox);
        doc.add(Chunk.NEWLINE);

        Paragraph footer = new Paragraph(
                "Generated by CareNest Healthcare Platform • Valid Digital Prescription",
                FontFactory.getFont(FontFactory.HELVETICA_OBLIQUE, 8.5f, Color.GRAY));
        footer.setAlignment(Element.ALIGN_RIGHT);
        doc.add(footer);

        doc.close();
        return out.toByteArray();
    }

    private PdfPCell makeCell(String text, Font font) {
        PdfPCell cell = new PdfPCell(new Phrase(text != null ? text : "", font));
        cell.setPadding(6);
        cell.setBorderColor(new Color(203, 213, 225));
        return cell;
    }

    private void appendLine(PdfPCell cell, String label, String value, Font boldFont, Font bodyFont) {
        if (value == null || value.isBlank()) {
            return;
        }
        Paragraph p = new Paragraph();
        p.setSpacingBefore(4);
        p.add(new Chunk(label, boldFont));
        p.add(new Chunk(value, bodyFont));
        cell.addElement(p);
    }
}
