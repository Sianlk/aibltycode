# Optional catalog practice coverage

## Status

18 registered courses; 1,234 lesson entries. 1,045 lessons have eligible source quizzes; 189 are excluded. 5,093 eligible quiz questions are available. The shared component shows at most two already-taught questions per practice round. These are structural eligibility counts, not a claim that every lesson has been manually or browser-audited.

## Inventory and integration

- Course registry: `moduleData.ts` and `moduleDataExtra.ts` (18 courses).
- Lesson resolution: `lessons.ts` static collections plus `lessonsExpanded.ts`, `lessonGenerator.ts` and `expandedMasteryGenerator.ts`.
- Existing route playback: `LessonPage` → `InteractiveLesson` → `RetentionGate`.
- Existing mastery reviews: `retentionEngine`, `useSkillMastery`, `ReviewDueBanner` and the spaced-repetition game. All unchanged.
- New optional practice appears beneath an answered eligible lesson step, without intercepting Continue, completion, scoring or navigation.
- Reviews use a separate local queue, explicit scheduling and 1/3/7-day choices. No notification, reward, forced streak or automatic enrolment.

## Preview and switch

Draft preview base: https://id-preview-1--b0eb3ecf-036d-4ec9-a3b5-c5b82e54db6a.lovable.app

- `/practice-preview?practice=1`: coverage catalog and “Enable lesson practice in this draft tab” switch.
- `/practice-preview/reviews?practice=1`: queue.
- `/practice-preview/module/python-programming/lesson/py-what-is-python?practice=1`
- `/practice-preview/module/cybersecurity/lesson/cyber-intro?practice=1`
- `/practice-preview/module/web-technologies/lesson/web-intro?practice=1`
- Original protected routes: `/lesson/python-programming/py-what-is-python?practice=1`, `/lesson/cybersecurity/cyber-intro?practice=1`, `/lesson/web-technologies/web-intro?practice=1`.

The switch is session-scoped to the current draft tab. Uncheck it to return to unchanged lessons. Preview queries and stored draft switches cannot enable practice on public or main-preview hosts. `VITE_LESSON_PRACTICE_ENABLED` is default off and was not set. `/reviews` remains protected.

## Per-course eligibility

| Course | Eligible / registered | Eligible questions | Gaps |
|---|---:|---:|---:|
| Java Programming | 111 / 114 | 490 | 3 |
| Systems Analysis & Design | 78 / 79 | 384 | 1 |
| Mathematics for Computing | 89 / 89 | 440 | 0 |
| Cybersecurity | 64 / 64 | 307 | 0 |
| AI & Data Science | 107 / 107 | 507 | 0 |
| Business Information Systems | 75 / 75 | 363 | 0 |
| Game Development | 68 / 68 | 326 | 0 |
| Computer Systems & Networking | 78 / 79 | 391 | 1 |
| Web Technologies | 115 / 115 | 580 | 0 |
| Python Programming | 50 / 50 | 250 | 0 |
| JavaScript & Modern Web | 40 / 46 | 201 | 6 |
| AI Builder: GPTs, Bots & Agents | 40 / 40 | 201 | 0 |
| Digital Marketing & SEO | 33 / 33 | 166 | 0 |
| Animation & Motion Design | 29 / 29 | 145 | 0 |
| Professional Software & IT Tools | 39 / 39 | 197 | 0 |
| Project Delivery: Agile, Scrum & Waterfall | 29 / 29 | 145 | 0 |
| Level 5 Computing Degree Core (2026/27) | 0 / 122 | 0 | 122 |
| CAD & BIM: Digital Design & Construction | 0 / 56 | 0 | 56 |

## Verified checks

- 22 unit tests pass (8 catalog/review, 8 Tech Sprint, 6 existing retention).
- Full test command passes: 177 curriculum checks and 52 SEO checks.
- Production build and generated PWA worker pass.
- Latest platform TypeScript check: build OK.
- Targeted lint on new and integration code: no errors.
- Browser: three real subjects, wrong-answer retry, instant source explanations, recap, selected 1/3/7-day scheduling, reload persistence, early review, due queue, postpone/remove/clear, nested invalid lookup, protected lesson routes and preserved original Continue.
- 360px layout and reduced-motion mode checked. Keyboard selection, feedback focus and live-status semantics checked.

## Remaining gaps and boundaries

- 122 Degree Computing Core and 56 CAD/BIM lessons currently rely on a common domain-wide scaffold, not enough topic-specific quiz content. Excluded; not completed by this iteration.
- Java: `file-io`, `generics`, `lambda-expressions` have no eligible quiz.
- Systems Analysis: `design-patterns-intro` resolves to Java. Computer Systems: `cloud-computing` resolves to Business Systems. Excluded without changing existing course resolution.
- JavaScript/Web: `jsweb-variables`, `jsweb-operators`, `jsweb-functions`, `jsweb-arrays`, `jsweb-objects`, `jsweb-events` have no eligible non-generic quiz.
- Generic, invalid-label and answer-revealing questions are excluded from practice. Existing quizzes remain untouched.
- No assertion of full professional mastery or manual review of all 1,234 lessons. Only the three named subject routes were exercised end-to-end through the optional practice layer.
- Actual screen-reader software, native Android/iOS and offline production-worker behaviour were not exercised in this iteration. No publishing or external-service changes occurred.
- Review state is device-local and not synced across accounts/devices. Browser storage clearing removes it.

## Concrete next coverage work

1. Resolve the two course-ID collisions in a separately approved curriculum change.
2. Author substantive quiz content for the 9 Java/JavaScript gaps, drawn from each lesson’s actual teaching.
3. Replace the generic Degree Computing/CAD-BIM profiles with subject-specific teaching and retrieval, in course batches.
4. Re-run this inventory and verify representative labs per batch before raising coverage claims.

## Every registered lesson

Eligible question count is from the exact resolved lesson. A zero means no practice is injected.

### Java Programming (`java-foundations`)

| Lesson ID | Title | Eligible questions | Status |
|---|---|---:|---|
| `hello-world` | Hello World! | 3 | Eligible source; not individually browser-verified |
| `jdk-setup` | JDK & IDE Setup | 5 | Eligible source; not individually browser-verified |
| `java-basics` | Java Program Structure | 5 | Eligible source; not individually browser-verified |
| `comments` | Comments & Documentation | 5 | Eligible source; not individually browser-verified |
| `variables` | Variables & Types | 2 | Eligible source; not individually browser-verified |
| `data-types` | Primitive Types | 2 | Eligible source; not individually browser-verified |
| `type-casting` | Type Casting | 5 | Eligible source; not individually browser-verified |
| `constants` | Constants & final | 5 | Eligible source; not individually browser-verified |
| `variable-scope` | Variable Scope | 5 | Eligible source; not individually browser-verified |
| `operators` | Arithmetic Operators | 3 | Eligible source; not individually browser-verified |
| `comparison-ops` | Comparison Operators | 5 | Eligible source; not individually browser-verified |
| `logical-ops` | Logical Operators | 6 | Eligible source; not individually browser-verified |
| `assignment-ops` | Assignment Operators | 5 | Eligible source; not individually browser-verified |
| `bitwise-ops` | Bitwise Operators | 5 | Eligible source; not individually browser-verified |
| `ternary-op` | Ternary Operator | 5 | Eligible source; not individually browser-verified |
| `strings` | String Basics | 2 | Eligible source; not individually browser-verified |
| `string-methods` | String Methods | 5 | Eligible source; not individually browser-verified |
| `string-comparison` | String Comparison | 5 | Eligible source; not individually browser-verified |
| `string-builder` | StringBuilder | 5 | Eligible source; not individually browser-verified |
| `string-formatting` | String Formatting | 5 | Eligible source; not individually browser-verified |
| `if-statements` | If Statements | 2 | Eligible source; not individually browser-verified |
| `else-elseif` | Else & Else If | 2 | Eligible source; not individually browser-verified |
| `nested-if` | Nested If Statements | 5 | Eligible source; not individually browser-verified |
| `switch-statements` | Switch Statements | 2 | Eligible source; not individually browser-verified |
| `switch-expressions` | Switch Expressions | 5 | Eligible source; not individually browser-verified |
| `for-loops` | For Loops | 2 | Eligible source; not individually browser-verified |
| `while-loops` | While Loops | 2 | Eligible source; not individually browser-verified |
| `do-while` | Do-While Loops | 5 | Eligible source; not individually browser-verified |
| `enhanced-for` | Enhanced For Loop | 5 | Eligible source; not individually browser-verified |
| `break-continue` | Break & Continue | 5 | Eligible source; not individually browser-verified |
| `nested-loops` | Nested Loops | 5 | Eligible source; not individually browser-verified |
| `methods` | Method Basics | 2 | Eligible source; not individually browser-verified |
| `parameters-return` | Parameters & Return | 5 | Eligible source; not individually browser-verified |
| `method-overloading` | Method Overloading | 2 | Eligible source; not individually browser-verified |
| `recursion` | Recursion | 5 | Eligible source; not individually browser-verified |
| `varargs` | Variable Arguments | 5 | Eligible source; not individually browser-verified |
| `arrays` | Array Basics | 2 | Eligible source; not individually browser-verified |
| `array-operations` | Array Operations | 5 | Eligible source; not individually browser-verified |
| `multidim-arrays` | 2D Arrays | 5 | Eligible source; not individually browser-verified |
| `array-algorithms` | Array Algorithms | 5 | Eligible source; not individually browser-verified |
| `arrays-class` | Arrays Utility Class | 5 | Eligible source; not individually browser-verified |
| `arraylist` | ArrayList Basics | 5 | Eligible source; not individually browser-verified |
| `arraylist-methods` | ArrayList Methods | 5 | Eligible source; not individually browser-verified |
| `wrapper-classes` | Wrapper Classes | 5 | Eligible source; not individually browser-verified |
| `autoboxing` | Autoboxing | 5 | Eligible source; not individually browser-verified |
| `classes` | Classes & Objects | 1 | Eligible source; not individually browser-verified |
| `instance-vars` | Instance Variables | 5 | Eligible source; not individually browser-verified |
| `constructors` | Constructors | 1 | Eligible source; not individually browser-verified |
| `constructor-overload` | Constructor Overloading | 5 | Eligible source; not individually browser-verified |
| `this-keyword` | this Keyword | 5 | Eligible source; not individually browser-verified |
| `encapsulation` | Encapsulation | 1 | Eligible source; not individually browser-verified |
| `access-modifiers` | Access Modifiers | 5 | Eligible source; not individually browser-verified |
| `getters-setters` | Getters & Setters | 5 | Eligible source; not individually browser-verified |
| `static-members` | Static Members | 5 | Eligible source; not individually browser-verified |
| `inheritance` | Inheritance Basics | 2 | Eligible source; not individually browser-verified |
| `super-keyword` | super Keyword | 5 | Eligible source; not individually browser-verified |
| `method-overriding` | Method Overriding | 5 | Eligible source; not individually browser-verified |
| `object-class` | Object Class | 5 | Eligible source; not individually browser-verified |
| `polymorphism` | Polymorphism | 1 | Eligible source; not individually browser-verified |
| `dynamic-binding` | Dynamic Binding | 5 | Eligible source; not individually browser-verified |
| `instanceof-op` | instanceof Operator | 5 | Eligible source; not individually browser-verified |
| `upcasting-downcasting` | Casting Objects | 5 | Eligible source; not individually browser-verified |
| `abstract-classes` | Abstract Classes | 5 | Eligible source; not individually browser-verified |
| `abstract-methods` | Abstract Methods | 5 | Eligible source; not individually browser-verified |
| `interfaces` | Interfaces | 2 | Eligible source; not individually browser-verified |
| `interface-default` | Default Methods | 5 | Eligible source; not individually browser-verified |
| `multiple-interfaces` | Multiple Interfaces | 5 | Eligible source; not individually browser-verified |
| `exceptions` | Exception Basics | 1 | Eligible source; not individually browser-verified |
| `try-catch` | Try-Catch Blocks | 5 | Eligible source; not individually browser-verified |
| `multiple-catch` | Multiple Catch Blocks | 5 | Eligible source; not individually browser-verified |
| `finally-block` | Finally Block | 5 | Eligible source; not individually browser-verified |
| `throw-throws` | Throw & Throws | 5 | Eligible source; not individually browser-verified |
| `custom-exceptions` | Custom Exceptions | 5 | Eligible source; not individually browser-verified |
| `file-io` | File I/O Basics | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `file-class` | File Class | 5 | Eligible source; not individually browser-verified |
| `buffered-io` | Buffered I/O | 5 | Eligible source; not individually browser-verified |
| `serialization` | Serialization | 5 | Eligible source; not individually browser-verified |
| `collections` | Collections Overview | 2 | Eligible source; not individually browser-verified |
| `list-interface` | List Interface | 5 | Eligible source; not individually browser-verified |
| `set-interface` | Set Interface | 5 | Eligible source; not individually browser-verified |
| `map-interface` | Map Interface | 5 | Eligible source; not individually browser-verified |
| `iterators` | Iterators | 5 | Eligible source; not individually browser-verified |
| `collections-utility` | Collections Utility | 5 | Eligible source; not individually browser-verified |
| `generics` | Generics Basics | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `generic-classes` | Generic Classes | 5 | Eligible source; not individually browser-verified |
| `generic-methods` | Generic Methods | 5 | Eligible source; not individually browser-verified |
| `wildcards` | Wildcards | 5 | Eligible source; not individually browser-verified |
| `lambda-expressions` | Lambda Expressions | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `functional-interfaces` | Functional Interfaces | 5 | Eligible source; not individually browser-verified |
| `streams-intro` | Streams Introduction | 5 | Eligible source; not individually browser-verified |
| `stream-operations` | Stream Operations | 5 | Eligible source; not individually browser-verified |
| `collectors` | Collectors | 5 | Eligible source; not individually browser-verified |
| `javafx-intro` | JavaFX Basics | 5 | Eligible source; not individually browser-verified |
| `javafx-controls` | JavaFX Controls | 5 | Eligible source; not individually browser-verified |
| `javafx-layouts` | Layout Managers | 5 | Eligible source; not individually browser-verified |
| `javafx-events` | Event Handling | 5 | Eligible source; not individually browser-verified |
| `javafx-css` | JavaFX Styling | 5 | Eligible source; not individually browser-verified |
| `threads-intro` | Threads Introduction | 5 | Eligible source; not individually browser-verified |
| `synchronization` | Synchronization | 5 | Eligible source; not individually browser-verified |
| `executor-framework` | Executor Framework | 5 | Eligible source; not individually browser-verified |
| `concurrent-collections` | Concurrent Collections | 5 | Eligible source; not individually browser-verified |
| `junit-testing` | JUnit Testing | 5 | Eligible source; not individually browser-verified |
| `test-driven-dev` | Test-Driven Development | 5 | Eligible source; not individually browser-verified |
| `singleton-pattern` | Singleton Pattern | 5 | Eligible source; not individually browser-verified |
| `factory-pattern` | Factory Pattern | 5 | Eligible source; not individually browser-verified |
| `observer-pattern` | Observer Pattern | 5 | Eligible source; not individually browser-verified |
| `mvc-pattern` | MVC Pattern | 5 | Eligible source; not individually browser-verified |
| `strategy-pattern` | Strategy Pattern | 5 | Eligible source; not individually browser-verified |
| `project-structure` | Java Project Structure | 5 | Eligible source; not individually browser-verified |
| `maven-gradle` | Maven & Gradle | 5 | Eligible source; not individually browser-verified |
| `logging` | Logging | 5 | Eligible source; not individually browser-verified |
| `database-jdbc` | JDBC & Database | 5 | Eligible source; not individually browser-verified |
| `spring-boot-intro` | Spring Boot Introduction | 5 | Eligible source; not individually browser-verified |
| `rest-api-java` | REST APIs in Java | 5 | Eligible source; not individually browser-verified |

