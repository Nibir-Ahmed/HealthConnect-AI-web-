# Lab Experiment: 06
**Lab Title:** Black Box Testing (Equivalence Partitioning)  
**Project Title:** HealthConnect AI  
**Department:** CSE  
**Section:** 53  
**Student Name:** Md. Nibir Ahmed  
**Student ID:** 20245103146  

---

## 1. Objective
* To apply the **Equivalence Partitioning (EP)** technique of Black Box Testing to the **AI Symptom Checker & Triage** module of **HealthConnect AI**.
* To identify valid and invalid equivalence classes for patient symptom inputs.
* To design representative test cases and verify actual outputs against expected results.

---

## 2. Theory
* **Black Box Testing:**
  * A software testing method that checks how a system behaves without looking at its internal code.
  * Focuses only on inputs and expected outputs based on user requirements.
* **Equivalence Partitioning (EP):**
  * Divides all possible input values into valid and invalid groups (classes).
  * Assumes every value inside one group behaves the same way.
  * Picks one sample value from each group to test instead of testing every possible input.
* **Why It Is Used:**
  * Reduces the number of test cases while keeping strong test coverage.
  * Saves time and catches input validation bugs early.
* **Procedure with Example:**
  * Identify input rules (e.g., symptom text accepts `1 to 1000` characters).
  * Split into Valid Class (`1–1000` chars) and Invalid Classes (`0` chars, `> 1000` chars).
  * Test one value from each class and check the output.

---

## 3. Identification of Input Conditions and Equivalence Classes

### 3.1 Selected Module: AI Symptom Checker & Triage (`DiagnosisPage.jsx`)
* **Input Condition:** Symptom text submitted by the patient (supports English, Banglish, Bengali, max `1000` characters, plus emergency red-flag detection).
  * **Valid Equivalence Classes (VEC):**
    * `VEC-1`: Non-empty standard symptom text (`1–1000` chars) in English, Banglish, or Bengali (e.g., `"Amar 2 din dhore matha batha r jor"`).
    * `VEC-2`: Non-empty text containing critical emergency keywords (e.g., `"Chest pain & shortness of breath"`).
  * **Invalid Equivalence Classes (IEC):**
    * `IEC-1`: Empty string or spaces only (`0` characters).
    * `IEC-2`: Text longer than `1000` characters (`> 1000`).
    * `IEC-3`: Random symbols or gibberish text (e.g., `"$$$%%%^^^"`).

---

## 4. Applying Equivalence Partitioning (Test Case Design and Execution)

### 4.1 Test Cases for AI Symptom Checker & Triage Module

| Test ID | Input Condition | Valid / Invalid Class | Test Input | Expected Output | Actual Output | Result |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Standard symptom text (`1–1000` chars) | `VEC-1` (Valid) | `"Amar 2 din dhore matha batha r jor"` | AI processes Banglish text and shows Viral Fever triage card. | Viral Fever triage card and precautions displayed. | **Pass** |
| **TC-02** | Emergency keyword input | `VEC-2` (Valid) | `"Chest pain & shortness of breath"` | Instant `Critical` alert with red `DIAL 999` banner. | `Critical` badge and `DIAL 999` banner appeared immediately. | **Pass** |
| **TC-03** | Empty / whitespace input | `IEC-1` (Invalid) | `"   "` | Input ignored; no request sent. | Send button ignored empty input. | **Pass** |
| **TC-04** | Text exceeding `1000` chars | `IEC-2` (Invalid) | String of `1050` characters | Alert shown: `"Message exceeds 1000 characters limit."` | Alert displayed with exact limit message. | **Pass** |
| **TC-05** | Non-clinical gibberish | `IEC-3` (Invalid) | `"$$$%%%^^^"` | Fallback asks user to describe symptoms clearly. | Polite fallback prompt shown requesting clear symptoms. | **Pass** |

---

## 5. Conclusion
* Equivalence Partitioning helped test the AI Symptom Checker & Triage module cleanly with 5 focused test cases.
* All valid inputs (Banglish symptoms, emergency triggers) and invalid inputs (empty, >1000 chars, gibberish) behaved as expected.
* All 5 test cases passed, confirming reliable input validation and emergency handling.
