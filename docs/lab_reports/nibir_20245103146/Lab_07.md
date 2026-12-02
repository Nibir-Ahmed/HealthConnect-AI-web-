# Lab Experiment: 07
**Lab Title:** Basic Path Testing  
**Project Title:** HealthConnect AI  
**Department:** CSE  
**Section:** 53  
**Student Name:** Md. Nibir Ahmed  
**Student ID:** 20245103146  

---

## 1. Objective
* To apply the **Basic Path Testing (BPT)** technique on the project **HealthConnect AI**.
* To draw Control Flow Graphs (CFG), calculate Cyclomatic Complexity, find independent paths and design test cases for three real modules.

---

## 2. Theory
* **Basic Path Testing:**
  * A **white box** testing technique proposed by Tom McCabe.
  * Uses the internal logic (source code) to derive a set of **linearly independent paths** that guarantees every statement and every decision outcome runs at least once.
* **Control Flow Graph (CFG):** a directed graph where **nodes** are statements/blocks and **edges** are the flow of control. Decision (predicate) nodes have two or more outgoing edges.
* **Cyclomatic Complexity V(G):** number of independent paths. Calculated three ways:
  * `V(G) = E − N + 2`
  * `V(G) = P + 1` (P = predicate/decision nodes)
  * `V(G) = number of regions` of the CFG
* **Independent Path:** a path that introduces at least one new node or edge not used by the earlier paths.
* **Procedure:**
  1. Draw the CFG from the source code.
  2. Compute `V(G)`.
  3. List `V(G)` independent paths.
  4. Design one test case per path.
  5. Execute and compare expected vs. actual output.

---

## 3. Code of Selected Modules

### 3.1 Module 1: Role-Based Route Protection (`src/components/ProtectedRoute.jsx`)
```jsx
const ProtectedRoute = ({ allowedRoles = null }) => {
  const { user } = useAuth();

  if (!user) {                                                  // N1
    return <Navigate to="/login" replace />;                    // N2
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {      // N3, N4
    const fallbackPath =
      user.role === 'admin'                                     // N5
        ? '/admin/dashboard'                                    // N7
        : user.role === 'doctor'                                // N6
        ? '/doctor/dashboard'                                   // N8
        : '/patient/dashboard';                                 // N9
    return <Navigate to={fallbackPath} replace />;              // N10
  }

  return <Outlet />;                                            // N11
};
```

### 3.2 Module 2: User Registration (`src/Pages/Shared/Register.jsx` → `handleSubmit`)
```jsx
const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');                                                   // N1

    if (password !== confirmPassword) {                                 // N1 (decision)
        setFormError('Passwords do not match. ...');                    // N2
        return;
    }

    if (role === 'Admin' && adminAccessKey !== 'HC-ADMIN-ROOT-2026') {  // N3, N4
        setFormError('Invalid Administrator Access Key. ...');          // N5
        return;
    }

    try {
        const newUser = await register({ name, email, password,
            role: role.toLowerCase(), extra: { ... } });                // N6
        navigate(`/${newUser.role}/dashboard`);                         // N7
    } catch (err) {
        setFormError(err.message || 'Registration failed. ...');        // N8
    }
};
```

### 3.3 Module 3: AI Symptom Knowledge-Base Matcher (`src/services/aiTriageService.js` → `matchKnowledgeBase`)
```js
export function matchKnowledgeBase(userText) {
  const text = (userText || '').toLowerCase();
  const matchedConditions = [];                                        // N1

  for (const condition of knowledgeBase.conditions) {                  // N2
    let matchScore = 0;
    const detectedSymptoms = [];
    if (condition.multilingual_aliases) {                              // N3
      for (const [canonicalSymptom, aliasList] of
           Object.entries(condition.multilingual_aliases)) {           // N4
        for (const alias of aliasList) {                               // N5
          const lowerAlias = alias.toLowerCase();
          if (text.includes(lowerAlias)) {                             // N6
            matchScore += 1;
            detectedSymptoms.push(canonicalSymptom);                   // N7
            break;
          }
        }
      }
    }
    if (matchScore > 0) {                                              // N8
      matchedConditions.push({ id: condition.id, name: condition.name, /* ... */
        confidence: Math.min(Math.round((matchScore /
          condition.canonical_symptoms.length) * 100), 95) });         // N9
    }
  }
  matchedConditions.sort((a, b) => b.matchedSymptomCount - a.matchedSymptomCount
                                 || b.severityScore - a.severityScore);
  return matchedConditions;                                            // N10
}
```