### Systems Analysis & Design (`systems-analysis`)

| Lesson ID | Title | Eligible questions | Status |
|---|---|---:|---|
| `what-is-system` | What is a System? | 5 | Eligible source; not individually browser-verified |
| `systems-thinking` | Systems Thinking | 4 | Eligible source; not individually browser-verified |
| `system-types` | Types of Systems | 5 | Eligible source; not individually browser-verified |
| `system-components` | System Components | 5 | Eligible source; not individually browser-verified |
| `stakeholders` | Finding Stakeholders | 5 | Eligible source; not individually browser-verified |
| `stakeholder-analysis` | Stakeholder Analysis | 3 | Eligible source; not individually browser-verified |
| `requirements` | Requirements Gathering | 6 | Eligible source; not individually browser-verified |
| `requirements-elicitation` | Elicitation Techniques | 5 | Eligible source; not individually browser-verified |
| `requirements-doc` | Requirements Documentation | 5 | Eligible source; not individually browser-verified |
| `requirements-validation` | Requirements Validation | 5 | Eligible source; not individually browser-verified |
| `use-cases` | Use Case Basics | 6 | Eligible source; not individually browser-verified |
| `use-case-diagrams` | Use Case Diagrams | 5 | Eligible source; not individually browser-verified |
| `use-case-descriptions` | Use Case Descriptions | 5 | Eligible source; not individually browser-verified |
| `include-extend` | Include & Extend | 5 | Eligible source; not individually browser-verified |
| `user-stories` | User Stories | 2 | Eligible source; not individually browser-verified |
| `acceptance-criteria` | Acceptance Criteria | 5 | Eligible source; not individually browser-verified |
| `story-mapping` | User Story Mapping | 5 | Eligible source; not individually browser-verified |
| `process-modelling` | Process Modelling Intro | 6 | Eligible source; not individually browser-verified |
| `dfd-intro` | Data Flow Diagrams | 5 | Eligible source; not individually browser-verified |
| `dfd-levels` | DFD Levels | 6 | Eligible source; not individually browser-verified |
| `dfd-symbols` | DFD Notation | 5 | Eligible source; not individually browser-verified |
| `bpmn-intro` | BPMN Basics | 5 | Eligible source; not individually browser-verified |
| `flowcharts` | Flowcharts | 5 | Eligible source; not individually browser-verified |
| `swimlane-diagrams` | Swimlane Diagrams | 5 | Eligible source; not individually browser-verified |
| `data-modelling` | Data Modelling Basics | 6 | Eligible source; not individually browser-verified |
| `erd-intro` | ERD Introduction | 5 | Eligible source; not individually browser-verified |
| `entities-attributes` | Entities & Attributes | 5 | Eligible source; not individually browser-verified |
| `relationships` | Relationships | 5 | Eligible source; not individually browser-verified |
| `cardinality` | Cardinality & Modality | 5 | Eligible source; not individually browser-verified |
| `normalization` | Normalization | 4 | Eligible source; not individually browser-verified |
| `erd-mastery` | ERD Design Mastery | 6 | Eligible source; not individually browser-verified |
| `class-diagrams` | Class Diagrams Intro | 5 | Eligible source; not individually browser-verified |
| `uml-notation` | UML Notation | 5 | Eligible source; not individually browser-verified |
| `class-relationships` | Class Relationships | 5 | Eligible source; not individually browser-verified |
| `inheritance-uml` | Inheritance in UML | 5 | Eligible source; not individually browser-verified |
| `interfaces-uml` | Interfaces in UML | 5 | Eligible source; not individually browser-verified |
| `design-patterns-intro` | Design Patterns Intro | 0 | Wrong-module or missing lookup |
| `sequence-diagrams` | Sequence Diagrams | 5 | Eligible source; not individually browser-verified |
| `messages-lifelines` | Messages & Lifelines | 5 | Eligible source; not individually browser-verified |
| `fragments` | Combined Fragments | 5 | Eligible source; not individually browser-verified |
| `state-diagrams` | State Machine Diagrams | 5 | Eligible source; not individually browser-verified |
| `activity-diagrams` | Activity Diagrams | 5 | Eligible source; not individually browser-verified |
| `project-planning` | Project Planning Basics | 5 | Eligible source; not individually browser-verified |
| `wbs` | Work Breakdown Structure | 5 | Eligible source; not individually browser-verified |
| `gantt-charts` | Gantt Charts | 6 | Eligible source; not individually browser-verified |
| `critical-path` | Critical Path Method | 5 | Eligible source; not individually browser-verified |
| `pert` | PERT Analysis | 5 | Eligible source; not individually browser-verified |
| `kanban-trello` | Kanban & Trello | 6 | Eligible source; not individually browser-verified |
| `resource-allocation` | Resource Allocation | 5 | Eligible source; not individually browser-verified |
| `sdlc-overview` | SDLC Overview | 5 | Eligible source; not individually browser-verified |
| `waterfall-model` | Waterfall Model | 3 | Eligible source; not individually browser-verified |
| `v-model` | V-Model | 5 | Eligible source; not individually browser-verified |
| `iterative-model` | Iterative Model | 5 | Eligible source; not individually browser-verified |
| `spiral-model` | Spiral Model | 5 | Eligible source; not individually browser-verified |
| `prototyping` | Prototyping | 5 | Eligible source; not individually browser-verified |
| `agile-intro` | Agile Principles | 3 | Eligible source; not individually browser-verified |
| `scrum-framework` | Scrum Framework | 4 | Eligible source; not individually browser-verified |
| `scrum-roles` | Scrum Roles | 5 | Eligible source; not individually browser-verified |
| `sprint-planning` | Sprint Planning | 5 | Eligible source; not individually browser-verified |
| `daily-scrum` | Daily Scrum | 5 | Eligible source; not individually browser-verified |
| `sprint-review` | Sprint Review | 5 | Eligible source; not individually browser-verified |
| `retrospectives` | Retrospectives | 5 | Eligible source; not individually browser-verified |
| `kanban-method` | Kanban Method | 5 | Eligible source; not individually browser-verified |
| `risk-management` | Risk Management | 5 | Eligible source; not individually browser-verified |
| `risk-assessment` | Risk Assessment | 5 | Eligible source; not individually browser-verified |
| `risk-mitigation` | Risk Mitigation | 5 | Eligible source; not individually browser-verified |
| `security-basics` | Security Fundamentals | 5 | Eligible source; not individually browser-verified |
| `security-requirements` | Security Requirements | 5 | Eligible source; not individually browser-verified |
| `testing-strategies` | Testing Strategies | 3 | Eligible source; not individually browser-verified |
| `test-planning` | Test Planning | 5 | Eligible source; not individually browser-verified |
| `quality-assurance` | Quality Assurance | 5 | Eligible source; not individually browser-verified |
| `compliance` | Compliance & GDPR | 5 | Eligible source; not individually browser-verified |
| `documentation` | Documentation Standards | 5 | Eligible source; not individually browser-verified |
| `devops-systems` | DevOps for Systems | 5 | Eligible source; not individually browser-verified |
| `cloud-deployment-sa` | Cloud Deployment | 5 | Eligible source; not individually browser-verified |
| `microservices` | Microservices Architecture | 5 | Eligible source; not individually browser-verified |
| `api-design-sa` | API Design | 5 | Eligible source; not individually browser-verified |
| `systems-integration` | Systems Integration | 5 | Eligible source; not individually browser-verified |
| `legacy-migration` | Legacy System Migration | 5 | Eligible source; not individually browser-verified |

### Mathematics for Computing (`math-computing`)

| Lesson ID | Title | Eligible questions | Status |
|---|---|---:|---|
| `number-systems` | Number Systems Overview | 6 | Eligible source; not individually browser-verified |
| `decimal-system` | Decimal System | 5 | Eligible source; not individually browser-verified |
| `binary-basics` | Binary System | 5 | Eligible source; not individually browser-verified |
| `counting-binary` | Counting in Binary | 5 | Eligible source; not individually browser-verified |
| `binary-arithmetic` | Binary Addition | 5 | Eligible source; not individually browser-verified |
| `binary-subtraction` | Binary Subtraction | 5 | Eligible source; not individually browser-verified |
| `binary-multiplication` | Binary Multiplication | 5 | Eligible source; not individually browser-verified |
| `binary-division` | Binary Division | 5 | Eligible source; not individually browser-verified |
| `twos-complement` | Two's Complement | 5 | Eligible source; not individually browser-verified |
| `ones-complement` | One's Complement | 5 | Eligible source; not individually browser-verified |
| `octal-system` | Octal System | 5 | Eligible source; not individually browser-verified |
| `hex-system` | Hexadecimal System | 5 | Eligible source; not individually browser-verified |
| `hex-conversions` | Hex Conversions | 4 | Eligible source; not individually browser-verified |
| `binary-to-hex` | Binary to Hex | 5 | Eligible source; not individually browser-verified |
| `hex-to-binary` | Hex to Binary | 5 | Eligible source; not individually browser-verified |
| `octal-conversions` | Octal Conversions | 5 | Eligible source; not individually browser-verified |
| `floating-point-intro` | Floating Point Intro | 5 | Eligible source; not individually browser-verified |
| `ieee-754` | IEEE 754 Standard | 5 | Eligible source; not individually browser-verified |
| `mantissa-exponent` | Mantissa & Exponent | 5 | Eligible source; not individually browser-verified |
| `float-precision` | Precision Issues | 5 | Eligible source; not individually browser-verified |
| `logic-gates` | Logic Gates Intro | 6 | Eligible source; not individually browser-verified |
| `and-gate` | AND Gate | 5 | Eligible source; not individually browser-verified |
| `or-gate` | OR Gate | 5 | Eligible source; not individually browser-verified |
| `not-gate` | NOT Gate | 5 | Eligible source; not individually browser-verified |
| `xor-gate` | XOR Gate | 5 | Eligible source; not individually browser-verified |
| `nand-nor` | NAND & NOR Gates | 5 | Eligible source; not individually browser-verified |
| `gate-combinations` | Combined Gates | 5 | Eligible source; not individually browser-verified |
| `truth-tables` | Truth Tables | 4 | Eligible source; not individually browser-verified |
| `boolean-algebra` | Boolean Algebra Basics | 5 | Eligible source; not individually browser-verified |
| `demorgans-laws` | De Morgan's Laws | 5 | Eligible source; not individually browser-verified |
| `boolean-simplification` | Simplification | 5 | Eligible source; not individually browser-verified |
| `karnaugh-maps` | Karnaugh Maps | 5 | Eligible source; not individually browser-verified |
| `sum-of-products` | Sum of Products | 5 | Eligible source; not individually browser-verified |
| `product-of-sums` | Product of Sums | 5 | Eligible source; not individually browser-verified |
| `sets-basics` | Sets Introduction | 6 | Eligible source; not individually browser-verified |
| `set-operations` | Set Operations | 5 | Eligible source; not individually browser-verified |
| `set-difference` | Set Difference | 5 | Eligible source; not individually browser-verified |
| `symmetric-difference` | Symmetric Difference | 5 | Eligible source; not individually browser-verified |
| `venn-diagrams` | Venn Diagrams | 4 | Eligible source; not individually browser-verified |
| `subsets` | Subsets & Power Sets | 5 | Eligible source; not individually browser-verified |
| `cartesian-product` | Cartesian Product | 5 | Eligible source; not individually browser-verified |
| `probability-basics` | Probability Basics | 3 | Eligible source; not individually browser-verified |
| `sample-space` | Sample Space | 5 | Eligible source; not individually browser-verified |
| `probability-rules` | Probability Rules | 5 | Eligible source; not individually browser-verified |
| `conditional-probability` | Conditional Probability | 2 | Eligible source; not individually browser-verified |
| `bayes-theorem` | Bayes' Theorem | 5 | Eligible source; not individually browser-verified |
| `independence` | Independence | 5 | Eligible source; not individually browser-verified |
| `expected-value` | Expected Value | 5 | Eligible source; not individually browser-verified |
| `graphs-intro` | Graph Theory Intro | 5 | Eligible source; not individually browser-verified |
| `graph-types` | Types of Graphs | 5 | Eligible source; not individually browser-verified |
| `graph-representation` | Graph Representation | 5 | Eligible source; not individually browser-verified |
| `paths-cycles` | Paths & Cycles | 5 | Eligible source; not individually browser-verified |
| `connectivity` | Connectivity | 5 | Eligible source; not individually browser-verified |
| `graph-properties` | Graph Properties | 5 | Eligible source; not individually browser-verified |
| `trees-basics` | Tree Structures | 6 | Eligible source; not individually browser-verified |
| `binary-trees` | Binary Trees | 5 | Eligible source; not individually browser-verified |
| `bst` | Binary Search Trees | 5 | Eligible source; not individually browser-verified |
| `tree-traversal` | Tree Traversal | 5 | Eligible source; not individually browser-verified |
| `balanced-trees` | Balanced Trees | 5 | Eligible source; not individually browser-verified |
| `spanning-trees` | Spanning Trees | 5 | Eligible source; not individually browser-verified |
| `graph-algorithms` | Graph Algorithms Intro | 4 | Eligible source; not individually browser-verified |
| `bfs` | Breadth-First Search | 5 | Eligible source; not individually browser-verified |
| `dfs` | Depth-First Search | 5 | Eligible source; not individually browser-verified |
| `dijkstra` | Dijkstra's Algorithm | 5 | Eligible source; not individually browser-verified |
| `topological-sort` | Topological Sort | 5 | Eligible source; not individually browser-verified |
| `big-o-intro` | Big-O Notation | 5 | Eligible source; not individually browser-verified |
| `constant-linear` | O(1) and O(n) | 5 | Eligible source; not individually browser-verified |
| `logarithmic` | O(log n) | 5 | Eligible source; not individually browser-verified |
| `quadratic` | O(n²) and O(n³) | 5 | Eligible source; not individually browser-verified |
| `exponential` | O(2^n) | 5 | Eligible source; not individually browser-verified |
| `complexity-comparison` | Complexity Comparison | 5 | Eligible source; not individually browser-verified |
| `space-complexity` | Space Complexity | 5 | Eligible source; not individually browser-verified |
| `functions-math` | Functions | 5 | Eligible source; not individually browser-verified |
| `function-types` | Types of Functions | 5 | Eligible source; not individually browser-verified |
| `relations` | Relations | 5 | Eligible source; not individually browser-verified |
| `equivalence-relations` | Equivalence Relations | 5 | Eligible source; not individually browser-verified |
| `algebra-basics` | Algebra Fundamentals | 5 | Eligible source; not individually browser-verified |
| `linear-equations` | Linear Equations | 5 | Eligible source; not individually browser-verified |
| `matrices-basics` | Matrices Introduction | 5 | Eligible source; not individually browser-verified |
| `matrix-operations` | Matrix Operations | 5 | Eligible source; not individually browser-verified |
| `matrix-identity` | Identity Matrix | 5 | Eligible source; not individually browser-verified |
| `matrix-inverse` | Matrix Inverse | 5 | Eligible source; not individually browser-verified |
| `stats-intro` | Statistics Introduction | 5 | Eligible source; not individually browser-verified |
| `mean-median-mode` | Mean, Median, Mode | 5 | Eligible source; not individually browser-verified |
| `range-variance` | Range & Variance | 5 | Eligible source; not individually browser-verified |
| `standard-deviation` | Standard Deviation | 5 | Eligible source; not individually browser-verified |
| `normal-distribution` | Normal Distribution | 5 | Eligible source; not individually browser-verified |
| `correlation` | Correlation | 5 | Eligible source; not individually browser-verified |
| `hypothesis-testing` | Hypothesis Testing | 5 | Eligible source; not individually browser-verified |

