package com.carenest.backend.service;

import com.carenest.backend.exception.ForbiddenOperationException;
import com.carenest.backend.exception.ResourceNotFoundException;
import com.carenest.backend.model.AppointmentStatus;
import com.carenest.backend.model.Hospital;
import com.carenest.backend.model.PatientLabAccess;
import com.carenest.backend.model.User;
import com.carenest.backend.repository.AppointmentRepository;
import com.carenest.backend.repository.HospitalRepository;
import com.carenest.backend.repository.PatientLabAccessRepository;
import com.carenest.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;

@Service
public class PatientLabAccessService {
    private final PatientLabAccessRepository grants;
    private final UserRepository users;
    private final HospitalRepository hospitals;
    private final AppointmentRepository appointments;

    public PatientLabAccessService(PatientLabAccessRepository grants, UserRepository users,
                                   HospitalRepository hospitals, AppointmentRepository appointments) {
        this.grants = grants;
        this.users = users;
        this.hospitals = hospitals;
        this.appointments = appointments;
    }

    @Transactional(readOnly = true)
    public Instant expiresAt(Long patientId, Long hospitalId) {
        Instant now = Instant.now();
        return grants.findByPatientIdAndHospitalId(patientId, hospitalId)
                .map(PatientLabAccess::getExpiresAt).filter(expiry -> expiry.isAfter(now)).orElse(null);
    }

    @Transactional
    public Instant allow(Long patientId, Long hospitalId) {
        User patient = lockActivePatient(patientId);
        Hospital hospital = hospitals.findById(hospitalId).filter(Hospital::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Hospital unavailable"));
        Instant expiry = Instant.now().plus(Duration.ofHours(24));
        PatientLabAccess grant = grants.findByPatientIdAndHospitalId(patientId, hospitalId)
                .orElseGet(() -> new PatientLabAccess(patient, hospital, expiry));
        grant.extendUntil(expiry);
        grants.save(grant);
        return expiry;
    }

    @Transactional
    public void revoke(Long patientId, Long hospitalId) {
        lockActivePatient(patientId);
        grants.findByPatientIdAndHospitalId(patientId, hospitalId).ifPresent(grants::delete);
    }

    @Transactional(readOnly = true)
    public void requireEligible(Long patientId, Long hospitalId, boolean allowWalkIn) {
        if (!appointments.existsByHospitalIdAndPatientIdAndStatusNot(hospitalId, patientId, AppointmentStatus.CANCELLED)
                && !(allowWalkIn && grants.existsByPatientIdAndHospitalIdAndExpiresAtAfter(patientId, hospitalId, Instant.now()))) {
            throw new ForbiddenOperationException("Patient has no eligible visit or lab access at this hospital");
        }
    }

    public User lockActivePatient(Long patientId) {
        return users.findLockedById(patientId).filter(User::isActive)
                .orElseThrow(() -> new ForbiddenOperationException("Patient account is unavailable"));
    }
}
