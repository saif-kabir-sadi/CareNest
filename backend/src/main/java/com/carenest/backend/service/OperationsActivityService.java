package com.carenest.backend.service;

import com.carenest.backend.repository.AppointmentRepository;
import com.carenest.backend.repository.LabReportRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.stream.IntStream;

@Service
public class OperationsActivityService {
    public record Day(LocalDate date, long appointments, long reports) {}

    private final AppointmentRepository appointments;
    private final LabReportRepository reports;

    public OperationsActivityService(AppointmentRepository appointments, LabReportRepository reports) {
        this.appointments = appointments;
        this.reports = reports;
    }

    @Transactional(readOnly = true)
    public List<Day> lastSevenDays(Long hospitalId) {
        ZoneId zone = ZoneId.systemDefault();
        LocalDate first = LocalDate.now(zone).minusDays(6);
        return IntStream.range(0, 7).mapToObj(offset -> {
            LocalDate date = first.plusDays(offset);
            return new Day(date, appointments.countActivity(hospitalId, date), reports.countActivity(
                    hospitalId, date.atStartOfDay(zone).toInstant(), date.plusDays(1).atStartOfDay(zone).toInstant()));
        }).toList();
    }
}