### Cybersecurity (`cybersecurity`)

| Lesson ID | Title | Eligible questions | Status |
|---|---|---:|---|
| `cyber-intro` | What is Cybersecurity? | 5 | Eligible source; not individually browser-verified |
| `cia-triad` | CIA Triad | 4 | Eligible source; not individually browser-verified |
| `threat-landscape` | Threat Landscape | 5 | Eligible source; not individually browser-verified |
| `attack-types` | Types of Attacks | 5 | Eligible source; not individually browser-verified |
| `social-engineering` | Social Engineering | 3 | Eligible source; not individually browser-verified |
| `malware-types` | Malware Classification | 4 | Eligible source; not individually browser-verified |
| `phishing-attacks` | Phishing Attacks | 5 | Eligible source; not individually browser-verified |
| `dos-ddos` | DoS & DDoS Attacks | 5 | Eligible source; not individually browser-verified |
| `network-security` | Network Security Basics | 3 | Eligible source; not individually browser-verified |
| `firewalls` | Firewalls | 5 | Eligible source; not individually browser-verified |
| `ids-ips` | IDS & IPS | 5 | Eligible source; not individually browser-verified |
| `vpn` | VPN Technology | 5 | Eligible source; not individually browser-verified |
| `network-monitoring` | Network Monitoring | 5 | Eligible source; not individually browser-verified |
| `wireless-security` | Wireless Security | 5 | Eligible source; not individually browser-verified |
| `cryptography-intro` | Cryptography Basics | 5 | Eligible source; not individually browser-verified |
| `symmetric-encryption` | Symmetric Encryption | 5 | Eligible source; not individually browser-verified |
| `asymmetric-encryption` | Asymmetric Encryption | 5 | Eligible source; not individually browser-verified |
| `hashing` | Hashing Algorithms | 3 | Eligible source; not individually browser-verified |
| `digital-signatures` | Digital Signatures | 5 | Eligible source; not individually browser-verified |
| `pki` | PKI & Certificates | 5 | Eligible source; not individually browser-verified |
| `tls-ssl` | TLS/SSL | 5 | Eligible source; not individually browser-verified |
| `web-security-vulns` | Web Security Vulnerabilities | 5 | Eligible source; not individually browser-verified |
| `xss-attacks` | Cross-Site Scripting (XSS) | 3 | Eligible source; not individually browser-verified |
| `sql-injection` | SQL Injection | 2 | Eligible source; not individually browser-verified |
| `csrf-attacks` | CSRF Attacks | 5 | Eligible source; not individually browser-verified |
| `secure-coding` | Secure Coding Practices | 6 | Eligible source; not individually browser-verified |
| `auth-security` | Authentication Security | 5 | Eligible source; not individually browser-verified |
| `password-security` | Password Security | 5 | Eligible source; not individually browser-verified |
| `access-control-sec` | Access Control | 5 | Eligible source; not individually browser-verified |
| `identity-management` | Identity Management | 5 | Eligible source; not individually browser-verified |
| `incident-response` | Incident Response | 3 | Eligible source; not individually browser-verified |
| `ir-lifecycle` | IR Lifecycle | 5 | Eligible source; not individually browser-verified |
| `digital-forensics` | Digital Forensics | 5 | Eligible source; not individually browser-verified |
| `security-policies` | Security Policies | 5 | Eligible source; not individually browser-verified |
| `compliance-frameworks` | Compliance Frameworks | 5 | Eligible source; not individually browser-verified |
| `risk-analysis-cyber` | Risk Analysis | 5 | Eligible source; not individually browser-verified |
| `security-awareness` | Security Awareness | 5 | Eligible source; not individually browser-verified |
| `cloud-security` | Cloud Security | 5 | Eligible source; not individually browser-verified |
| `container-security` | Container Security | 5 | Eligible source; not individually browser-verified |
| `devsecops` | DevSecOps | 5 | Eligible source; not individually browser-verified |
| `pentest-intro` | Penetration Testing Intro | 5 | Eligible source; not individually browser-verified |
| `pentest-recon` | Reconnaissance | 5 | Eligible source; not individually browser-verified |
| `pentest-scanning` | Scanning & Enumeration | 5 | Eligible source; not individually browser-verified |
| `pentest-exploitation` | Exploitation | 5 | Eligible source; not individually browser-verified |
| `pentest-post` | Post-Exploitation | 5 | Eligible source; not individually browser-verified |
| `pentest-reporting` | Reporting | 6 | Eligible source; not individually browser-verified |
| `kali-linux` | Kali Linux Tools | 5 | Eligible source; not individually browser-verified |
| `comptia-domains` | CompTIA Security+ Domains | 5 | Eligible source; not individually browser-verified |
| `comptia-threats` | Threats & Attacks (SY0-701) | 5 | Eligible source; not individually browser-verified |
| `comptia-architecture` | Security Architecture | 5 | Eligible source; not individually browser-verified |
| `comptia-implementation` | Security Implementation | 5 | Eligible source; not individually browser-verified |
| `comptia-operations` | Security Operations | 5 | Eligible source; not individually browser-verified |
| `comptia-governance` | Governance & Compliance | 5 | Eligible source; not individually browser-verified |
| `soc-intro` | SOC Introduction | 5 | Eligible source; not individually browser-verified |
| `siem` | SIEM Systems | 5 | Eligible source; not individually browser-verified |
| `log-analysis` | Log Analysis | 5 | Eligible source; not individually browser-verified |
| `threat-intelligence` | Threat Intelligence | 5 | Eligible source; not individually browser-verified |
| `vulnerability-management` | Vulnerability Management | 5 | Eligible source; not individually browser-verified |
| `endpoint-security` | Endpoint Security | 5 | Eligible source; not individually browser-verified |
| `zero-trust` | Zero Trust Architecture | 5 | Eligible source; not individually browser-verified |
| `cloud-sec-advanced` | Advanced Cloud Security | 5 | Eligible source; not individually browser-verified |
| `mobile-security` | Mobile Security | 5 | Eligible source; not individually browser-verified |
| `red-team-blue-team` | Red Team vs Blue Team | 5 | Eligible source; not individually browser-verified |
| `security-automation` | Security Automation | 5 | Eligible source; not individually browser-verified |

### AI & Data Science (`ai-data-science`)

| Lesson ID | Title | Eligible questions | Status |
|---|---|---:|---|
| `ai-intro` | What is AI? | 2 | Eligible source; not individually browser-verified |
| `ai-history` | History of AI | 5 | Eligible source; not individually browser-verified |
| `ai-types` | Types of AI | 5 | Eligible source; not individually browser-verified |
| `ai-applications` | AI Applications | 5 | Eligible source; not individually browser-verified |
| `ml-intro` | Machine Learning Intro | 5 | Eligible source; not individually browser-verified |
| `ml-types` | Types of ML | 3 | Eligible source; not individually browser-verified |
| `supervised-learning` | Supervised Learning | 5 | Eligible source; not individually browser-verified |
| `unsupervised-learning` | Unsupervised Learning | 5 | Eligible source; not individually browser-verified |
| `reinforcement-learning` | Reinforcement Learning | 5 | Eligible source; not individually browser-verified |
| `data-collection` | Data Collection | 2 | Eligible source; not individually browser-verified |
| `data-types-ds` | Data Types | 5 | Eligible source; not individually browser-verified |
| `data-cleaning` | Data Cleaning | 3 | Eligible source; not individually browser-verified |
| `data-normalization` | Normalization | 5 | Eligible source; not individually browser-verified |
| `feature-engineering` | Feature Engineering | 4 | Eligible source; not individually browser-verified |
| `eda` | Exploratory Data Analysis | 5 | Eligible source; not individually browser-verified |
| `data-viz-intro` | Data Visualization Intro | 5 | Eligible source; not individually browser-verified |
| `chart-types` | Chart Types | 5 | Eligible source; not individually browser-verified |
| `statistical-plots` | Statistical Plots | 5 | Eligible source; not individually browser-verified |
| `heatmaps` | Heatmaps & Correlation | 5 | Eligible source; not individually browser-verified |
| `dashboards` | Building Dashboards | 5 | Eligible source; not individually browser-verified |
| `linear-regression` | Linear Regression | 2 | Eligible source; not individually browser-verified |
| `multiple-regression` | Multiple Regression | 5 | Eligible source; not individually browser-verified |
| `polynomial-regression` | Polynomial Regression | 5 | Eligible source; not individually browser-verified |
| `regularization` | Regularization | 5 | Eligible source; not individually browser-verified |
| `regression-evaluation` | Regression Metrics | 5 | Eligible source; not individually browser-verified |
| `classification` | Classification Basics | 2 | Eligible source; not individually browser-verified |
| `logistic-regression` | Logistic Regression | 5 | Eligible source; not individually browser-verified |
| `knn` | K-Nearest Neighbors | 5 | Eligible source; not individually browser-verified |
| `naive-bayes` | Naive Bayes | 5 | Eligible source; not individually browser-verified |
| `svm` | Support Vector Machines | 5 | Eligible source; not individually browser-verified |
| `classification-metrics` | Classification Metrics | 5 | Eligible source; not individually browser-verified |
| `decision-trees` | Decision Trees | 2 | Eligible source; not individually browser-verified |
| `tree-pruning` | Tree Pruning | 5 | Eligible source; not individually browser-verified |
| `random-forests` | Random Forests | 5 | Eligible source; not individually browser-verified |
| `gradient-boosting` | Gradient Boosting | 5 | Eligible source; not individually browser-verified |
| `ensemble-methods` | Ensemble Methods | 5 | Eligible source; not individually browser-verified |
| `clustering-intro` | Clustering Introduction | 5 | Eligible source; not individually browser-verified |
| `kmeans` | K-Means Clustering | 5 | Eligible source; not individually browser-verified |
| `hierarchical` | Hierarchical Clustering | 5 | Eligible source; not individually browser-verified |
| `dbscan` | DBSCAN | 5 | Eligible source; not individually browser-verified |
| `cluster-evaluation` | Cluster Evaluation | 5 | Eligible source; not individually browser-verified |
| `train-test-split` | Train/Test Split | 2 | Eligible source; not individually browser-verified |
| `cross-validation` | Cross-Validation | 5 | Eligible source; not individually browser-verified |
| `overfitting` | Overfitting | 5 | Eligible source; not individually browser-verified |
| `underfitting` | Underfitting | 5 | Eligible source; not individually browser-verified |
| `bias-variance` | Bias-Variance Tradeoff | 5 | Eligible source; not individually browser-verified |
| `hyperparameter-tuning` | Hyperparameter Tuning | 5 | Eligible source; not individually browser-verified |
| `neural-networks` | Neural Networks Intro | 2 | Eligible source; not individually browser-verified |
| `perceptron` | Perceptron | 5 | Eligible source; not individually browser-verified |
| `mlp` | Multilayer Perceptron | 5 | Eligible source; not individually browser-verified |
| `activation-functions` | Activation Functions | 5 | Eligible source; not individually browser-verified |
| `backpropagation` | Backpropagation | 5 | Eligible source; not individually browser-verified |
| `deep-learning` | Deep Learning Intro | 5 | Eligible source; not individually browser-verified |
| `cnn-intro` | Convolutional NNs | 5 | Eligible source; not individually browser-verified |
| `rnn-intro` | Recurrent NNs | 5 | Eligible source; not individually browser-verified |
| `lstm` | LSTM Networks | 5 | Eligible source; not individually browser-verified |
| `transfer-learning` | Transfer Learning | 5 | Eligible source; not individually browser-verified |
| `ethics-in-ai` | Ethics in AI | 2 | Eligible source; not individually browser-verified |
| `ai-bias` | AI Bias | 5 | Eligible source; not individually browser-verified |
| `explainable-ai` | Explainable AI | 5 | Eligible source; not individually browser-verified |
| `ai-in-industry` | AI in Industry | 5 | Eligible source; not individually browser-verified |
| `model-deployment` | Model Deployment | 3 | Eligible source; not individually browser-verified |
| `nlp-intro` | NLP Introduction | 5 | Eligible source; not individually browser-verified |
| `text-preprocessing` | Text Preprocessing | 5 | Eligible source; not individually browser-verified |
| `word-embeddings` | Word Embeddings | 5 | Eligible source; not individually browser-verified |
| `transformers` | Transformers | 5 | Eligible source; not individually browser-verified |
| `llms` | Large Language Models | 5 | Eligible source; not individually browser-verified |
| `prompt-engineering` | Prompt Engineering | 5 | Eligible source; not individually browser-verified |
| `cv-intro` | Computer Vision Intro | 5 | Eligible source; not individually browser-verified |
| `image-processing` | Image Processing | 5 | Eligible source; not individually browser-verified |
| `object-detection` | Object Detection | 5 | Eligible source; not individually browser-verified |
| `image-segmentation` | Image Segmentation | 5 | Eligible source; not individually browser-verified |
| `gan-intro` | GANs | 5 | Eligible source; not individually browser-verified |
| `robotics-intro` | Robotics Introduction | 5 | Eligible source; not individually browser-verified |
| `robot-kinematics` | Robot Kinematics | 5 | Eligible source; not individually browser-verified |
| `sensors-actuators` | Sensors & Actuators | 5 | Eligible source; not individually browser-verified |
| `robot-programming` | Robot Programming | 5 | Eligible source; not individually browser-verified |
| `autonomous-systems` | Autonomous Systems | 5 | Eligible source; not individually browser-verified |
| `iot-ai` | IoT & Edge AI | 5 | Eligible source; not individually browser-verified |
| `mlops-intro` | MLOps Introduction | 5 | Eligible source; not individually browser-verified |
| `ml-pipelines` | ML Pipelines | 5 | Eligible source; not individually browser-verified |
| `model-monitoring` | Model Monitoring | 5 | Eligible source; not individually browser-verified |
| `data-engineering` | Data Engineering | 5 | Eligible source; not individually browser-verified |
| `spark-basics` | Apache Spark Basics | 5 | Eligible source; not individually browser-verified |
| `python-for-ds` | Python for Data Science | 5 | Eligible source; not individually browser-verified |
| `r-programming` | R Programming Basics | 5 | Eligible source; not individually browser-verified |
| `ai-chatbot-creation` | AI Chatbot Creation | 5 | Eligible source; not individually browser-verified |
| `gpt-fundamentals` | GPT Fundamentals | 5 | Eligible source; not individually browser-verified |
| `custom-gpt-builder` | Custom GPT Builder | 5 | Eligible source; not individually browser-verified |
| `fine-tuning-models` | Fine-Tuning Models | 5 | Eligible source; not individually browser-verified |
| `rag-systems` | RAG Systems | 6 | Eligible source; not individually browser-verified |
| `ai-api-integration` | AI API Integration | 5 | Eligible source; not individually browser-verified |
| `langchain-intro` | LangChain Framework | 5 | Eligible source; not individually browser-verified |
| `vector-databases` | Vector Databases | 6 | Eligible source; not individually browser-verified |
| `ai-agents` | AI Agents | 5 | Eligible source; not individually browser-verified |
| `data-analytics-intro` | Data Analytics Introduction | 5 | Eligible source; not individually browser-verified |
| `sql-for-analytics` | SQL for Analytics | 5 | Eligible source; not individually browser-verified |
| `excel-analytics` | Excel for Analytics | 5 | Eligible source; not individually browser-verified |
| `tableau-powerbi` | Tableau & Power BI | 6 | Eligible source; not individually browser-verified |
| `ab-testing` | A/B Testing | 5 | Eligible source; not individually browser-verified |
| `predictive-analytics` | Predictive Analytics | 5 | Eligible source; not individually browser-verified |
| `robotics-hardware` | Robotics Hardware | 5 | Eligible source; not individually browser-verified |
| `robot-sensors-advanced` | Advanced Sensors | 5 | Eligible source; not individually browser-verified |
| `robot-vision` | Robot Vision Systems | 5 | Eligible source; not individually browser-verified |
| `robot-manipulation` | Robot Manipulation | 5 | Eligible source; not individually browser-verified |
| `drone-programming` | Drone Programming | 5 | Eligible source; not individually browser-verified |
| `industrial-automation` | Industrial Automation | 5 | Eligible source; not individually browser-verified |