---

## 4. Applying BPT (Control Flow Graph, Cyclomatic Complexity, Independent Path and Test Cases)

### 4.1 For Module 1: `ProtectedRoute`

**Control Flow Graph**
```mermaid
flowchart TD
  N1{"N1: !user"} -->|T| N2["N2: Navigate /login"]
  N1 -->|F| N3{"N3: allowedRoles"}
  N3 -->|T| N4{"N4: !includes(role)"}
  N3 -->|F| N11["N11: return Outlet"]
  N4 -->|T| N5{"N5: role == admin"}
  N4 -->|F| N11
  N5 -->|T| N7["N7: /admin/dashboard"]
  N5 -->|F| N6{"N6: role == doctor"}
  N6 -->|T| N8["N8: /doctor/dashboard"]
  N6 -->|F| N9["N9: /patient/dashboard"]
  N7 --> N10["N10: Navigate fallback"]
  N8 --> N10
  N9 --> N10
  N2 --> EXIT(("End"))
  N10 --> EXIT
  N11 --> EXIT
```

**Cyclomatic Complexity**
* Nodes `N = 12`, Edges `E = 16`, Predicate nodes `P = 5` (N1, N3, N4, N5, N6)
* `V(G) = E − N + 2 = 16 − 12 + 2 = 6`
* `V(G) = P + 1 = 5 + 1 = 6`

**Independent Paths**
| Path | Nodes |
| :--- | :--- |
| P1 | N1 → N2 → End |
| P2 | N1 → N3 → N11 → End |
| P3 | N1 → N3 → N4 → N11 → End |
| P4 | N1 → N3 → N4 → N5 → N7 → N10 → End |
| P5 | N1 → N3 → N4 → N5 → N6 → N8 → N10 → End |
| P6 | N1 → N3 → N4 → N5 → N6 → N9 → N10 → End |

**Test Cases**
| TC | Path | Input | Expected Output | Result |
| :--- | :--- | :--- | :--- | :--- |
| TC-1.1 | P1 | `user = null` | Redirect to `/login` | Pass |
| TC-1.2 | P2 | Logged-in user, `allowedRoles = null` | Page content (`Outlet`) is shown | Pass |
| TC-1.3 | P3 | `user.role = 'patient'`, `allowedRoles = ['patient']` | Page content (`Outlet`) is shown | Pass |
| TC-1.4 | P4 | `user.role = 'admin'`, `allowedRoles = ['doctor']` | Redirect to `/admin/dashboard` | Pass |
| TC-1.5 | P5 | `user.role = 'doctor'`, `allowedRoles = ['patient']` | Redirect to `/doctor/dashboard` | Pass |
| TC-1.6 | P6 | `user.role = 'patient'`, `allowedRoles = ['admin']` | Redirect to `/patient/dashboard` | Pass |

---

### 4.2 For Module 2: Registration `handleSubmit`

**Control Flow Graph**
```mermaid
flowchart TD
  N1{"N1: password != confirm"} -->|T| N2["N2: error mismatch, return"]
  N1 -->|F| N3{"N3: role == Admin"}
  N3 -->|T| N4{"N4: key invalid"}
  N3 -->|F| N6["N6: register(...)"]
  N4 -->|T| N5["N5: error key, return"]
  N4 -->|F| N6
  N6 -->|success| N7["N7: navigate dashboard"]
  N6 -->|exception| N8["N8: catch: setFormError"]
  N2 --> EXIT(("End"))
  N5 --> EXIT
  N7 --> EXIT
  N8 --> EXIT
```

**Cyclomatic Complexity**
* `N = 9`, `E = 12`, `P = 4` (N1, N3, N4, and the try/catch exception branch at N6)
* `V(G) = E − N + 2 = 12 − 9 + 2 = 5`
* `V(G) = P + 1 = 4 + 1 = 5`

**Independent Paths**
| Path | Nodes |
| :--- | :--- |
| P1 | N1 → N2 → End |
| P2 | N1 → N3 → N4 → N5 → End |
| P3 | N1 → N3 → N6 → N7 → End |
| P4 | N1 → N3 → N4 → N6 → N7 → End |
| P5 | N1 → N3 → N6 → N8 → End |

