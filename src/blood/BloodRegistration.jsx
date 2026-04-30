import React, { useState } from "react";
import {
  TextField,
  MenuItem,
  Button,
  Box,
  Typography,
  Card,
  CardContent,
  InputAdornment,
} from "@mui/material";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

import {
  Person,
  Wc,
  Bloodtype,
  Phone,
  CreditCard,
  MonitorWeight,
  Height,
  Cake,
  VolunteerActivism,
} from "@mui/icons-material";

const RED_PRIMARY = "#b71c1c";
const RED_SECONDARY = "#e53935";
const RED_ACCENT = "#c62828";
const RED_BG = "#ffebee";

const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7 } },
};

export default function BloodRegistration() {
  const storedUser = JSON.parse(sessionStorage.getItem("Blood_user"));
  const orgFromSession = storedUser?.name || "";
  const navigate = useNavigate();
  const baseUrl = import.meta.env.VITE_API_URL;

  const [form, setForm] = useState({
    fullName: "",
    addhar: "",
    age: "",
    gender: "",
    bloodType: "",
    phoneno: "",
    org: orgFromSession,
    state: "",
    city: "",
    weight: "",
    height: "",
  });

  const [focusField, setFocusField] = useState("");
  const [eligible, setEligible] = useState(true);

  const bloodGroups = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];
  const genders = ["Male", "Female", "Other"];

  const textFieldStyles = (fieldName) => ({
    mb: 2,
    "& .MuiInputBase-root": {
      height: "3rem",
      fontSize: "1rem",
      backgroundColor: "#fff",
    },
    "& .MuiOutlinedInput-root": {
      borderRadius: "8px",
      "& fieldset": {
        borderColor: "#ef9a9a",
      },
      "&:hover fieldset": {
        borderColor: RED_ACCENT,
      },
      "&.Mui-focused fieldset": {
        borderColor: RED_ACCENT,
      },
    },
    "& .MuiInputLabel-root.Mui-focused": {
      color: RED_ACCENT,
    },
    "& .MuiOutlinedInput-root.Mui-focused": {
      boxShadow: `0 0 14px ${RED_ACCENT}45`,
      borderRadius: "8px",
    },
    boxShadow: focusField === fieldName ? `0 0 10px ${RED_ACCENT}72` : "",
    transition: "box-shadow 0.2s",
  });

  const checkDonor = async (aadhaar) => {
    try {
      const res = await axios.get(`${baseUrl}/bloodbankapi/donor/${aadhaar}`);

      if (res.data) {
        const donor = res.data.donor;
        const days = res.data.daysSinceLastDonation;

        setForm((prev) => ({
          ...prev,
          fullName: donor.fullName,
          gender: donor.gender,
          age: donor.age,
          bloodType: donor.bloodType,
          weight: donor.weight,
          height: donor.height,
          phoneno: donor.phoneno,
          state: donor.state,
          city: donor.city,
        }));

        if (donor.gender === "Female" && days < 120) {
          setEligible(false);
          toast.error(`Time remaining to donate: ${120 - days} days`);
        } else if (days < 90) {
          setEligible(false);
          toast.error(`Time remaining to donate: ${90 - days} days`);
        } else {
          setEligible(true);
          toast.success("Eligible for donation");
        }
      }
    } catch (err) {
      console.log(err);
      setEligible(true);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "addhar") {
      const val = value.replace(/\D/g, "").slice(0, 12);
      setForm((prev) => ({ ...prev, addhar: val }));

      if (val.length === 12) {
        checkDonor(val);
      }
      return;
    }

    if (name === "phoneno") {
      const val = value.replace(/\D/g, "").slice(0, 10);
      setForm((prev) => ({ ...prev, phoneno: val }));
      return;
    }

    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!eligible) {
      toast.error("Donor not eligible yet");
      return;
    }

    try {
      await axios.post(`${baseUrl}/bloodbankapi/registerblooddonor`, form);

      toast.success("Donation recorded successfully");

      setTimeout(() => {
        navigate("/bloodbankdashboard");
      }, 1000);
    } catch (err) {
      toast.error(err?.response?.data || "Error saving donor");
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: `linear-gradient(135deg, ${RED_PRIMARY} 0%, ${RED_BG} 100%)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        py: 7,
        px: 2,
      }}
    >
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        style={{
          width: "100%",
          maxWidth: 620,
        }}
      >
        <Card
          sx={{
            borderRadius: 4,
            boxShadow: "0 14px 32px rgba(120,0,0,0.15)",
            backgroundColor: "rgba(255,255,255,0.98)",
          }}
        >
          <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
            <Typography
              variant="h5"
              align="center"
              fontWeight="bold"
              sx={{
                mb: 4,
                color: RED_ACCENT,
                textShadow: "0px 1px 4px rgba(80,0,0,0.07)",
              }}
            >
              Blood Donation
            </Typography>

            <form onSubmit={handleSubmit}>
              <motion.div whileHover={{ scale: 1.025 }}>
                <TextField
                  label="Aadhaar Number"
                  name="addhar"
                  required
                  fullWidth
                  value={form.addhar}
                  onChange={handleChange}
                  onFocus={() => setFocusField("addhar")}
                  onBlur={() => setFocusField("")}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <CreditCard color="error" />
                      </InputAdornment>
                    ),
                    inputProps: {
                      maxLength: 12,
                      inputMode: "numeric",
                    },
                  }}
                  sx={textFieldStyles("addhar")}
                />
              </motion.div>

              <motion.div whileHover={{ scale: 1.025 }}>
                <TextField
                  label="Full Name"
                  name="fullName"
                  required
                  fullWidth
                  value={form.fullName}
                  onChange={handleChange}
                  onFocus={() => setFocusField("fullName")}
                  onBlur={() => setFocusField("")}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Person color="error" />
                      </InputAdornment>
                    ),
                  }}
                  sx={textFieldStyles("fullName")}
                />
              </motion.div>

              <motion.div whileHover={{ scale: 1.025 }}>
                <TextField
                  label="Age"
                  name="age"
                  type="number"
                  required
                  fullWidth
                  value={form.age}
                  onChange={handleChange}
                  onFocus={() => setFocusField("age")}
                  onBlur={() => setFocusField("")}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Cake color="error" />
                      </InputAdornment>
                    ),
                  }}
                  sx={textFieldStyles("age")}
                />
              </motion.div>

              <motion.div whileHover={{ scale: 1.025 }}>
                <TextField
                  select
                  label="Gender"
                  name="gender"
                  required
                  fullWidth
                  value={form.gender}
                  onChange={handleChange}
                  onFocus={() => setFocusField("gender")}
                  onBlur={() => setFocusField("")}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Wc color="error" />
                      </InputAdornment>
                    ),
                  }}
                  sx={textFieldStyles("gender")}
                >
                  {genders.map((g) => (
                    <MenuItem key={g} value={g}>
                      {g}
                    </MenuItem>
                  ))}
                </TextField>
              </motion.div>

              <motion.div whileHover={{ scale: 1.025 }}>
                <TextField
                  select
                  label="Blood Type"
                  name="bloodType"
                  required
                  fullWidth
                  value={form.bloodType}
                  onChange={handleChange}
                  onFocus={() => setFocusField("bloodType")}
                  onBlur={() => setFocusField("")}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Bloodtype color="error" />
                      </InputAdornment>
                    ),
                  }}
                  sx={textFieldStyles("bloodType")}
                >
                  {bloodGroups.map((b) => (
                    <MenuItem key={b} value={b}>
                      {b}
                    </MenuItem>
                  ))}
                </TextField>
              </motion.div>

              <motion.div whileHover={{ scale: 1.025 }}>
                <TextField
                  label="Weight"
                  name="weight"
                  type="number"
                  required
                  fullWidth
                  value={form.weight}
                  onChange={handleChange}
                  onFocus={() => setFocusField("weight")}
                  onBlur={() => setFocusField("")}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <MonitorWeight color="error" />
                      </InputAdornment>
                    ),
                  }}
                  sx={textFieldStyles("weight")}
                />
              </motion.div>

              <motion.div whileHover={{ scale: 1.025 }}>
                <TextField
                  label="Height"
                  name="height"
                  type="number"
                  required
                  fullWidth
                  value={form.height}
                  onChange={handleChange}
                  onFocus={() => setFocusField("height")}
                  onBlur={() => setFocusField("")}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Height color="error" />
                      </InputAdornment>
                    ),
                  }}
                  sx={textFieldStyles("height")}
                />
              </motion.div>

              <motion.div whileHover={{ scale: 1.025 }}>
                <TextField
                  label="Phone Number"
                  name="phoneno"
                  required
                  fullWidth
                  value={form.phoneno}
                  onChange={handleChange}
                  onFocus={() => setFocusField("phoneno")}
                  onBlur={() => setFocusField("")}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Phone color="error" />
                      </InputAdornment>
                    ),
                    inputProps: {
                      maxLength: 10,
                      inputMode: "numeric",
                    },
                  }}
                  sx={textFieldStyles("phoneno")}
                />
              </motion.div>

              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  disabled={!eligible}
                  startIcon={<VolunteerActivism />}
                  sx={{
                    mt: 2,
                    py: 1.3,
                    fontWeight: "bold",
                    fontSize: "1rem",
                    background: `linear-gradient(90deg, ${RED_ACCENT} 0%, ${RED_SECONDARY} 100%)`,
                    color: "#fff",
                    boxShadow: "0 9px 30px rgba(198,40,40,0.18)",
                    borderRadius: "12px",
                    transition: "all 0.3s ease",
                    "&:hover": {
                      background: `linear-gradient(90deg, ${RED_SECONDARY} 0%, ${RED_ACCENT} 100%)`,
                      boxShadow: "0 14px 40px rgba(198,40,40,0.28)",
                    },
                    "&:disabled": {
                      background: "#ffcdd2",
                      color: "#8a8a8a",
                    },
                  }}
                >
                  Submit Donation
                </Button>
              </motion.div>
            </form>

            <ToastContainer
              position="top-center"
              autoClose={10000}
              toastStyle={{ marginTop: "80px" }}
              style={{ zIndex: 9999 }}
            />
          </CardContent>
        </Card>
      </motion.div>
    </Box>
  );
}