### Business Information Systems (`business-systems`)

| Lesson ID | Title | Eligible questions | Status |
|---|---|---:|---|
| `bis-intro` | Business Information Systems | 1 | Eligible source; not individually browser-verified |
| `info-systems-role` | Role of IS | 5 | Eligible source; not individually browser-verified |
| `business-processes` | Business Processes | 5 | Eligible source; not individually browser-verified |
| `digital-transformation` | Digital Transformation | 3 | Eligible source; not individually browser-verified |
| `info-system-types` | Types of IS | 3 | Eligible source; not individually browser-verified |
| `tps` | Transaction Processing | 5 | Eligible source; not individually browser-verified |
| `mis` | Management Info Systems | 5 | Eligible source; not individually browser-verified |
| `dss` | Decision Support Systems | 5 | Eligible source; not individually browser-verified |
| `eis` | Executive Info Systems | 5 | Eligible source; not individually browser-verified |
| `kms` | Knowledge Management | 5 | Eligible source; not individually browser-verified |
| `erp-systems` | ERP Systems | 2 | Eligible source; not individually browser-verified |
| `crm-systems` | CRM Systems | 5 | Eligible source; not individually browser-verified |
| `scm-systems` | Supply Chain Management | 5 | Eligible source; not individually browser-verified |
| `enterprise-integration` | Enterprise Integration | 5 | Eligible source; not individually browser-verified |
| `saas-cloud` | SaaS & Cloud Solutions | 5 | Eligible source; not individually browser-verified |
| `database-fundamentals` | Database Fundamentals | 5 | Eligible source; not individually browser-verified |
| `sql-basics` | SQL Basics | 5 | Eligible source; not individually browser-verified |
| `data-modelling-bis` | Data Modelling for BIS | 5 | Eligible source; not individually browser-verified |
| `data-warehousing` | Data Warehousing | 5 | Eligible source; not individually browser-verified |
| `bi-tools` | BI Tools | 6 | Eligible source; not individually browser-verified |
| `data-governance` | Data Governance | 5 | Eligible source; not individually browser-verified |
| `ecommerce-intro` | E-Commerce Basics | 5 | Eligible source; not individually browser-verified |
| `ecommerce-platforms` | E-Commerce Platforms | 5 | Eligible source; not individually browser-verified |
| `payment-systems` | Payment Systems | 5 | Eligible source; not individually browser-verified |
| `digital-marketing-intro` | Digital Marketing | 5 | Eligible source; not individually browser-verified |
| `content-strategy` | Content Strategy | 5 | Eligible source; not individually browser-verified |
| `social-media-business` | Social Media for Business | 5 | Eligible source; not individually browser-verified |
| `it-governance` | IT Governance | 3 | Eligible source; not individually browser-verified |
| `itil-framework` | ITIL Framework | 5 | Eligible source; not individually browser-verified |
| `change-management` | Change Management | 5 | Eligible source; not individually browser-verified |
| `business-continuity` | Business Continuity | 5 | Eligible source; not individually browser-verified |
| `it-strategy` | IT Strategy | 5 | Eligible source; not individually browser-verified |
| `outsourcing` | IT Outsourcing | 5 | Eligible source; not individually browser-verified |
| `ethics-business-it` | Ethics in Business IT | 5 | Eligible source; not individually browser-verified |
| `gdpr-business` | GDPR for Business | 5 | Eligible source; not individually browser-verified |
| `green-it` | Green IT | 5 | Eligible source; not individually browser-verified |
| `emerging-tech` | Emerging Technologies | 5 | Eligible source; not individually browser-verified |
| `innovation-management` | Innovation Management | 5 | Eligible source; not individually browser-verified |
| `business-analytics-intro` | Business Analytics Intro | 5 | Eligible source; not individually browser-verified |
| `financial-systems` | Financial Systems | 5 | Eligible source; not individually browser-verified |
| `hr-systems` | HR Information Systems | 5 | Eligible source; not individually browser-verified |
| `project-management-bis` | IT Project Management | 5 | Eligible source; not individually browser-verified |
| `agile-business` | Agile in Business | 5 | Eligible source; not individually browser-verified |
| `roi-analysis` | ROI Analysis | 5 | Eligible source; not individually browser-verified |
| `startup-tech` | Tech Startups | 5 | Eligible source; not individually browser-verified |
| `seo-business` | SEO for Business | 5 | Eligible source; not individually browser-verified |
| `seo-keyword-research` | Keyword Research | 5 | Eligible source; not individually browser-verified |
| `seo-on-page-bis` | On-Page SEO Strategy | 5 | Eligible source; not individually browser-verified |
| `seo-content-marketing` | SEO Content Marketing | 5 | Eligible source; not individually browser-verified |
| `seo-analytics-bis` | SEO Analytics & KPIs | 5 | Eligible source; not individually browser-verified |
| `google-ads` | Google Ads (SEM) | 5 | Eligible source; not individually browser-verified |
| `social-media-ads` | Social Media Advertising | 5 | Eligible source; not individually browser-verified |
| `email-marketing` | Email Marketing | 5 | Eligible source; not individually browser-verified |
| `marketing-funnels` | Marketing Funnels | 5 | Eligible source; not individually browser-verified |
| `conversion-optimization` | Conversion Rate Optimization | 5 | Eligible source; not individually browser-verified |
| `analytics-tools-bis` | Analytics Tools | 5 | Eligible source; not individually browser-verified |
| `brand-strategy` | Brand Strategy | 5 | Eligible source; not individually browser-verified |
| `influencer-marketing` | Influencer Marketing | 5 | Eligible source; not individually browser-verified |
| `affiliate-marketing` | Affiliate Marketing | 5 | Eligible source; not individually browser-verified |
| `customer-analytics` | Customer Analytics | 5 | Eligible source; not individually browser-verified |
| `marketing-automation` | Marketing Automation | 5 | Eligible source; not individually browser-verified |
| `competitive-analysis` | Competitive Analysis | 5 | Eligible source; not individually browser-verified |
| `saas-metrics` | SaaS Metrics | 5 | Eligible source; not individually browser-verified |
| `product-management` | Product Management | 5 | Eligible source; not individually browser-verified |
| `ux-business` | UX for Business | 5 | Eligible source; not individually browser-verified |
| `cloud-services-bis` | Cloud Services for Business | 5 | Eligible source; not individually browser-verified |
| `api-economy` | The API Economy | 5 | Eligible source; not individually browser-verified |
| `cyber-risk-business` | Cyber Risk for Business | 5 | Eligible source; not individually browser-verified |
| `whmcs-hosting` | WHMCS & Hosting Automation | 5 | Eligible source; not individually browser-verified |
| `vps-hosting` | VPS & Hosting Types | 5 | Eligible source; not individually browser-verified |
| `hosting-fundamentals` | Hosting Fundamentals | 5 | Eligible source; not individually browser-verified |
| `digital-marketing-strategy` | Digital Marketing Strategy | 5 | Eligible source; not individually browser-verified |
| `social-media-marketing` | Social Media Marketing | 5 | Eligible source; not individually browser-verified |
| `saas-business-model` | SaaS Business Model | 5 | Eligible source; not individually browser-verified |
| `excel-formulas-deep` | Advanced Excel Formulas | 5 | Eligible source; not individually browser-verified |

### Game Development (`game-development`)