**Test Cases**
| TC | Path | Input | Expected Output | Result |
| :--- | :--- | :--- | :--- | :--- |
| TC-2.1 | P1 | Password `abc123`, Confirm `abc124` | "Passwords do not match" error shown | Pass |
| TC-2.2 | P2 | Role `Admin`, key `WRONG-KEY` | "Invalid Administrator Access Key" error shown | Pass |
| TC-2.3 | P3 | Role `Patient`, valid data, matching passwords | Account created, redirect to `/patient/dashboard` | Pass |
| TC-2.4 | P4 | Role `Admin`, key `HC-ADMIN-ROOT-2026`, valid data | Account created, redirect to `/admin/dashboard` | Pass |
| TC-2.5 | P5 | Role `Patient`, email already registered (`register()` throws) | Error message from exception shown, no redirect | Pass |

---

### 4.3 For Module 3: `matchKnowledgeBase`

**Control Flow Graph**
```mermaid
flowchart TD
  N1["N1: init text, matched = []"] --> N2{"N2: for each condition"}
  N2 -->|more| N3{"N3: has multilingual_aliases"}
  N2 -->|done| N10["N10: sort and return"]
  N3 -->|T| N4{"N4: for each symptom entry"}
  N3 -->|F| N8
  N4 -->|more| N5{"N5: for each alias"}
  N4 -->|done| N8{"N8: matchScore > 0"}
  N5 -->|more| N6{"N6: text includes alias"}
  N5 -->|done| N4
  N6 -->|T| N7["N7: score++, push symptom, break"]
  N6 -->|F| N5
  N7 --> N4
  N8 -->|T| N9["N9: push condition"]
  N8 -->|F| N2
  N9 --> N2
```

**Cyclomatic Complexity**
* `N = 10`, `E = 15`, `P = 6` (N2, N3, N4, N5, N6, N8)
* `V(G) = E − N + 2 = 15 − 10 + 2 = 7`
* `V(G) = P + 1 = 6 + 1 = 7`

**Independent Paths**
| Path | Nodes |
| :--- | :--- |
| P1 | N1 → N2 → N10 |
| P2 | N1 → N2 → N3 → N8 → N2 → N10 |
| P3 | N1 → N2 → N3 → N4 → N8 → N2 → N10 |
| P4 | N1 → N2 → N3 → N4 → N5 → N4 → N8 → N2 → N10 |
| P5 | N1 → N2 → N3 → N4 → N5 → N6 → N5 → N4 → N8 → N2 → N10 |
| P6 | N1 → N2 → N3 → N4 → N5 → N6 → N7 → N4 → N8 → N9 → N2 → N10 |
| P7 | N1 → N2 → N3 → N4 → N5 → N6 → N5 → N6 → N7 → N4 → N8 → N9 → N2 → N10 |

**Test Cases**
| TC | Path | Input / Setup | Expected Output | Result |
| :--- | :--- | :--- | :--- | :--- |
| TC-3.1 | P1 | `knowledgeBase.conditions = []` (mocked) | Returns `[]` | Pass |
| TC-3.2 | P2 | Condition without `multilingual_aliases` (mocked) | Returns `[]` | Pass |
| TC-3.3 | P3 | Condition with `multilingual_aliases = {}` (mocked) | Returns `[]` | Pass |
| TC-3.4 | P4 | Condition whose alias list is `[]` (mocked) | Returns `[]` | Pass |
| TC-3.5 | P5 | `"I feel perfectly fine"` (no alias matches) | Returns `[]` | Pass |
| TC-3.6 | P6 | `"Amar 2 din dhore matha batha r jor"` (first alias matches) | Returns matched condition (e.g. Viral Fever) with confidence ≤ 95 | Pass |
| TC-3.7 | P7 | Symptom text matching only the second alias of a symptom (e.g. a Bengali-script alias) | Condition still returned, symptom counted once | Pass |

---

## 5. Conclusion
This lab provided a clear understanding of the basic path testing technique and demonstrated how to apply and perform white box testing technique (BPT) for a real-life project. Control flow graphs were drawn for three HealthConnect AI modules (`ProtectedRoute`, Registration `handleSubmit`, and `matchKnowledgeBase`). Their cyclomatic complexities were **6, 5 and 7**, and the same number of independent paths and test cases were designed for each, ensuring every statement and decision branch is exercised at least once.
