# Lab Experiment: 06
**Lab Title:** Black Box Testing (Equivalence Partitioning)  
**Project Title:** HealthConnect AI  
**Department:** CSE  
**Section:** 53  
**Student Name:** Md. Tanvir Hossain Rumon  
**Student ID:** 20245103137  

---

## 1. Objective
* To apply the **Equivalence Partitioning (EP)** technique of Black Box Testing to the **Doctor Verification & Credentials** module of **HealthConnect AI**.
* To identify valid and invalid equivalence classes for BMDC license number, consultation fee, and approval actions.
* To design representative test cases and verify actual outputs against expected results.

---

## 2. Theory
* **Black Box Testing:**
  * A testing method where the tester checks application behavior without inspecting internal code.
  * Focuses only on input conditions and expected outputs.
* **Equivalence Partitioning (EP):**
  * Divides the input domain into valid and invalid groups (classes).
  * Assumes every value in the same group triggers the same system behavior.
  * Selects one sample value per class to keep testing fast and structured.
* **Why It Is Used:**
  * Prevents repetitive testing while covering both valid and invalid inputs.
  * Helps catch form validation and business logic bugs early.
* **Procedure with Example:**
  * Check Doctor Consultation Fee rule: fee must be `>= 0`.
  * Valid Class: Any non-negative number (e.g., `800`).
  * Invalid Class: Negative number (e.g., `-200`).
  * Test one value from each class and record the result.

---

## 3. Identification of Input Conditions and Equivalence Classes

### 3.1 Selected Module: Doctor Verification & Credentials (`DoctorVerificationPage.jsx`)
* **Input Condition:** BMDC registration number, consultation fee (`min="0"`), and license approval/rejection actions.
  * **Valid Equivalence Classes (VEC):**
    * `VEC-1`: Non-empty BMDC license string (e.g., `"A-54321"`) and non-negative fee (`>= 0`).
    * `VEC-2`: Clicking `"Approve license"` on a pending doctor profile.
  * **Invalid Equivalence Classes (IEC):**
    * `IEC-1`: Empty BMDC registration number (`""`).
    * `IEC-2`: Negative consultation fee (`< 0`, e.g., `-200`).

---

## 4. Applying Equivalence Partitioning (Test Case Design and Execution)

### 4.1 Test Cases for Doctor Verification & Credentials Module

| Test ID | Input Condition | Valid / Invalid Class | Test Input | Expected Output | Actual Output | Result |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Valid BMDC & Fee (`>= 0`) | `VEC-1` (Valid) | BMDC: `"A-54321"`, Fee: `800` | Doctor credentials updated in Firestore and directory. | Credentials saved and updated immediately. | **Pass** |
| **TC-02** | Approve pending doctor | `VEC-2` (Valid) | Click `"Approve license"` button | Doctor status becomes verified and visible publicly. | Doctor marked verified and listed in public directory. | **Pass** |
| **TC-03** | Empty BMDC number | `IEC-1` (Invalid) | BMDC: `""`, Fee: `800` | Form validation blocks submission (`required`). | Browser blocked saving empty BMDC number. | **Pass** |
| **TC-04** | Negative consultation fee | `IEC-2` (Invalid) | BMDC: `"A-54321"`, Fee: `-200` | Form validation blocks submission (`min="0"`). | Browser blocked negative fee input. | **Pass** |

---

## 5. Conclusion
* Equivalence Partitioning helped test the Doctor Verification & Credentials module clearly with 4 focused test cases.
* Empty license numbers and negative consultation fees were properly rejected, while valid approvals updated immediately.
* All 4 test cases passed, confirming the verification module works reliably.