| Lesson ID | Title | Eligible questions | Status |
|---|---|---:|---|
| `game-dev-intro` | Game Development Intro | 5 | Eligible source; not individually browser-verified |
| `game-genres` | Game Genres & Mechanics | 5 | Eligible source; not individually browser-verified |
| `game-design-doc` | Game Design Document | 5 | Eligible source; not individually browser-verified |
| `game-engines` | Game Engines Overview | 5 | Eligible source; not individually browser-verified |
| `game-loop` | The Game Loop | 5 | Eligible source; not individually browser-verified |
| `ecs-pattern` | Entity Component System | 5 | Eligible source; not individually browser-verified |
| `scene-management` | Scene Management | 5 | Eligible source; not individually browser-verified |
| `input-handling` | Input Handling | 2 | Eligible source; not individually browser-verified |
| `2d-graphics` | 2D Graphics & Sprites | 5 | Eligible source; not individually browser-verified |
| `sprite-animation` | Sprite Animation | 5 | Eligible source; not individually browser-verified |
| `tilemap-systems` | Tilemap Systems | 5 | Eligible source; not individually browser-verified |
| `camera-systems` | Camera Systems | 5 | Eligible source; not individually browser-verified |
| `particle-effects` | Particle Effects | 5 | Eligible source; not individually browser-verified |
| `game-physics` | Game Physics Basics | 2 | Eligible source; not individually browser-verified |
| `collision-detection` | Collision Detection | 2 | Eligible source; not individually browser-verified |
| `physics-engines` | Physics Engines | 5 | Eligible source; not individually browser-verified |
| `rigid-body` | Rigid Body Dynamics | 5 | Eligible source; not individually browser-verified |
| `game-ai-intro` | Game AI Introduction | 5 | Eligible source; not individually browser-verified |
| `pathfinding` | Pathfinding | 5 | Eligible source; not individually browser-verified |
| `behavior-trees` | Behavior Trees | 5 | Eligible source; not individually browser-verified |
| `state-machines-game` | State Machines | 5 | Eligible source; not individually browser-verified |
| `steering-behaviors` | Steering Behaviors | 5 | Eligible source; not individually browser-verified |
| `game-audio` | Game Audio | 5 | Eligible source; not individually browser-verified |
| `ui-game` | Game UI Design | 5 | Eligible source; not individually browser-verified |
| `save-systems` | Save Systems | 5 | Eligible source; not individually browser-verified |
| `level-design` | Level Design Principles | 2 | Eligible source; not individually browser-verified |
| `game-balance` | Game Balance | 5 | Eligible source; not individually browser-verified |
| `multiplayer-basics` | Multiplayer Basics | 3 | Eligible source; not individually browser-verified |
| `netcode` | Netcode & Synchronization | 5 | Eligible source; not individually browser-verified |
| `lobby-systems` | Lobby & Matchmaking | 5 | Eligible source; not individually browser-verified |
| `3d-basics` | 3D Graphics Basics | 5 | Eligible source; not individually browser-verified |
| `3d-modeling-intro` | 3D Modeling Introduction | 5 | Eligible source; not individually browser-verified |
| `lighting-shaders` | Lighting & Shaders | 5 | Eligible source; not individually browser-verified |
| `unity-intro` | Unity Introduction | 5 | Eligible source; not individually browser-verified |
| `unity-scripting` | Unity C# Scripting | 5 | Eligible source; not individually browser-verified |
| `unity-physics` | Unity Physics | 5 | Eligible source; not individually browser-verified |
| `unity-ui` | Unity UI System | 5 | Eligible source; not individually browser-verified |
| `unity-animation` | Unity Animation | 5 | Eligible source; not individually browser-verified |
| `game-testing` | Game Testing | 5 | Eligible source; not individually browser-verified |
| `game-optimization` | Game Optimization | 5 | Eligible source; not individually browser-verified |
| `game-publishing` | Game Publishing | 5 | Eligible source; not individually browser-verified |
| `game-monetization` | Game Monetization | 5 | Eligible source; not individually browser-verified |
| `game-marketing` | Game Marketing | 5 | Eligible source; not individually browser-verified |
| `godot-intro` | Godot Engine Intro | 5 | Eligible source; not individually browser-verified |
| `godot-gdscript` | GDScript Basics | 5 | Eligible source; not individually browser-verified |
| `godot-scenes` | Godot Scenes & Nodes | 5 | Eligible source; not individually browser-verified |
| `unreal-intro` | Unreal Engine Intro | 5 | Eligible source; not individually browser-verified |
| `unreal-blueprints` | Unreal Blueprints | 5 | Eligible source; not individually browser-verified |
| `procedural-generation` | Procedural Generation | 5 | Eligible source; not individually browser-verified |
| `terrain-generation` | Terrain Generation | 5 | Eligible source; not individually browser-verified |
| `inventory-systems` | Inventory Systems | 5 | Eligible source; not individually browser-verified |
| `dialogue-systems` | Dialogue Systems | 5 | Eligible source; not individually browser-verified |
| `quest-systems` | Quest Systems | 5 | Eligible source; not individually browser-verified |
| `game-economy` | Game Economy Design | 5 | Eligible source; not individually browser-verified |
| `shader-programming` | Shader Programming | 5 | Eligible source; not individually browser-verified |
| `post-processing` | Post-Processing Effects | 5 | Eligible source; not individually browser-verified |
| `animation-state-machines` | Animation State Machines | 5 | Eligible source; not individually browser-verified |
| `ragdoll-physics` | Ragdoll Physics | 5 | Eligible source; not individually browser-verified |
| `spatial-audio` | Spatial Audio | 5 | Eligible source; not individually browser-verified |
| `game-analytics` | Game Analytics | 5 | Eligible source; not individually browser-verified |
| `live-operations` | Live Operations | 5 | Eligible source; not individually browser-verified |
| `modding-support` | Modding Support | 5 | Eligible source; not individually browser-verified |
| `game-accessibility` | Game Accessibility | 5 | Eligible source; not individually browser-verified |
| `game-narrative` | Game Narrative Design | 5 | Eligible source; not individually browser-verified |
| `world-building` | World Building | 5 | Eligible source; not individually browser-verified |
| `game-ux` | Game UX Patterns | 5 | Eligible source; not individually browser-verified |
| `vr-game-dev` | VR Game Development | 5 | Eligible source; not individually browser-verified |
| `ar-game-dev` | AR Game Development | 5 | Eligible source; not individually browser-verified |

### Computer Systems & Networking (`computer-systems`)

| Lesson ID | Title | Eligible questions | Status |
|---|---|---:|---|
| `comp-arch-intro` | Computer Architecture | 5 | Eligible source; not individually browser-verified |
| `cpu-basics` | CPU Fundamentals | 5 | Eligible source; not individually browser-verified |
| `fetch-execute` | Fetch-Execute Cycle | 5 | Eligible source; not individually browser-verified |
| `memory-hierarchy` | Memory Hierarchy | 5 | Eligible source; not individually browser-verified |
| `storage-devices` | Storage Devices | 5 | Eligible source; not individually browser-verified |
| `motherboard` | Motherboard & Buses | 5 | Eligible source; not individually browser-verified |
| `io-devices` | I/O Devices | 5 | Eligible source; not individually browser-verified |
| `gpu-basics` | GPU Fundamentals | 5 | Eligible source; not individually browser-verified |
| `os-intro` | Operating Systems Intro | 5 | Eligible source; not individually browser-verified |
| `process-management` | Process Management | 5 | Eligible source; not individually browser-verified |
| `memory-management` | Memory Management | 5 | Eligible source; not individually browser-verified |
| `file-systems` | File Systems | 5 | Eligible source; not individually browser-verified |
| `scheduling` | CPU Scheduling | 5 | Eligible source; not individually browser-verified |
| `linux-basics` | Linux Basics | 5 | Eligible source; not individually browser-verified |
| `shell-scripting` | Shell Scripting | 5 | Eligible source; not individually browser-verified |
| `networking-intro` | Networking Introduction | 5 | Eligible source; not individually browser-verified |
| `network-types` | Network Types | 5 | Eligible source; not individually browser-verified |
| `osi-model` | OSI Model | 5 | Eligible source; not individually browser-verified |
| `tcp-ip-model` | TCP/IP Model | 5 | Eligible source; not individually browser-verified |
| `ip-addressing` | IP Addressing | 5 | Eligible source; not individually browser-verified |
| `subnetting-basics` | Subnetting Basics | 5 | Eligible source; not individually browser-verified |
| `dns-intro` | DNS | 6 | Eligible source; not individually browser-verified |
| `dhcp` | DHCP | 5 | Eligible source; not individually browser-verified |
| `tcp-udp` | TCP vs UDP | 5 | Eligible source; not individually browser-verified |
| `http-https` | HTTP & HTTPS | 5 | Eligible source; not individually browser-verified |
| `routing-basics` | Routing Basics | 5 | Eligible source; not individually browser-verified |
| `switching` | Switching | 5 | Eligible source; not individually browser-verified |
| `vlan` | VLANs | 5 | Eligible source; not individually browser-verified |
| `nat-pat` | NAT & PAT | 5 | Eligible source; not individually browser-verified |
| `cloud-computing` | Cloud Computing | 0 | Wrong-module or missing lookup |
| `virtualization` | Virtualization | 5 | Eligible source; not individually browser-verified |
| `containers-intro` | Containers | 5 | Eligible source; not individually browser-verified |
| `server-admin` | Server Administration | 5 | Eligible source; not individually browser-verified |
| `network-security-cs` | Network Security | 5 | Eligible source; not individually browser-verified |
| `troubleshooting` | Network Troubleshooting | 5 | Eligible source; not individually browser-verified |
| `lmc-intro` | Little Man Computer | 5 | Eligible source; not individually browser-verified |
| `lmc-instructions` | LMC Instructions | 5 | Eligible source; not individually browser-verified |
| `lmc-programs` | Writing LMC Programs | 5 | Eligible source; not individually browser-verified |
| `lmc-loops` | LMC Loops & Counting | 5 | Eligible source; not individually browser-verified |
| `assembly-intro` | Assembly Language Intro | 5 | Eligible source; not individually browser-verified |
| `instruction-set` | Instruction Set Architecture | 5 | Eligible source; not individually browser-verified |
| `pipelining` | CPU Pipelining | 5 | Eligible source; not individually browser-verified |
| `cache-strategies` | Cache Strategies | 5 | Eligible source; not individually browser-verified |
| `ram-types` | RAM Types | 5 | Eligible source; not individually browser-verified |
| `bus-architecture` | Bus Architecture | 5 | Eligible source; not individually browser-verified |
| `interrupts` | Interrupts | 5 | Eligible source; not individually browser-verified |
| `dma` | DMA (Direct Memory Access) | 5 | Eligible source; not individually browser-verified |
| `bios-uefi` | BIOS & UEFI | 5 | Eligible source; not individually browser-verified |
| `boot-process` | Boot Process | 5 | Eligible source; not individually browser-verified |
| `deadlocks` | Deadlocks | 5 | Eligible source; not individually browser-verified |
| `concurrency-os` | Concurrency in OS | 5 | Eligible source; not individually browser-verified |
| `disk-scheduling` | Disk Scheduling | 5 | Eligible source; not individually browser-verified |
| `permissions` | File Permissions | 5 | Eligible source; not individually browser-verified |
| `ethernet` | Ethernet | 5 | Eligible source; not individually browser-verified |
| `wifi-standards` | Wi-Fi Standards | 5 | Eligible source; not individually browser-verified |
| `arp` | ARP Protocol | 5 | Eligible source; not individually browser-verified |
| `icmp` | ICMP Protocol | 5 | Eligible source; not individually browser-verified |
| `ftp-smtp` | FTP & SMTP | 5 | Eligible source; not individually browser-verified |
| `network-topologies` | Network Topologies | 5 | Eligible source; not individually browser-verified |
| `subnetting-advanced` | Advanced Subnetting | 5 | Eligible source; not individually browser-verified |
| `ipv6-addressing` | IPv6 Addressing | 5 | Eligible source; not individually browser-verified |
| `routing-protocols` | Routing Protocols | 5 | Eligible source; not individually browser-verified |
| `network-design` | Network Design | 5 | Eligible source; not individually browser-verified |
| `sdn-intro` | Software-Defined Networking | 5 | Eligible source; not individually browser-verified |
| `kubernetes-intro` | Kubernetes Introduction | 5 | Eligible source; not individually browser-verified |
| `disaster-recovery` | Disaster Recovery | 5 | Eligible source; not individually browser-verified |
| `performance-monitoring` | Performance Monitoring | 5 | Eligible source; not individually browser-verified |
| `visual-studio-code` | Visual Studio Code | 5 | Eligible source; not individually browser-verified |
| `ide-comparison` | IDEs & Code Editors | 5 | Eligible source; not individually browser-verified |
| `python-intro` | Python Introduction | 5 | Eligible source; not individually browser-verified |
| `python-data-structures` | Python Data Structures | 5 | Eligible source; not individually browser-verified |
| `github-workflow` | Git & GitHub Workflow | 5 | Eligible source; not individually browser-verified |
| `sql-fundamentals` | SQL Fundamentals | 5 | Eligible source; not individually browser-verified |
| `networking-fundamentals` | Networking Fundamentals | 5 | Eligible source; not individually browser-verified |
| `operating-systems` | Operating Systems Overview | 5 | Eligible source; not individually browser-verified |
| `terraform-intro` | Terraform & IaC | 5 | Eligible source; not individually browser-verified |
| `ansible-intro` | Ansible Automation | 5 | Eligible source; not individually browser-verified |
| `aws-core-services` | AWS Core Services | 5 | Eligible source; not individually browser-verified |
| `cloud-certifications` | Cloud Certifications | 5 | Eligible source; not individually browser-verified |

### Web Technologies (`web-technologies`)

