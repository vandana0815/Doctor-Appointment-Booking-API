
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to read JSON data
app.use(express.json());

// Serve frontend files from public folder
app.use(express.static("public"));

// Temporary appointment storage
let appointments = [];

// Available doctors
const doctors = [
    {
        id: 1,
        name: "Dr. Ravi",
        specialization: "Cardiologist"
    },
    {
        id: 2,
        name: "Dr. Priya",
        specialization: "Dermatologist"
    },
    {
        id: 3,
        name: "Dr. Kumar",
        specialization: "General Physician"
    }
];

// Welcome route
app.get("/", (req, res) => {
    res.sendFile(__dirname + "/public/index.html");
});

// Get all doctors
app.get("/doctors", (req, res) => {
    res.status(200).json(doctors);
});

// Get all appointments
app.get("/appointments", (req, res) => {
    res.status(200).json(appointments);
});

// Book an appointment
app.post("/appointments", (req, res) => {

    const { patientName, phone, doctorId, slot } = req.body || {};

    // Validate required fields
    if (
        typeof patientName !== "string" ||
        !patientName.trim() ||
        typeof phone !== "string" ||
        !phone.trim() ||
        doctorId === undefined ||
        doctorId === null ||
        !slot ||
        typeof slot !== "string" ||
        !slot.trim()
    ) {
        return res.status(400).json({
            message: "All fields are required and must be valid"
        });
    }

    // Validate phone number
    if (!/^\d{10}$/.test(phone)) {
        return res.status(400).json({
            message: "Phone number must contain exactly 10 digits"
        });
    }

    // Find selected doctor
    const doctor = doctors.find(
        (doctor) => doctor.id === Number(doctorId)
    );

    if (!doctor) {
        return res.status(400).json({
            message: "Invalid doctor ID"
        });
    }

    // Check slot availability
    const alreadyBooked = appointments.some(
        (appointment) =>
            appointment.doctorId === doctor.id &&
            appointment.slot === slot.trim()
    );

    if (alreadyBooked) {
        return res.status(409).json({
            message: "This appointment slot is already booked"
        });
    }

    // Create appointment
    const appointment = {
        id: appointments.length + 1,
        patientName: patientName.trim(),
        phone: phone,
        doctorId: doctor.id,
        doctorName: doctor.name,
        slot: slot.trim()
    };

    // Save appointment
    appointments.push(appointment);

    // Send success response
    res.status(201).json({
        message: "Appointment booked successfully",
        appointment: appointment
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
