package com.carenest.backend.bootstrap;

import com.carenest.backend.model.DoctorProfile;
import com.carenest.backend.model.DoctorSchedule;
import com.carenest.backend.model.Hospital;
import com.carenest.backend.model.PatientProfile;
import com.carenest.backend.model.Role;
import com.carenest.backend.model.User;
import com.carenest.backend.repository.DoctorProfileRepository;
import com.carenest.backend.repository.DoctorScheduleRepository;
import com.carenest.backend.repository.HospitalRepository;
import com.carenest.backend.repository.PatientProfileRepository;
import com.carenest.backend.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalTime;
import java.util.List;

@Component
@ConditionalOnProperty(name = "carenest.seed.enabled", havingValue = "true")
public class DemoDataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final HospitalRepository hospitalRepository;
    private final DoctorProfileRepository doctorProfileRepository;
    private final DoctorScheduleRepository doctorScheduleRepository;
    private final PatientProfileRepository patientProfileRepository;
    private final PasswordEncoder passwordEncoder;

    public DemoDataSeeder(UserRepository userRepository,
                          HospitalRepository hospitalRepository,
                          DoctorProfileRepository doctorProfileRepository,
                          DoctorScheduleRepository doctorScheduleRepository,
                          PatientProfileRepository patientProfileRepository,
                          PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.hospitalRepository = hospitalRepository;
        this.doctorProfileRepository = doctorProfileRepository;
        this.doctorScheduleRepository = doctorScheduleRepository;
        this.patientProfileRepository = patientProfileRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.existsByEmailIgnoreCase("admin@carenest.local")) {
            return;
        }

        createUser("CareNest Platform Admin", "admin@carenest.local", "admin123", "+8801700000000", Role.PLATFORM_ADMIN, null);

        Hospital h1 = createHospital("CareNest Central Hospital", "CN-DHK-01",
                "42 Panthapath, Dhanmondi", "Dhaka", "+8801711000001", "central@carenest.local",
                "Multi-specialty tertiary care hospital with 24/7 emergency and digital diagnostic center.");
        Hospital h2 = createHospital("Chattogram Heart & General Hospital", "CN-CTG-02",
                "18 GEC Circle, Nasirabad", "Chattogram", "+8801811000002", "ctg@carenest.local",
                "Cardiac, orthopedic, and internal medicine specialists with rapid digital lab reporting.");

        createUser("Dhaka Committee Chair", "committee@carenest.local", "committee123", "+8801711000010", Role.HOSPITAL_COMMITTEE, h1);
        createUser("Chattogram Committee Chair", "committee.ctg@carenest.local", "committee123", "+8801811000010", Role.HOSPITAL_COMMITTEE, h2);

        createUser("Lab Tech Nusrat", "lab@carenest.local", "lab123", "+8801711000020", Role.LAB_ASSISTANT, h1);
        createUser("Lab Tech Rafiq", "lab.ctg@carenest.local", "lab123", "+8801811000020", Role.LAB_ASSISTANT, h2);

        DoctorProfile doc1 = createDoctor(h1, "Dr. Farhana Ahmed", "doctor@carenest.local", "doctor123",
                "Cardiology", "MBBS, MD (Cardiology)", "BMDC-44102", 11,
                new BigDecimal("1200.00"), "Chamber 304",
                "Senior interventional cardiologist focusing on hypertension and preventive cardiology.");
        addScheduleRange(doc1, List.of(DayOfWeek.MONDAY, DayOfWeek.WEDNESDAY, DayOfWeek.SATURDAY),
                LocalTime.of(9, 0), LocalTime.of(13, 0), 20, 2);

        DoctorProfile doc2 = createDoctor(h1, "Dr. Mahmudul Hasan", "mahmudul@carenest.local", "doctor123",
                "Medicine", "MBBS, FCPS (Medicine)", "BMDC-51209", 9,
                new BigDecimal("900.00"), "Chamber 205",
                "Internal medicine specialist for diabetes, fever workups, and chronic care.");
        addScheduleRange(doc2, List.of(DayOfWeek.SUNDAY, DayOfWeek.TUESDAY, DayOfWeek.THURSDAY),
                LocalTime.of(16, 0), LocalTime.of(20, 0), 20, 2);

        DoctorProfile doc3 = createDoctor(h2, "Dr. Tasnim Chowdhury", "tasnim@carenest.local", "doctor123",
                "Pediatrics", "MBBS, DCH, FCPS", "BMDC-60811", 7,
                new BigDecimal("850.00"), "Chamber 108",
                "Pediatrician specializing in child nutrition, immunization, and respiratory care.");
        addScheduleRange(doc3, List.of(DayOfWeek.SUNDAY, DayOfWeek.MONDAY, DayOfWeek.WEDNESDAY, DayOfWeek.THURSDAY),
                LocalTime.of(10, 0), LocalTime.of(14, 0), 30, 1);

        User patient = createUser("Sadiul Islam", "patient@carenest.local", "patient123", "+8801711000099", Role.PATIENT, null);
        PatientProfile profile = new PatientProfile();
        profile.setUser(patient);
        profile.setBloodGroup("O+");
        profile.setGender("Male");
        profile.setAllergies("Penicillin");
        profile.setChronicConditions("Mild Seasonal Asthma");
        profile.setEmergencyContactName("Karim Islam");
        profile.setEmergencyContactPhone("+8801711000088");
        profile.setAddress("Dhanmondi 15, Dhaka");
        patientProfileRepository.save(profile);
    }

    private Hospital createHospital(String name, String code, String address, String city,
                                    String phone, String email, String desc) {
        Hospital h = new Hospital();
        h.setName(name);
        h.setCode(code);
        h.setAddress(address);
        h.setCity(city);
        h.setPhone(phone);
        h.setEmail(email);
        h.setDescription(desc);
        h.setEmergencyAvailable(true);
        h.setActive(true);
        return hospitalRepository.save(h);
    }

    private User createUser(String name, String email, String rawPass, String phone, Role role, Hospital hospital) {
        User u = new User();
        u.setFullName(name);
        u.setEmail(email);
        u.setPasswordHash(passwordEncoder.encode(rawPass));
        u.setPhone(phone);
        u.setRole(role);
        u.setHospital(hospital);
        u.setActive(true);
        return userRepository.save(u);
    }

    private DoctorProfile createDoctor(Hospital hospital, String name, String email, String pass,
                                       String spec, String qual, String license, int exp,
                                       BigDecimal fee, String room, String bio) {
        User user = createUser(name, email, pass, "+8801711000050", Role.DOCTOR, hospital);
        DoctorProfile d = new DoctorProfile();
        d.setUser(user);
        d.setHospital(hospital);
        d.setSpecialization(spec);
        d.setQualification(qual);
        d.setLicenseNumber(license);
        d.setExperienceYears(exp);
        d.setConsultationFee(fee);
        d.setChamberRoom(room);
        d.setBio(bio);
        d.setActive(true);
        return doctorProfileRepository.save(d);
    }

    private void addScheduleRange(DoctorProfile doc, List<DayOfWeek> days,
                                  LocalTime start, LocalTime end, int duration, int maxPatients) {
        for (DayOfWeek day : days) {
            DoctorSchedule s = new DoctorSchedule();
            s.setDoctor(doc);
            s.setHospital(doc.getHospital());
            s.setDayOfWeek(day);
            s.setStartTime(start);
            s.setEndTime(end);
            s.setSlotDurationMinutes(duration);
            s.setMaxPatientsPerSlot(maxPatients);
            s.setActive(true);
            doctorScheduleRepository.save(s);
        }
    }
}