| Lesson ID | Title | Eligible questions | Status |
|---|---|---:|---|
| `web-intro` | Introduction to Web Technologies | 5 | Eligible source; not individually browser-verified |
| `web-architecture` | Web Architecture | 6 | Eligible source; not individually browser-verified |
| `http-basics` | HTTP Protocol | 5 | Eligible source; not individually browser-verified |
| `web-browsers` | Web Browsers | 5 | Eligible source; not individually browser-verified |
| `html-intro` | HTML Introduction | 5 | Eligible source; not individually browser-verified |
| `html-structure` | HTML Document Structure | 5 | Eligible source; not individually browser-verified |
| `html-text` | Text Elements | 5 | Eligible source; not individually browser-verified |
| `html-links` | Hyperlinks | 5 | Eligible source; not individually browser-verified |
| `html-images` | Images & Media | 5 | Eligible source; not individually browser-verified |
| `html-lists` | Lists | 5 | Eligible source; not individually browser-verified |
| `html-tables` | Tables | 5 | Eligible source; not individually browser-verified |
| `css-intro` | CSS Introduction | 5 | Eligible source; not individually browser-verified |
| `css-selectors` | CSS Selectors | 5 | Eligible source; not individually browser-verified |
| `css-colors` | Colors & Backgrounds | 5 | Eligible source; not individually browser-verified |
| `css-text` | Text Styling | 5 | Eligible source; not individually browser-verified |
| `css-box-model` | The Box Model | 5 | Eligible source; not individually browser-verified |
| `css-display` | Display Property | 5 | Eligible source; not individually browser-verified |
| `web-planning` | Website Planning | 5 | Eligible source; not individually browser-verified |
| `wireframing` | Wireframing | 5 | Eligible source; not individually browser-verified |
| `site-maps` | Site Maps | 5 | Eligible source; not individually browser-verified |
| `user-flows` | User Flows | 5 | Eligible source; not individually browser-verified |
| `mockups` | Mockups & Prototypes | 5 | Eligible source; not individually browser-verified |
| `html-forms` | HTML Forms | 5 | Eligible source; not individually browser-verified |
| `form-elements` | Form Elements | 5 | Eligible source; not individually browser-verified |
| `html-semantic` | Semantic HTML | 5 | Eligible source; not individually browser-verified |
| `html5-apis` | HTML5 APIs | 5 | Eligible source; not individually browser-verified |
| `html-multimedia` | Multimedia Elements | 5 | Eligible source; not individually browser-verified |
| `svg-basics` | SVG Basics | 5 | Eligible source; not individually browser-verified |
| `html-meta` | Meta Tags & SEO | 5 | Eligible source; not individually browser-verified |
| `html-responsive` | Responsive Images | 5 | Eligible source; not individually browser-verified |
| `html-iframes` | Iframes & Embedding | 5 | Eligible source; not individually browser-verified |
| `html-data-attrs` | Data Attributes | 5 | Eligible source; not individually browser-verified |
| `html-templates` | Template Element | 5 | Eligible source; not individually browser-verified |
| `css-flexbox` | Flexbox Layout | 5 | Eligible source; not individually browser-verified |
| `css-grid` | CSS Grid | 5 | Eligible source; not individually browser-verified |
| `css-positioning` | Positioning | 5 | Eligible source; not individually browser-verified |
| `css-responsive` | Responsive Design | 6 | Eligible source; not individually browser-verified |
| `css-animations` | CSS Animations | 5 | Eligible source; not individually browser-verified |
| `css-transforms` | Transforms | 5 | Eligible source; not individually browser-verified |
| `css-variables` | CSS Variables | 5 | Eligible source; not individually browser-verified |
| `css-pseudo` | Pseudo-classes & Elements | 5 | Eligible source; not individually browser-verified |
| `js-intro` | JavaScript Introduction | 5 | Eligible source; not individually browser-verified |
| `js-variables` | Variables & Data Types | 5 | Eligible source; not individually browser-verified |
| `js-operators` | Operators & Expressions | 5 | Eligible source; not individually browser-verified |
| `js-control-flow` | Control Flow | 5 | Eligible source; not individually browser-verified |
| `js-functions` | Functions | 5 | Eligible source; not individually browser-verified |
| `js-arrays` | Arrays | 5 | Eligible source; not individually browser-verified |
| `js-objects` | Objects | 5 | Eligible source; not individually browser-verified |
| `dom-intro` | The DOM | 5 | Eligible source; not individually browser-verified |
| `dom-selection` | DOM Selection | 5 | Eligible source; not individually browser-verified |
| `dom-manipulation` | DOM Manipulation | 5 | Eligible source; not individually browser-verified |
| `js-events` | Event Handling | 5 | Eligible source; not individually browser-verified |
| `js-async` | Async JavaScript | 5 | Eligible source; not individually browser-verified |
| `fetch-api` | Fetch API | 5 | Eligible source; not individually browser-verified |
| `json-handling` | JSON Handling | 5 | Eligible source; not individually browser-verified |
| `local-storage` | Local Storage | 5 | Eligible source; not individually browser-verified |
| `form-validation` | Form Validation | 5 | Eligible source; not individually browser-verified |
| `web-accessibility` | Web Accessibility | 5 | Eligible source; not individually browser-verified |
| `screen-readers` | Screen Reader Support | 5 | Eligible source; not individually browser-verified |
| `keyboard-nav` | Keyboard Navigation | 5 | Eligible source; not individually browser-verified |
| `cross-browser` | Cross-Browser Compatibility | 5 | Eligible source; not individually browser-verified |
| `web-security` | Web Security Basics | 6 | Eligible source; not individually browser-verified |
| `content-security` | Content Security Policy | 5 | Eligible source; not individually browser-verified |
| `secure-forms` | Secure Form Handling | 5 | Eligible source; not individually browser-verified |
| `seo-fundamentals` | SEO Fundamentals | 5 | Eligible source; not individually browser-verified |
| `analytics` | Web Analytics | 5 | Eligible source; not individually browser-verified |
| `performance` | Performance Optimization | 5 | Eligible source; not individually browser-verified |
| `version-control` | Version Control for Web | 5 | Eligible source; not individually browser-verified |
| `deployment` | Web Deployment | 5 | Eligible source; not individually browser-verified |
| `maintenance` | Website Maintenance | 5 | Eligible source; not individually browser-verified |
| `html-best-practices` | HTML Best Practices | 5 | Eligible source; not individually browser-verified |
| `css-best-practices` | CSS Best Practices | 5 | Eligible source; not individually browser-verified |
| `js-best-practices` | JavaScript Best Practices | 5 | Eligible source; not individually browser-verified |
| `code-organization` | Code Organization | 5 | Eligible source; not individually browser-verified |
| `testing-debugging` | Testing & Debugging | 5 | Eligible source; not individually browser-verified |
| `progressive-enhancement` | Progressive Enhancement | 5 | Eligible source; not individually browser-verified |
| `typescript-intro` | TypeScript Introduction | 5 | Eligible source; not individually browser-verified |
| `ts-types` | TypeScript Types | 5 | Eligible source; not individually browser-verified |
| `react-intro` | React Introduction | 5 | Eligible source; not individually browser-verified |
| `react-hooks` | React Hooks | 5 | Eligible source; not individually browser-verified |
| `react-state` | State Management | 5 | Eligible source; not individually browser-verified |
| `nextjs-intro` | Next.js Introduction | 5 | Eligible source; not individually browser-verified |
| `tailwind-css` | Tailwind CSS | 5 | Eligible source; not individually browser-verified |
| `pwa-intro` | Progressive Web Apps | 5 | Eligible source; not individually browser-verified |
| `service-workers` | Service Workers | 5 | Eligible source; not individually browser-verified |
| `web-app-manifest` | Web App Manifest | 5 | Eligible source; not individually browser-verified |
| `push-notifications` | Push Notifications | 5 | Eligible source; not individually browser-verified |
| `responsive-mastery` | Responsive Design Mastery | 5 | Eligible source; not individually browser-verified |
| `seo-technical` | Technical SEO | 5 | Eligible source; not individually browser-verified |
| `seo-on-page` | On-Page SEO | 5 | Eligible source; not individually browser-verified |
| `seo-off-page` | Off-Page SEO | 5 | Eligible source; not individually browser-verified |
| `schema-markup` | Schema Markup | 5 | Eligible source; not individually browser-verified |
| `core-web-vitals` | Core Web Vitals | 5 | Eligible source; not individually browser-verified |
| `rest-api` | REST API Design | 5 | Eligible source; not individually browser-verified |
| `graphql-intro` | GraphQL Introduction | 6 | Eligible source; not individually browser-verified |
| `api-authentication` | API Authentication | 5 | Eligible source; not individually browser-verified |
| `api-documentation` | API Documentation | 5 | Eligible source; not individually browser-verified |
| `websockets` | WebSockets | 5 | Eligible source; not individually browser-verified |
| `fullstack-architecture` | Full-Stack Architecture | 5 | Eligible source; not individually browser-verified |
| `database-integration` | Database Integration | 5 | Eligible source; not individually browser-verified |
| `auth-implementation` | Auth Implementation | 6 | Eligible source; not individually browser-verified |
| `file-upload` | File Upload Systems | 5 | Eligible source; not individually browser-verified |
| `web-deployment-advanced` | Advanced Deployment | 5 | Eligible source; not individually browser-verified |
| `web-app-security-advanced` | Advanced Web Security | 5 | Eligible source; not individually browser-verified |
| `mobile-app-intro` | Mobile App Development | 5 | Eligible source; not individually browser-verified |
| `react-native` | React Native | 5 | Eligible source; not individually browser-verified |
| `flutter-intro` | Flutter Introduction | 5 | Eligible source; not individually browser-verified |
| `capacitor-apps` | Capacitor & Ionic | 5 | Eligible source; not individually browser-verified |
| `app-store-publishing` | App Store Publishing | 5 | Eligible source; not individually browser-verified |
| `app-monetization` | App Monetization | 5 | Eligible source; not individually browser-verified |
| `nodejs-intro` | Node.js Introduction | 5 | Eligible source; not individually browser-verified |
| `express-api` | Express.js APIs | 5 | Eligible source; not individually browser-verified |
| `python-web` | Python Web Development | 5 | Eligible source; not individually browser-verified |
| `microservices-web` | Microservices Architecture | 5 | Eligible source; not individually browser-verified |
| `serverless-functions` | Serverless Functions | 5 | Eligible source; not individually browser-verified |

### Python Programming (`python-programming`)

| Lesson ID | Title | Eligible questions | Status |
|---|---|---:|---|
| `py-what-is-python` | What Is Python? | 5 | Eligible source; not individually browser-verified |
| `py-install` | Install Python & VS Code | 5 | Eligible source; not individually browser-verified |
| `py-first-program` | Your First Program | 5 | Eligible source; not individually browser-verified |
| `py-comments` | Comments | 5 | Eligible source; not individually browser-verified |
| `py-variables` | Variables | 5 | Eligible source; not individually browser-verified |
| `py-data-types` | Data Types | 5 | Eligible source; not individually browser-verified |
| `py-strings` | Strings | 5 | Eligible source; not individually browser-verified |
| `py-string-methods` | String Methods | 5 | Eligible source; not individually browser-verified |
| `py-numbers-math` | Numbers & Maths | 5 | Eligible source; not individually browser-verified |
| `py-input` | Getting User Input | 5 | Eligible source; not individually browser-verified |
| `py-if-else` | If / Else | 5 | Eligible source; not individually browser-verified |
| `py-comparison` | Comparison & Logic | 5 | Eligible source; not individually browser-verified |
| `py-for-loops` | For Loops | 5 | Eligible source; not individually browser-verified |
| `py-while-loops` | While Loops | 5 | Eligible source; not individually browser-verified |
| `py-break-continue` | Break & Continue | 5 | Eligible source; not individually browser-verified |
| `py-lists` | Lists | 5 | Eligible source; not individually browser-verified |
| `py-list-methods` | List Methods | 5 | Eligible source; not individually browser-verified |
| `py-tuples` | Tuples | 5 | Eligible source; not individually browser-verified |
| `py-dicts` | Dictionaries | 5 | Eligible source; not individually browser-verified |
| `py-sets` | Sets | 5 | Eligible source; not individually browser-verified |
| `py-comprehensions` | Comprehensions | 5 | Eligible source; not individually browser-verified |
| `py-functions` | Functions | 5 | Eligible source; not individually browser-verified |
| `py-arguments` | Arguments & Returns | 5 | Eligible source; not individually browser-verified |
| `py-scope` | Scope | 5 | Eligible source; not individually browser-verified |
| `py-lambda` | Lambdas & map/filter | 5 | Eligible source; not individually browser-verified |
| `py-modules` | Modules & Imports | 5 | Eligible source; not individually browser-verified |
| `py-pip` | pip & Virtual Envs | 5 | Eligible source; not individually browser-verified |
| `py-files` | Reading & Writing Files | 5 | Eligible source; not individually browser-verified |
| `py-json` | Working with JSON | 5 | Eligible source; not individually browser-verified |
| `py-errors` | Errors & Try/Except | 5 | Eligible source; not individually browser-verified |
| `py-oop-classes` | Classes & Objects | 5 | Eligible source; not individually browser-verified |
| `py-oop-inheritance` | Inheritance | 5 | Eligible source; not individually browser-verified |
| `py-dunder` | Magic Methods | 5 | Eligible source; not individually browser-verified |
| `py-decorators` | Decorators | 5 | Eligible source; not individually browser-verified |
| `py-generators` | Generators & yield | 5 | Eligible source; not individually browser-verified |
| `py-datetime` | Dates & Times | 5 | Eligible source; not individually browser-verified |
| `py-regex` | Regular Expressions | 5 | Eligible source; not individually browser-verified |
| `py-testing` | Testing with pytest | 5 | Eligible source; not individually browser-verified |
| `py-requests` | APIs with requests | 5 | Eligible source; not individually browser-verified |
| `py-automation` | Automating Boring Tasks | 5 | Eligible source; not individually browser-verified |
| `py-scraping` | Web Scraping | 5 | Eligible source; not individually browser-verified |
| `py-pandas-intro` | Pandas Basics | 5 | Eligible source; not individually browser-verified |
| `py-numpy-intro` | NumPy Basics | 5 | Eligible source; not individually browser-verified |
| `py-matplotlib` | Charts with Matplotlib | 5 | Eligible source; not individually browser-verified |
| `py-flask` | Flask Web App | 5 | Eligible source; not individually browser-verified |
| `py-fastapi` | FastAPI Services | 5 | Eligible source; not individually browser-verified |
| `py-sqlite` | Python + SQL | 5 | Eligible source; not individually browser-verified |
| `py-async` | Async & await | 5 | Eligible source; not individually browser-verified |
| `py-packaging` | Packaging & Deploy | 5 | Eligible source; not individually browser-verified |
| `py-capstone` | Capstone: Build a Tool | 5 | Eligible source; not individually browser-verified |

### JavaScript & Modern Web (`javascript-web`)

| Lesson ID | Title | Eligible questions | Status |
|---|---|---:|---|
| `js-what-is-js` | What Is JavaScript? | 5 | Eligible source; not individually browser-verified |
| `js-devtools` | Browser DevTools | 5 | Eligible source; not individually browser-verified |
| `jsweb-variables` | let, const, var | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `js-types` | JS Data Types | 5 | Eligible source; not individually browser-verified |
| `jsweb-operators` | Operators | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `js-conditionals` | If / Else & Switch | 5 | Eligible source; not individually browser-verified |
| `js-loops` | Loops | 5 | Eligible source; not individually browser-verified |
| `jsweb-functions` | Functions | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `js-arrow` | Arrow Functions | 5 | Eligible source; not individually browser-verified |
| `jsweb-arrays` | Arrays | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `js-array-methods` | map, filter, reduce | 5 | Eligible source; not individually browser-verified |
| `jsweb-objects` | Objects | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `js-destructuring` | Destructuring & Spread | 5 | Eligible source; not individually browser-verified |
| `js-dom` | The DOM | 5 | Eligible source; not individually browser-verified |
| `jsweb-events` | Events | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `js-forms` | Forms & Validation | 5 | Eligible source; not individually browser-verified |
| `js-fetch` | fetch & APIs | 5 | Eligible source; not individually browser-verified |
| `js-promises` | Promises & async/await | 5 | Eligible source; not individually browser-verified |
| `js-errors` | Error Handling | 5 | Eligible source; not individually browser-verified |
| `js-storage` | localStorage & Cookies | 5 | Eligible source; not individually browser-verified |
| `js-modules` | ES Modules | 5 | Eligible source; not individually browser-verified |
| `js-classes` | Classes in JS | 5 | Eligible source; not individually browser-verified |
| `js-closures` | Closures | 5 | Eligible source; not individually browser-verified |
| `js-this` | The 'this' Keyword | 5 | Eligible source; not individually browser-verified |
| `js-eventloop` | The Event Loop | 5 | Eligible source; not individually browser-verified |
| `js-typescript` | TypeScript Basics | 5 | Eligible source; not individually browser-verified |
| `js-npm` | npm & package.json | 5 | Eligible source; not individually browser-verified |
| `js-git-workflow` | Git for Web Devs | 5 | Eligible source; not individually browser-verified |
| `js-react-intro` | React: Components | 5 | Eligible source; not individually browser-verified |
| `js-react-state` | React: State & Props | 5 | Eligible source; not individually browser-verified |
| `js-react-effects` | React: useEffect | 5 | Eligible source; not individually browser-verified |
| `js-react-router` | Routing | 5 | Eligible source; not individually browser-verified |
| `js-react-forms` | React Forms | 5 | Eligible source; not individually browser-verified |
| `js-tailwind` | Styling with Tailwind | 5 | Eligible source; not individually browser-verified |
| `js-responsive` | Responsive Design | 5 | Eligible source; not individually browser-verified |
| `js-accessibility` | Accessibility (a11y) | 5 | Eligible source; not individually browser-verified |
| `js-node` | Node.js Basics | 5 | Eligible source; not individually browser-verified |
| `js-express` | Express APIs | 5 | Eligible source; not individually browser-verified |
| `js-auth` | Auth & Sessions | 5 | Eligible source; not individually browser-verified |
| `js-database` | Connecting a Database | 6 | Eligible source; not individually browser-verified |
| `js-testing` | Testing with Vitest | 5 | Eligible source; not individually browser-verified |
| `js-perf` | Performance & Core Web Vitals | 5 | Eligible source; not individually browser-verified |
| `js-security` | Web Security | 5 | Eligible source; not individually browser-verified |
| `js-deploy` | Deploying a Site | 5 | Eligible source; not individually browser-verified |
| `js-pwa` | Progressive Web Apps | 5 | Eligible source; not individually browser-verified |
| `js-capstone` | Capstone: Full-Stack App | 5 | Eligible source; not individually browser-verified |

