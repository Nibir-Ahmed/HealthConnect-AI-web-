# Lab Experiment: 06
**Lab Title:** Black Box Testing (Equivalence Partitioning)  
**Project Title:** HealthConnect AI  
**Department:** CSE  
**Section:** 53  
**Student Name:** Nahid Hassan Nibir  
**Student ID:** 20245103145  

---

## 1. Objective
* To apply the **Equivalence Partitioning (EP)** technique of Black Box Testing to the **Appointment Slot Reservation** module of **HealthConnect AI**.
* To identify valid and invalid equivalence classes for booking date, time slot, and duplicate checks.
* To design representative test cases and verify actual outputs against expected results.

---

## 2. Theory
* **Black Box Testing:**
  * A software testing approach that evaluates features from the user's side without reading internal code.
  * Focuses purely on input conditions and expected outputs.
* **Equivalence Partitioning (EP):**
  * Divides the input domain into valid and invalid classes (partitions).
  * Assumes any input in the same class produces the same behavior.
  * Picks one representative value from each class for testing.
* **Why It Is Used:**
  * Avoids duplicate test cases and saves testing time.
  * Ensures both valid flows and error cases are covered systematically.
* **Procedure with Example:**
  * Identify input rules (e.g., visit notes allow `0 to 500` characters).
  * Split into Valid Class (`0–500` chars) and Invalid Class (`> 500` chars).
  * Test one value from each class and record the result.

---

## 3. Identification of Input Conditions and Equivalence Classes

### 3.1 Selected Module: Appointment Slot Reservation (`DoctorProfilePage.jsx`)
* **Input Condition:** Appointment date (`>= today`), consultation time slot, and duplicate slot validation.
  * **Valid Equivalence Class (VEC):**
    * `VEC-1`: Valid future date (`>= today`) + selected available time slot + no existing booking conflict.
  * **Invalid Equivalence Classes (IEC):**
    * `IEC-1`: Missing/empty appointment date.
    * `IEC-2`: Missing/unselected consultation time slot.
    * `IEC-3`: Duplicate booking (same doctor, same date, same time slot).
    * `IEC-4`: Past date (`< today`).

---

## 4. Applying Equivalence Partitioning (Test Case Design and Execution)

### 4.1 Test Cases for Appointment Slot Reservation Module

| Test ID | Input Condition | Valid / Invalid Class | Test Input | Expected Output | Actual Output | Result |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Valid date & slot | `VEC-1` (Valid) | Date: `2026-11-25`, Slot: `"11:00 AM"` | Appointment saved with status `"upcoming"`. | Appointment booked and listed in My Appointments. | **Pass** |
| **TC-02** | Missing date | `IEC-1` (Invalid) | Date: `""`, Slot: `"11:00 AM"` | Error shown: `"Please select an appointment date."` | Error alert displayed; booking blocked. | **Pass** |
| **TC-03** | Missing time slot | `IEC-2` (Invalid) | Date: `2026-11-25`, Slot: `""` | Error shown: `"Please choose an available consultation time slot."` | Error alert displayed; booking blocked. | **Pass** |
| **TC-04** | Duplicate date & slot | `IEC-3` (Invalid) | Same doctor, `2026-11-25`, `"11:00 AM"` again | Error: `"You already have a reserved appointment with this doctor..."` | Duplicate booking blocked with warning message. | **Pass** |
| **TC-05** | Past date selection | `IEC-4` (Invalid) | Date: `2026-11-01` | Date picker blocks past dates (`min={todayStr}`). | Past date disabled/blocked by date input. | **Pass** |

---

## 5. Conclusion
* Equivalence Partitioning made it easy to test the Appointment Slot Reservation module with 5 targeted test cases.
* Missing dates, unselected slots, past dates, and duplicate slot collisions were all handled properly.
* All 5 test cases passed, confirming the appointment booking module works reliably.
