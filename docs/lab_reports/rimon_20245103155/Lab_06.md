# Lab Experiment: 06
**Lab Title:** Black Box Testing (Equivalence Partitioning)  
**Project Title:** HealthConnect AI  
**Department:** CSE  
**Section:** 53  
**Student Name:** Rimon Kumar Das  
**Student ID:** 20245103155  

---

## 1. Objective
* To apply the **Equivalence Partitioning (EP)** technique of Black Box Testing to the **Health Vault Document Upload** module of **HealthConnect AI**.
* To identify valid and invalid equivalence classes for uploaded medical file types and file sizes.
* To design representative test cases and verify actual outputs against expected results.

---

## 2. Theory
* **Black Box Testing:**
  * A software testing method that checks application functionality without looking at its internal code.
  * Focuses strictly on inputs and expected outputs.
* **Equivalence Partitioning (EP):**
  * Splits the input domain into valid and invalid classes (partitions).
  * Assumes every value in the same partition behaves identically.
  * Picks one test value from each class instead of testing every possible input.
* **Why It Is Used:**
  * Covers key valid and invalid scenarios with minimum test cases.
  * Quickly detects file validation and size boundary bugs.
* **Procedure with Example:**
  * Check upload rule: file size must be `<= 10 MB` and type must be `PDF`, `JPG`, or `PNG`.
  * Valid Class: `PDF/JPG/PNG <= 10 MB`.
  * Invalid Classes: unsupported type (e.g., `.exe`) or size `> 10 MB`.
  * Run one test per class and record the output.

---

## 3. Identification of Input Conditions and Equivalence Classes

### 3.1 Selected Module: Health Vault Document Upload (`HealthVaultPage.jsx`)
* **Input Condition:** Uploaded medical document MIME type (`PDF`, `JPEG`, `PNG`) and file size (`MAX_FILE_SIZE_BYTES = 10 MB`).
  * **Valid Equivalence Classes (VEC):**
    * `VEC-1`: Valid `PDF` document with size `<= 10 MB` (e.g., `2.5 MB`).
    * `VEC-2`: Valid image (`JPG` or `PNG`) with size `<= 10 MB` (e.g., `1.2 MB`).
  * **Invalid Equivalence Classes (IEC):**
    * `IEC-1`: Unsupported file type (e.g., `.exe`, `.txt`, `.zip`).
    * `IEC-2`: Valid file type (`PDF`) but file size `> 10 MB` (e.g., `12 MB`).

---

## 4. Applying Equivalence Partitioning (Test Case Design and Execution)

### 4.1 Test Cases for Health Vault Document Upload Module

| Test ID | Input Condition | Valid / Invalid Class | Test Input | Expected Output | Actual Output | Result |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Valid PDF under 10MB | `VEC-1` (Valid) | `lab_report.pdf` (`2.5 MB`) | File accepted and added to Health Vault list. | File uploaded and shown in Vault timeline. | **Pass** |
| **TC-02** | Valid PNG image under 10MB | `VEC-2` (Valid) | `xray_scan.png` (`1.2 MB`) | Image accepted and stored in Health Vault. | Image uploaded and displayed properly. | **Pass** |
| **TC-03** | Unsupported file extension | `IEC-1` (Invalid) | `script.exe` (`500 KB`) | Error: `"Invalid file type. Only PDF, JPEG, and PNG files are accepted."` | Upload rejected with exact error message. | **Pass** |
| **TC-04** | Oversized file (`> 10 MB`) | `IEC-2` (Invalid) | `scan_highres.pdf` (`12 MB`) | Error: `"File size exceeds the 10MB maximum limit."` | Upload rejected with 10MB limit error. | **Pass** |

---

## 5. Conclusion
* Equivalence Partitioning effectively verified file format and size boundary rules in the Health Vault Upload module.
* Both valid files (`PDF`, `PNG`) and invalid uploads (`.exe`, `> 10 MB`) were handled accurately.
* All 4 test cases passed, confirming the Health Vault upload validation is secure and reliable.