### AI Builder: GPTs, Bots & Agents (`ai-builder`)

| Lesson ID | Title | Eligible questions | Status |
|---|---|---:|---|
| `aib-what-is-ai` | What Is AI, Really? | 5 | Eligible source; not individually browser-verified |
| `aib-ml-vs-ai` | AI vs ML vs Deep Learning | 5 | Eligible source; not individually browser-verified |
| `aib-how-llms-work` | How LLMs Work | 5 | Eligible source; not individually browser-verified |
| `aib-prompting-basics` | Prompting Basics | 5 | Eligible source; not individually browser-verified |
| `aib-prompt-patterns` | Prompt Patterns | 5 | Eligible source; not individually browser-verified |
| `aib-system-prompts` | System Prompts | 5 | Eligible source; not individually browser-verified |
| `aib-build-a-gpt` | Build Your First Custom GPT | 5 | Eligible source; not individually browser-verified |
| `aib-gpt-knowledge` | Give a GPT Knowledge | 5 | Eligible source; not individually browser-verified |
| `aib-gpt-actions` | GPT Actions & Tools | 5 | Eligible source; not individually browser-verified |
| `aib-chatbot-design` | Designing a Chatbot | 5 | Eligible source; not individually browser-verified |
| `aib-chatbot-deploy` | Deploy a Chatbot | 5 | Eligible source; not individually browser-verified |
| `aib-api-basics` | Calling an AI API | 5 | Eligible source; not individually browser-verified |
| `aib-streaming` | Streaming Responses | 5 | Eligible source; not individually browser-verified |
| `aib-embeddings` | Embeddings Explained | 5 | Eligible source; not individually browser-verified |
| `aib-vector-db` | Vector Databases | 5 | Eligible source; not individually browser-verified |
| `aib-rag` | RAG: Retrieval Augmented Generation | 6 | Eligible source; not individually browser-verified |
| `aib-chunking` | Chunking & Context Windows | 5 | Eligible source; not individually browser-verified |
| `aib-agents` | AI Agents | 5 | Eligible source; not individually browser-verified |
| `aib-tool-calling` | Tool / Function Calling | 5 | Eligible source; not individually browser-verified |
| `aib-multi-agent` | Multi-Agent Systems | 5 | Eligible source; not individually browser-verified |
| `aib-workflow-automation` | AI Workflow Automation | 5 | Eligible source; not individually browser-verified |
| `aib-fine-tuning` | Fine-Tuning | 5 | Eligible source; not individually browser-verified |
| `aib-evaluation` | Evaluating AI Outputs | 5 | Eligible source; not individually browser-verified |
| `aib-hallucinations` | Hallucinations | 5 | Eligible source; not individually browser-verified |
| `aib-ai-auditing` | AI Auditing | 5 | Eligible source; not individually browser-verified |
| `aib-ai-monitoring` | AI Monitoring in Production | 5 | Eligible source; not individually browser-verified |
| `aib-guardrails` | Guardrails & Safety | 5 | Eligible source; not individually browser-verified |
| `aib-prompt-injection` | Prompt Injection Defence | 5 | Eligible source; not individually browser-verified |
| `aib-bias-fairness` | Bias & Fairness Testing | 5 | Eligible source; not individually browser-verified |
| `aib-explainability` | Explainability | 5 | Eligible source; not individually browser-verified |
| `aib-governance` | AI Governance & EU AI Act | 5 | Eligible source; not individually browser-verified |
| `aib-privacy` | Data Privacy for AI | 5 | Eligible source; not individually browser-verified |
| `aib-cost` | Cost & Token Optimisation | 5 | Eligible source; not individually browser-verified |
| `aib-image-gen` | Image Generation | 5 | Eligible source; not individually browser-verified |
| `aib-speech` | Speech & Voice AI | 5 | Eligible source; not individually browser-verified |
| `aib-vision` | Vision Models | 5 | Eligible source; not individually browser-verified |
| `aib-local-models` | Running Local Models | 5 | Eligible source; not individually browser-verified |
| `aib-mlops` | MLOps Basics | 5 | Eligible source; not individually browser-verified |
| `aib-ai-product` | Shipping an AI Product | 5 | Eligible source; not individually browser-verified |
| `aib-capstone` | Capstone: Build an AI Assistant | 5 | Eligible source; not individually browser-verified |

### Digital Marketing & SEO (`digital-marketing`)

| Lesson ID | Title | Eligible questions | Status |
|---|---|---:|---|
| `dm-what-is-marketing` | What Is Digital Marketing? | 5 | Eligible source; not individually browser-verified |
| `dm-customer-journey` | The Customer Journey | 5 | Eligible source; not individually browser-verified |
| `dm-personas` | Audience Personas | 5 | Eligible source; not individually browser-verified |
| `dm-seo-basics` | SEO Basics | 5 | Eligible source; not individually browser-verified |
| `dm-keyword-research` | Keyword Research | 5 | Eligible source; not individually browser-verified |
| `dm-search-intent` | Search Intent | 6 | Eligible source; not individually browser-verified |
| `dm-onpage-seo` | On-Page SEO | 5 | Eligible source; not individually browser-verified |
| `dm-technical-seo` | Technical SEO | 5 | Eligible source; not individually browser-verified |
| `dm-schema` | Structured Data & Schema | 5 | Eligible source; not individually browser-verified |
| `dm-offpage-seo` | Off-Page SEO & Backlinks | 5 | Eligible source; not individually browser-verified |
| `dm-local-seo` | Local SEO | 5 | Eligible source; not individually browser-verified |
| `dm-content-strategy` | Content Strategy | 5 | Eligible source; not individually browser-verified |
| `dm-copywriting` | Copywriting That Converts | 5 | Eligible source; not individually browser-verified |
| `dm-blogging` | Blogging & Topical Authority | 5 | Eligible source; not individually browser-verified |
| `dm-search-console` | Google Search Console | 5 | Eligible source; not individually browser-verified |
| `dm-analytics` | Google Analytics 4 | 5 | Eligible source; not individually browser-verified |
| `dm-tag-manager` | Google Tag Manager | 5 | Eligible source; not individually browser-verified |
| `dm-google-ads` | Google Ads | 5 | Eligible source; not individually browser-verified |
| `dm-meta-ads` | Meta & Social Ads | 5 | Eligible source; not individually browser-verified |
| `dm-social-strategy` | Social Media Strategy | 5 | Eligible source; not individually browser-verified |
| `dm-short-video` | Short-Form Video | 5 | Eligible source; not individually browser-verified |
| `dm-email` | Email Marketing | 5 | Eligible source; not individually browser-verified |
| `dm-crm-funnels` | Funnels & CRM | 5 | Eligible source; not individually browser-verified |
| `dm-cro` | Conversion Rate Optimisation | 5 | Eligible source; not individually browser-verified |
| `dm-landing-pages` | Landing Pages | 5 | Eligible source; not individually browser-verified |
| `dm-ecommerce` | E-commerce Marketing | 5 | Eligible source; not individually browser-verified |
| `dm-affiliate` | Affiliate & Influencer | 5 | Eligible source; not individually browser-verified |
| `dm-brand` | Brand & Positioning | 5 | Eligible source; not individually browser-verified |
| `dm-ai-marketing` | AI in Marketing | 5 | Eligible source; not individually browser-verified |
| `dm-aeo` | AI Search & AEO | 5 | Eligible source; not individually browser-verified |
| `dm-reporting` | Reporting & Attribution | 5 | Eligible source; not individually browser-verified |
| `dm-budgeting` | Budgets & ROI | 5 | Eligible source; not individually browser-verified |
| `dm-capstone` | Capstone: Growth Plan | 5 | Eligible source; not individually browser-verified |

### Animation & Motion Design (`animation-motion`)

| Lesson ID | Title | Eligible questions | Status |
|---|---|---:|---|
| `an-what-is-animation` | What Is Animation? | 5 | Eligible source; not individually browser-verified |
| `an-principles` | 12 Principles of Animation | 5 | Eligible source; not individually browser-verified |
| `an-timing-spacing` | Timing & Spacing | 5 | Eligible source; not individually browser-verified |
| `an-easing` | Easing Curves | 5 | Eligible source; not individually browser-verified |
| `an-storyboard` | Storyboarding | 5 | Eligible source; not individually browser-verified |
| `an-css-transitions` | CSS Transitions | 5 | Eligible source; not individually browser-verified |
| `an-css-keyframes` | CSS Keyframes | 5 | Eligible source; not individually browser-verified |
| `an-css-transforms` | Transforms | 5 | Eligible source; not individually browser-verified |
| `an-performance` | Animation Performance | 5 | Eligible source; not individually browser-verified |
| `an-svg` | SVG Animation | 5 | Eligible source; not individually browser-verified |
| `an-lottie` | Lottie & After Effects | 5 | Eligible source; not individually browser-verified |
| `an-framer-motion` | Framer Motion | 5 | Eligible source; not individually browser-verified |
| `an-scroll` | Scroll-Driven Animation | 5 | Eligible source; not individually browser-verified |
| `an-microinteractions` | Micro-interactions | 5 | Eligible source; not individually browser-verified |
| `an-canvas` | Canvas Basics | 5 | Eligible source; not individually browser-verified |
| `an-game-loop` | The Animation Loop | 5 | Eligible source; not individually browser-verified |
| `an-sprites` | Sprite Sheets | 5 | Eligible source; not individually browser-verified |
| `an-physics` | Motion & Physics | 5 | Eligible source; not individually browser-verified |
| `an-particles` | Particle Effects | 5 | Eligible source; not individually browser-verified |
| `an-3d-basics` | 3D Basics | 5 | Eligible source; not individually browser-verified |
| `an-threejs` | Three.js Intro | 5 | Eligible source; not individually browser-verified |
| `an-blender` | Blender Fundamentals | 5 | Eligible source; not individually browser-verified |
| `an-rigging` | Rigging & Skeletons | 5 | Eligible source; not individually browser-verified |
| `an-motion-graphics` | Motion Graphics | 5 | Eligible source; not individually browser-verified |
| `an-video-editing` | Video Editing Basics | 5 | Eligible source; not individually browser-verified |
| `an-ai-animation` | AI-Assisted Animation | 5 | Eligible source; not individually browser-verified |
| `an-ux-motion` | Motion in UX | 5 | Eligible source; not individually browser-verified |
| `an-accessibility` | Reduced Motion & Accessibility | 5 | Eligible source; not individually browser-verified |
| `an-capstone` | Capstone: Animated Landing Page | 5 | Eligible source; not individually browser-verified |

### Professional Software & IT Tools (`software-tools`)

| Lesson ID | Title | Eligible questions | Status |
|---|---|---:|---|
| `st-computer-basics` | How a Computer Works | 5 | Eligible source; not individually browser-verified |
| `st-build-pc` | Building a PC | 5 | Eligible source; not individually browser-verified |
| `st-os-install` | Installing an OS | 5 | Eligible source; not individually browser-verified |
| `st-file-systems` | Files & Folders Mastery | 5 | Eligible source; not individually browser-verified |
| `st-command-line` | The Command Line | 5 | Eligible source; not individually browser-verified |
| `st-vscode` | Visual Studio Code | 5 | Eligible source; not individually browser-verified |
| `st-visual-studio` | Visual Studio & .NET | 5 | Eligible source; not individually browser-verified |
| `st-git-github` | Git & GitHub | 5 | Eligible source; not individually browser-verified |
| `st-github-actions` | GitHub Actions | 5 | Eligible source; not individually browser-verified |
| `st-jira` | Jira & Issue Tracking | 5 | Eligible source; not individually browser-verified |
| `st-confluence` | Documentation Tools | 5 | Eligible source; not individually browser-verified |
| `st-excel-core` | Excel Core Skills | 5 | Eligible source; not individually browser-verified |
| `st-excel-advanced` | Excel Advanced | 6 | Eligible source; not individually browser-verified |
| `st-excel-macros` | Excel Macros & VBA | 5 | Eligible source; not individually browser-verified |
| `st-powerbi` | Power BI | 5 | Eligible source; not individually browser-verified |
| `st-tableau` | Tableau | 5 | Eligible source; not individually browser-verified |
| `st-word-ppt` | Word & PowerPoint Pro | 5 | Eligible source; not individually browser-verified |
| `st-sap-intro` | SAP Fundamentals | 5 | Eligible source; not individually browser-verified |
| `st-sap-hana` | SAP HANA | 5 | Eligible source; not individually browser-verified |
| `st-sage` | Sage Accounting | 5 | Eligible source; not individually browser-verified |
| `st-erp-workflow` | ERP End-to-End | 5 | Eligible source; not individually browser-verified |
| `st-crm-tools` | CRM Tools | 5 | Eligible source; not individually browser-verified |
| `st-sql-tools` | SQL Clients & Databases | 6 | Eligible source; not individually browser-verified |
| `st-networking-basics` | Networking Basics | 5 | Eligible source; not individually browser-verified |
| `st-cisco-ios` | Cisco IOS Basics | 5 | Eligible source; not individually browser-verified |
| `st-cisco-switching` | Switching & VLANs | 5 | Eligible source; not individually browser-verified |
| `st-cisco-routing` | Routing Fundamentals | 5 | Eligible source; not individually browser-verified |
| `st-packet-tracer` | Cisco Packet Tracer | 5 | Eligible source; not individually browser-verified |
| `st-legacy-integration` | Integrating Legacy Systems | 5 | Eligible source; not individually browser-verified |
| `st-virtualisation` | Virtual Machines | 5 | Eligible source; not individually browser-verified |
| `st-docker-tools` | Docker Desktop | 5 | Eligible source; not individually browser-verified |
| `st-cloud-consoles` | AWS & Azure Consoles | 5 | Eligible source; not individually browser-verified |
| `st-hosting-panels` | Hosting, cPanel & WHMCS | 5 | Eligible source; not individually browser-verified |
| `st-vps` | VPS Administration | 5 | Eligible source; not individually browser-verified |
| `st-monitoring` | Monitoring & Logging | 5 | Eligible source; not individually browser-verified |
| `st-helpdesk` | IT Support & Ticketing | 5 | Eligible source; not individually browser-verified |
| `st-security-tools` | Security Tooling | 5 | Eligible source; not individually browser-verified |
| `st-backup` | Backups & Recovery | 5 | Eligible source; not individually browser-verified |
| `st-capstone` | Capstone: Build & Wire a System | 5 | Eligible source; not individually browser-verified |

### Project Delivery: Agile, Scrum & Waterfall (`project-delivery`)

| Lesson ID | Title | Eligible questions | Status |
|---|---|---:|---|
| `pd-what-is-project` | What Is a Project? | 5 | Eligible source; not individually browser-verified |
| `pd-lifecycle` | The Project Lifecycle | 5 | Eligible source; not individually browser-verified |
| `pd-waterfall` | Waterfall | 5 | Eligible source; not individually browser-verified |
| `pd-v-model` | V-Model | 5 | Eligible source; not individually browser-verified |
| `pd-agile-manifesto` | The Agile Manifesto | 5 | Eligible source; not individually browser-verified |
| `pd-scrum-roles` | Scrum Roles | 5 | Eligible source; not individually browser-verified |
| `pd-scrum-events` | Scrum Events | 5 | Eligible source; not individually browser-verified |
| `pd-scrum-artifacts` | Scrum Artifacts | 5 | Eligible source; not individually browser-verified |
| `pd-user-stories` | User Stories | 5 | Eligible source; not individually browser-verified |
| `pd-estimation` | Estimation & Story Points | 5 | Eligible source; not individually browser-verified |
| `pd-kanban` | Kanban | 5 | Eligible source; not individually browser-verified |
| `pd-lean` | Lean & Waste | 5 | Eligible source; not individually browser-verified |
| `pd-safe` | Scaling Agile (SAFe/LeSS) | 5 | Eligible source; not individually browser-verified |
| `pd-prince2` | PRINCE2 | 5 | Eligible source; not individually browser-verified |
| `pd-pmbok` | PMI / PMBOK | 5 | Eligible source; not individually browser-verified |
| `pd-requirements` | Requirements Gathering | 5 | Eligible source; not individually browser-verified |
| `pd-stakeholders` | Stakeholder Management | 5 | Eligible source; not individually browser-verified |
| `pd-risk` | Risk Management | 5 | Eligible source; not individually browser-verified |
| `pd-change` | Change Control | 5 | Eligible source; not individually browser-verified |
| `pd-gantt` | Gantt & Critical Path | 5 | Eligible source; not individually browser-verified |
| `pd-budgeting` | Cost & Budget | 5 | Eligible source; not individually browser-verified |
| `pd-quality` | Quality Management | 5 | Eligible source; not individually browser-verified |
| `pd-devops-culture` | DevOps Culture | 5 | Eligible source; not individually browser-verified |
| `pd-itil` | ITIL & Service Management | 5 | Eligible source; not individually browser-verified |
| `pd-tools` | Delivery Tooling | 5 | Eligible source; not individually browser-verified |
| `pd-metrics` | Delivery Metrics | 5 | Eligible source; not individually browser-verified |
| `pd-retros` | Running Great Retrospectives | 5 | Eligible source; not individually browser-verified |
| `pd-business-case` | Business Case & ROI | 5 | Eligible source; not individually browser-verified |
| `pd-capstone` | Capstone: Run a Project | 5 | Eligible source; not individually browser-verified |

### Level 5 Computing Degree Core (2026/27) (`degree-computing-core`)

| Lesson ID | Title | Eligible questions | Status |
|---|---|---:|---|
| `deg-zero-computing` | Start Here: What Computing Is | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `deg-study-loop` | How to Learn Computing Automatically | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dcn-network-story` | Data Communications: The Big Picture | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dcn-bits-signals` | Bits, Bytes & Signals | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dcn-bandwidth-latency` | Bandwidth, Latency & Throughput | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dcn-osi` | OSI Model from Zero | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dcn-tcpip` | TCP/IP Model | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dcn-ethernet` | Ethernet & Frames | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dcn-arp` | ARP & Neighbour Discovery | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dcn-ipv4` | IPv4 Addressing | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dcn-subnetting` | Subnetting Mastery | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dcn-ipv6` | IPv6 | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dcn-switching` | Switches & CAM Tables | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dcn-vlans` | VLANs & Trunks | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dcn-stp` | Spanning Tree | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dcn-routing` | Routing Fundamentals | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dcn-static-ospf` | Static Routing & OSPF | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dcn-dhcp-dns` | DHCP & DNS | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dcn-nat` | NAT & PAT | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dcn-wireless` | Wi‑Fi & Wireless Networks | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dcn-wan-vpn` | WANs, VPNs & Remote Access | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dcn-qos` | QoS & Traffic Engineering | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dcn-packets` | Packet Analysis with Wireshark | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dcn-sdn-cloud` | SDN & Cloud Networking | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dcn-design` | Network Design & Resilience | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dcn-research` | Professor Lab: Network Research | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dcn-capstone` | Capstone: Design a Campus Network | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `issm-intro` | CN5003: Information Systems, Strategy & Management | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `issm-processes` | Business Processes & Information Flow | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `issm-value-chain` | Value Chains & Competitive Advantage | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `issm-strategy` | Business–IT Strategic Alignment | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `issm-porter` | Porter, SWOT, PESTLE & Five Forces | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `issm-enterprise-architecture` | Enterprise Architecture | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `issm-erp-crm` | ERP, CRM & Enterprise Platforms | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `issm-data-governance` | Data Governance & Information Quality | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `issm-cloud-sourcing` | Cloud, Outsourcing & Vendor Strategy | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `issm-digital-transformation` | Digital Transformation | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `issm-governance-risk` | IT Governance, Risk & Controls | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `issm-business-case` | Business Cases & Benefits Realisation | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `issm-change` | Organisational Change & Adoption | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `issm-ethics-sustainability` | Ethics, Sustainability & Responsible Tech | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `issm-research` | Professor Lab: IS Strategy Research | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `issm-capstone` | Capstone: Board-Level IS Strategy | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `mwpf-intro` | CN5033: Mental Wealth & Professional Fitness | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `mwpf-skills-audit` | Skills Audit & Gap Analysis | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `mwpf-goals` | Career Goals & Development Plan | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `mwpf-cv` | CV & Application Evidence | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `mwpf-linkedin` | LinkedIn & Professional Presence | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `mwpf-github` | GitHub & Technical Portfolio | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `mwpf-teamwork` | Teamwork & Conflict | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `mwpf-leadership` | Leadership & Influence | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `mwpf-presenting` | Technical Presentations | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `mwpf-interviews` | Technical & Behavioural Interviews | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `mwpf-reflection` | Reflective Practice | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `mwpf-ethics` | Professional Ethics & Codes | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `mwpf-research` | Professor Lab: Professional Practice Research | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `mwpf-capstone` | Capstone: Evidence Portfolio & Career Plan | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dbs-intro` | CN5000: Database Systems | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dbs-relational` | Relational Model | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dbs-erd` | Entity Relationship Modelling | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dbs-normalisation` | Normalisation 1NF–3NF/BCNF | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dbs-ddl` | SQL DDL | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dbs-crud` | SQL CRUD | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dbs-filter-sort` | Filtering, Sorting & Functions | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dbs-joins` | SQL Joins | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dbs-grouping` | Aggregation & GROUP BY | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dbs-subqueries-cte` | Subqueries & CTEs | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dbs-constraints` | Keys, Constraints & Integrity | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dbs-indexing` | Indexes & Query Plans | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dbs-transactions` | Transactions & ACID | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dbs-views-procs` | Views, Procedures & Triggers | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dbs-security` | Database Security | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dbs-backup` | Backup, Recovery & High Availability | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dbs-nosql` | NoSQL Models | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dbs-warehouse` | Warehousing & Dimensional Models | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dbs-distributed` | Distributed Databases & CAP | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dbs-optimisation` | Advanced SQL & Optimisation | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dbs-research` | Professor Lab: Database Research | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `dbs-capstone` | Capstone: Production Database Design | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `sysa-intro` | CN5008: Systems Administration | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `sysa-os` | Operating System Foundations | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `sysa-linux-cli` | Linux Command Line | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `sysa-windows` | Windows Administration | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `sysa-users` | Users, Groups & Permissions | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `sysa-processes` | Processes, Services & Scheduling | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `sysa-storage` | Storage & Filesystems | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `sysa-networking` | Host Networking | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `sysa-remote` | SSH, RDP & Secure Remote Admin | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `sysa-shells` | Bash & PowerShell Automation | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `sysa-ad` | Directory Services & Active Directory | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `sysa-virtualisation` | Virtualisation | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `sysa-containers` | Containers & Images | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `sysa-patching` | Patching & Configuration Management | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `sysa-monitoring` | Logs, Metrics & Monitoring | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `sysa-backup-dr` | Backup & Disaster Recovery | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `sysa-hardening` | System Hardening | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `sysa-cloud` | Cloud Systems Administration | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `sysa-iac` | Infrastructure as Code | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `sysa-research` | Professor Lab: Systems Research | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `sysa-capstone` | Capstone: Operate a Secure Service | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cys-intro` | CN5010: Cyber Security | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cys-threat-risk` | Threat, Vulnerability & Risk | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cys-attack-surface` | Attack Surface & Threat Modelling | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cys-auth` | Authentication & Authorisation | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cys-crypto` | Cryptography Foundations | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cys-pki` | PKI, Certificates & TLS | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cys-network` | Network Security | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cys-web` | Web Security & OWASP | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cys-malware` | Malware & Endpoint Defence | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cys-social` | Social Engineering | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cys-vuln` | Vulnerability Management | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cys-siem` | Logging, SIEM & Detection | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cys-ir` | Incident Response | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cys-forensics` | Digital Forensics | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cys-pentest` | Penetration Testing Methodology | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cys-cloud` | Cloud & Identity Security | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cys-zero-trust` | Zero Trust | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cys-governance` | NIST, ISO 27001 & Governance | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cys-risk` | Security Risk Assessment | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cys-sdlc` | Secure SDLC & DevSecOps | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cys-research` | Professor Lab: Security Research | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cys-capstone` | Capstone: Defend an Organisation | 0 | No eligible subject-specific quiz; generic/invalid source excluded |

### CAD & BIM: Digital Design & Construction (`cad-bim`)

| Lesson ID | Title | Eligible questions | Status |
|---|---|---:|---|
| `cadbim-zero` | Start Here: Drawing, Models & Buildings | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cadbim-learning-loop` | How to Master CAD/BIM | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cad-what` | What Is CAD? | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cad-units` | Units, Scale & Accuracy | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cad-coordinates` | Coordinates & Axes | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cad-lines` | Lines, Polylines & Curves | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cad-snaps` | Object Snaps & Tracking | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cad-layers` | Layers & Properties | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cad-edit` | Modify Tools | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cad-blocks` | Blocks, Attributes & Libraries | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cad-text-dim` | Text, Leaders & Dimensions | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cad-hatch` | Hatches, Fills & Lineweights | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cad-layouts` | Layouts, Viewports & Plotting | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cad-standards` | CAD Standards & BS/ISO Conventions | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cad-xrefs` | External References | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cad-2d` | 2D Technical Drawing | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cad-3d` | 3D Solids & Surfaces | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cad-parametric` | Parametric Constraints | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cad-files` | DWG, DXF, DGN & Exchange | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cad-qc` | CAD QA/QC | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cad-automation` | CAD Automation | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `cad-capstone` | CAD Capstone: Issue a Drawing Pack | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `bim-what` | What Is BIM? | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `bim-maturity` | BIM Maturity & Information Management | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `bim-iso19650` | ISO 19650 from Zero | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `bim-cde` | Common Data Environment | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `bim-oirm-eir` | OIR/AIR/PIR/EIR Information Requirements | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `bim-bep` | BIM Execution Planning | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `bim-lod-loi` | Level of Information Need | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `bim-revit` | Revit Interface & Model Logic | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `bim-families` | Revit Families | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `bim-parameters` | Parameters, Schedules & Data | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `bim-views-sheets` | Views, Templates & Sheets | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `bim-coordinates` | Shared Coordinates & Georeferencing | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `bim-links` | Linking & Federation | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `bim-clash` | Clash Detection | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `bim-navisworks` | Navisworks Coordination | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `bim-ifc` | IFC & openBIM | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `bim-cobie` | COBie & Asset Information | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `bim-quantity` | Quantification & Take-off | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `bim-4d` | 4D BIM | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `bim-5d` | 5D BIM | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `bim-6d` | 6D / Asset & Sustainability BIM | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `bim-mep` | MEP BIM | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `bim-structural` | Structural BIM | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `bim-scan` | Laser Scan & Point Clouds | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `bim-digital-twin` | Digital Twins | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `bim-dynamo` | Dynamo & Visual Automation | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `bim-api` | BIM APIs & Computational Design | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `bim-generative` | Generative & Computational Design | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `bim-collab` | BIM Collaboration & Issue Management | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `bim-security` | Security-Minded BIM | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `bim-qa` | BIM QA/QC & Model Auditing | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `bim-interoperability` | Interoperability Engineering | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `bim-research` | Professor Lab: BIM Research | 0 | No eligible subject-specific quiz; generic/invalid source excluded |
| `bim-capstone` | BIM Capstone: Federated Project Delivery | 0 | No eligible subject-specific quiz; generic/invalid source excluded |

