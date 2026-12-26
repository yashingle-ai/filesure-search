# Company Search Assignment Explanation

> Conversation link : https://chatgpt.com/c/6b2b966f-d358-83ec-bb58-8f37a3f8f6b5
> Model : GPT 6.3 astra wm
> Created : Dec 23, 2026, 3:07 PM
> Updated : Dec 26, 2026, 8:09 PM
> Messages : 25

## You — Dec 23, 2026, 3:10 PM

I have received this assignment from FileSure as part of my internship selection process.

first go through the complete assignment and explain to me what exactly I have to build. I want to understand the problem properly before starting anything.

explain what the company expects, what features I need to implement, how the search should work and what things I need to take care of.

also tell me what the hiring team will mainly look at while evaluating this project. this is the project detail description "

# Company search

Thank you for applying to FileSure. This is your take-home project: one task, about 3 hours.

FileSure (filesure.in) holds the official records of every Indian company and LLP: master data, directors, financials, filings and the original MCA documents. A small team builds it with the best AI tools available.

**Use AI. We expect it.** Claude, ChatGPT, Cursor, Copilot, anything you like. We are not testing whether you can work without AI. We are testing how well you work with it: how you prompt it, how you check it, and what you make with it.

There is one task. It takes about 3 hours. Send everything from the [Send your work](https://careers.filesure.in/project/send) tab by **Saturday, 26 December at 11:59 pm India time**.

## The task: build a company search

People rarely type a company’s name the way it’s registered. Build a search page over our list of 600 made-up companies that finds the right one anyway. It should:

- Find companies by name, old name or company number, even with a spelling mistake
- Show enough to tell two similar companies apart
- Filter by state and status
- Make it clear when nothing matches, and what to try next

[**Download the company list (CSV)**](https://careers.filesure.in/public/data/companies.csv)

Then put the page online on any free host (GitHub Pages, Vercel, Netlify, …).

**Design counts as much as the code.** Design it as if it were going live on filesure.in tomorrow, for CAs, lawyers and business owners. We will judge:

- How clear and pleasant it is to use, the first time, with no instructions
- Layout, typography, spacing and colour
- How it looks and works on a phone as well as on a laptop
- What it shows when the input is empty, wrong, or very long

## What to send

1. **Live link to the page.** It must open for anyone, without signing in.
2. **Code repository.** A public GitHub link, with all your code pushed.
3. **Your full AI chats.** Every conversation you had with AI for this task, unedited. We read them to see how you prompt. For Claude.ai or ChatGPT, share links to the chats. For Claude Code, Cursor or another editor, export the chat history, put the files in your repository and link to that folder.
4. **A video, 10 minutes or less,** with your screen, face and voice. Show the page working, explain one design decision you are proud of, walk through the code, and show at least one place the AI got something wrong and how you caught it.

**Without the AI chats and the video, the project is not reviewed.**

## The next round: live, with your AI tools

If we shortlist you, we meet for 30 minutes on a video call. You share your screen, and we ask you to change something in your own page, live, using whatever AI tools you like, while you talk us through it.

## What we look at

- **Does it work?** We’ll search for misspelt names, old names and near-twins.
- **Is it well designed?** Would a first-time visitor understand it and enjoy it?
- **How do you prompt?** Clear asks, good context, steering the AI when it goes wrong, not just accepting its first answer.
- **Do you understand what you built?** Can you explain it simply?

" and the features in the .csv file is this :- company_number,name,old_name,state,incorporated,status,paid_up_capital_inr\
U63241UP2023PTC100000,Chandika Textiles Private Limited,,Uttar Pradesh,2023-07-22,Strike Off,14200000\
U26441RJ1988PLC100137,Bluepeak Infra India Limited,,Rajasthan,1988-03-18,Active,1500000

## ChatGPT — Dec 23, 2026, 3:10 PM

I’ll read the brief against the linked CSV, then separate FileSure’s requirements from my recommendations and walk through how a search should behave. I’ll keep this at the planning stage.

## ChatGPT — Dec 23, 2026, 3:10 PM

Saurabh, I have gone through the complete assignment and also examined the **actual CSV file containing all 600 companies** provided by FileSure.

There are some interesting things hidden in the dataset that make this assignment more challenging than it initially appears.

Before starting development, let's understand the problem from the company's perspective, what functionality they expect, and how you can approach this assignment to improve your chances of getting shortlisted.

# 1. What exactly do you have to build?

You have to build a **smart, typo-tolerant company search web application** that allows users to find companies even when they don't remember their exact registered names.

Imagine a CA, lawyer or business owner visiting FileSure to find information about a company.

They might remember:

- Only part of the company name.
- An incorrect spelling of the company name.
- The company's previous name.
- The company's registration number (CIN).
- The state where the company is registered.

Your application should help them find the correct company with minimum effort.

### A real-world example

Suppose the registered company name is:

**Chandika Textiles Private Limited**

A user might search for:

| User searches | Expected behaviour |
|---|---|
| `Chandika Textiles Private Limited` | Exact match |
| `Chandika` | Partial name match |
| `Chandika Textiles` | Relevant companies |
| `Chandka Textiles` | Handle missing letter |
| `Chandika Textils` | Handle spelling mistake |
| `CHANDIKA TEXTILES` | Ignore case differences |
| `Chandika Textiles Pvt Ltd` | Understand abbreviations |
| `U63241UP2023PTC100000` | Find the specific company |
| `  Chandika   Textiles  ` | Handle unnecessary spaces |

The user should be able to find the relevant company in all these situations.

**This is the central problem you are solving.**

# 2. Understanding the CSV dataset

I examined the complete [companies.csv](https://careers.filesure.in/public/data/companies.csv) file, and these are the actual statistics.

| Property | Value |
|---|---:|
| Total companies | 600 |
| Total columns | 7 |
| Unique company numbers | 600 |
| Unique current company names | 424 |
| Companies with old names | 90 |
| Companies without old names | 510 |
| Different states | 10 |
| Different company statuses | 4 |

The most important observation is that **600 companies have only 424 unique current names.**

This means multiple companies have exactly the same name. You must handle these cases carefully.

## Understanding each column

| Column | Meaning | How you should use it |
|---|---|---|
| `company_number` | Unique company identification number | Search and uniquely identify companies |
| `name` | Current registered company name | Primary search field |
| `old_name` | Previous registered name | Search and display when applicable |
| `state` | Registered state | Filtering and identification |
| `incorporated` | Date of incorporation | Help distinguish companies |
| `status` | Current company status | Filtering and status badge |
| `paid_up_capital_inr` | Paid-up capital in Indian rupees | Additional company information |

You should make meaningful use of all seven columns, although displaying every field is not explicitly mandatory.

## Company status distribution

| Status | Companies |
|---|---:|
| 🟢 Active | 339 |
| 🔵 Amalgamated | 91 |
| 🔴 Strike Off | 85 |
| 🟠 Under Liquidation | 85 |
| **Total** | **600** |

## State distribution

| State | Companies |
|---|---:|
| Uttar Pradesh | 70 |
| Delhi | 70 |
| Gujarat | 67 |
| Rajasthan | 65 |
| Karnataka | 62 |
| Maharashtra | 60 |
| West Bengal | 57 |
| Tamil Nadu | 52 |
| Kerala | 52 |
| Telangana | 45 |

Your filter options should ideally be generated dynamically from the CSV data.

# 3. The biggest hidden challenge in this assignment

FileSure has specifically mentioned that they will test **near-twins**.

After examining the dataset, I found cases where even the complete registered company name is insufficient to identify a company.

For example, the following five companies actually exist in the provided CSV.

### Manthan Logistics Private Limited

| Company number | State | Incorporated | Status |
|---|---|---|---|
| U16488TG1997PTC100685 | Telangana | 1997 | Active |
| U41667KA1994PTC104110 | Karnataka | 1994 | Active |
| U36240MH2012PTC125756 | Maharashtra | 2012 | Amalgamated |
| U10578RJ2006PTC147813 | Rajasthan | 2006 | Active |
| U98736TG2000PTC157129 | Telangana | 2000 | Active |

All five companies have exactly the same name.

Even more interestingly, two of them have the same:

- Company name
- State
- Status

A user will need the incorporation date, company number or other information to distinguish them.

This is why FileSure explicitly says:

> Show enough to tell two similar companies apart.

### What you should learn from this

- Never remove duplicate company names.
- Use `company_number` as the unique identifier.
- Display enough identifying information directly in search results.
- Allow users to compare companies without unnecessary clicks.
- Return all relevant companies, even when their names are identical.

This is likely to be one of their important evaluation scenarios.

# 4. Features you need to implement

I would divide the features into mandatory requirements and additional improvements.

## A. Mandatory features

| Feature | Requirement | Priority |
|---|---|---|
| Company name search | Search using registered names | Essential |
| Old name search | Find companies using previous names | Essential |
| Company number search | Search using CIN | Essential |
| Fuzzy search | Handle spelling mistakes | Essential |
| Partial search | Find companies using incomplete names | Highly recommended |
| State filter | Filter companies by state | Essential |
| Status filter | Filter companies by status | Essential |
| Combined filtering | Apply search and both filters together | Essential |
| Company information | Distinguish similar companies | Essential |
| Empty search state | Meaningful initial screen | Essential |
| No-results state | Explain what went wrong and suggest next steps | Essential |
| Responsive design | Work on mobile and desktop | Essential |
| Long-input handling | Handle unusually long queries gracefully | Essential |
| Deployment | Publicly accessible website | Essential |

Now let's understand how each major feature should work.

# 5. How your search functionality should work

This is the most important technical portion of the assignment.

A basic JavaScript search using only:

```javascript
company.name.includes(searchQuery)
```

will be insufficient because it cannot properly handle spelling mistakes, abbreviations and relevance ranking.

Your search should support several types of matching.

## 5.1 Exact matching

If the user enters the exact registered name or company number, the exact matches should appear first.

**Search**

`Bluepeak Infra India Limited`

**Expected first result**

Bluepeak Infra India Limited  
`U26441RJ1988PLC100137`  
Rajasthan · Active

Similar companies can appear below it.

## 5.2 Partial matching

Users may remember only a portion of the company name.

For example, searching `Bluepeak` should return relevant companies such as:

- Bluepeak Infra India Limited
- Bluepeak Trading Private Limited
- Bluepeak Chemicals Private Limited
- Bluepeak Software India Private Limited

All these companies exist in the dataset.

Users should not have to type the entire registered name.

## 5.3 Fuzzy search — spelling mistake handling

Fuzzy search means finding relevant results even when the input does not exactly match the stored text.

| Incorrect query | Intended match |
|---|---|
| `Chandka` | Chandika |
| `Blupeak` | Bluepeak |
| `Manthn` | Manthan |
| `Kaveria` | Kaveriya |
| `Logistcs` | Logistics |
| `Textils` | Textiles |

Your application should tolerate reasonable spelling mistakes.

However, it should also know when to return no results.

For example, searching `xyzabcqwerty` should not produce a collection of unrelated companies simply because fuzzy matching is enabled.

**The balance between finding relevant companies and avoiding irrelevant results is important.**

## 5.4 Old company name search

This is a particularly important feature.

Here is an actual record from the CSV.

| Field | Value |
|---|---|
| Current name | Quillon Agro India Private Limited |
| Old name | Everline Foods Pvt Ltd |
| Company number | U91543WB1991PTC100411 |
| State | West Bengal |
| Status | Active |

Suppose someone searches:

`Everline Foods`

Your application should display something like:

---

**Quillon Agro India Private Limited**　🟢 Active

Formerly known as **Everline Foods Pvt Ltd**

`U91543WB1991PTC100411`

West Bengal · Incorporated 4 Oct 1991 · ₹4.74 Cr

---

Showing the old name is extremely important here.

Otherwise, the user might wonder why they searched for Everline Foods and received Quillon Agro as a result.

This is a small design decision that can demonstrate strong product thinking.

## 5.5 Company number search

Every company in the dataset has a unique, 21-character company number.

Example:

`U63241UP2023PTC100000`

Searching this should immediately identify the correct company.

I recommend supporting:

- Full company number.
- Lowercase company number.
- Partial company number.
- Accidental surrounding spaces.
- A small typing mistake.

Be particularly careful with spelling mistakes in company numbers. If a number is only approximately matched, clearly label it as a possible match so users do not mistake it for an exact identification.

## 5.6 Search normalization

Before comparing the user's query with company records, you should clean and standardize the text.

For example:

| Original input | Normalized input |
|---|---|
| `CHANDIKA` | `chandika` |
| `  Chandika  Textiles ` | `chandika textiles` |
| `Pvt. Ltd.` | `private limited` |
| `PVT LTD` | `private limited` |
| `Private Limited` | `private limited` |
| `Foods (India)` | `foods india` |

The dataset contains variations such as `Pvt Ltd`, `Private Limited` and names containing parentheses.

Your search should account for these differences while preserving the original registered names for display.

Also, avoid completely ignoring words like `India`, `Private` and `Limited`. They may be useful for distinguishing similar companies.

## 5.7 Search result ranking

Finding matching companies is only half the problem. You also have to decide which result should appear first.

I recommend the following general ranking strategy.

| Priority | Match type |
|---|---|
| 1 | Exact company number |
| 2 | Exact registered company name |
| 3 | Exact old company name |
| 4 | Strong name or company number prefix match |
| 5 | Partial word or phrase match |
| 6 | Close spelling match |
| 7 | Weaker but still relevant match |

This ranking is my recommendation. FileSure has not prescribed a specific algorithm.

### Example

Suppose the user searches:

`Bluepeak Infra India Limited`

These companies exist in the dataset.

| Expected order | Company |
|---|---|
| 1 | Bluepeak Infra India Limited |
| 2 | Bluepeak Infra India Private Limited |
| 3 | Bluepeak Infra Private Limited |

The exact result should appear first, followed by similar alternatives.

A good search experience helps users identify the correct company quickly.

## Overall search flow

```mermaid
flowchart TD
    A[User enters search query] --> B[Normalize the input]
    B --> C[Apply state and status filters]
    C --> D{Is the query empty?}
    D -->|Yes| E[Show eligible companies]
    D -->|No| F[Check name, old name and company number]
    F --> G[Calculate exact, partial and fuzzy matches]
    G --> H[Remove irrelevant matches]
    H --> I[Rank results by relevance]
    I --> J{Any results?}
    J -->|Yes| K[Display matching companies]
    J -->|No| L[Show helpful suggestions]
```

# 6. How the filters should work

You need two filters.

### State filter

The user should be able to select any of the 10 states available in the CSV, with an **All states** option.

### Status filter

The options should include:

- All statuses
- Active
- Strike Off
- Amalgamated
- Under Liquidation

### Combined filtering

The search and filters should work together.

For example:

| Search | State | Status | Expected result |
|---|---|---|---|
| Empty | All | All | All 600 companies |
| Empty | Delhi | All | 70 companies |
| Empty | All | Active | 339 companies |
| Manthan Logistics Private Limited | Telangana | Active | Both exact-name Telangana companies |
| Bluepeak | Rajasthan | Active | Matching active companies in Rajasthan |

Additional useful behaviour would include:

- A clear filters button.
- A visible result count.
- Filters that work without entering a search query.
- Updating results immediately when filters change.
- Keeping selected filters visible.

# 7. What the UI should look like

FileSure explicitly states that **design counts as much as code**.

Therefore, even if your search algorithm is excellent, a poor user interface could hurt your chances of getting selected.

You are designing for:

- Chartered accountants
- Lawyers
- Business owners
- Financial professionals

These users generally need a professional, trustworthy and information-focused experience.

## Recommended page structure

### 1. Header

- FileSure branding.
- Simple and clean navigation, if needed.
- Minimal distractions.

### 2. Search section

**Find a company**

Search by company name, previous name or CIN.

- Large, prominent search input.
- Search icon.
- Clear input button.
- Helpful placeholder.
- State dropdown.
- Status dropdown.

### 3. Results section

- Number of matching companies.
- Clear filters option.
- Well-structured company results.
- Pagination or load more functionality.

### 4. Company result

An individual result could present information like this:

---

### Chandika Textiles Private Limited　🔴 Strike Off

`U63241UP2023PTC100000`

| State | Incorporated | Paid-up capital |
|---|---|---:|
| Uttar Pradesh | 22 Jul 2023 | ₹1.42 Cr |

---

### Bluepeak Infra India Limited　🟢 Active

`U26441RJ1988PLC100137`

| State | Incorporated | Paid-up capital |
|---|---|---:|
| Rajasthan | 18 Mar 1988 | ₹15 Lakh |

---

You could use a well-designed table on desktop and compact cards on mobile.

Alternatively, a consistent responsive list design can work across both devices.

### Design details to take care of

- Professional typography.
- Consistent alignment and spacing.
- Clear visual hierarchy.
- Readable company numbers.
- Meaningful status badges.
- Accessible colour contrast.
- Indian currency formatting.
- Human-readable dates.
- Visible keyboard focus.
- Comfortable touch targets on mobile.

Avoid excessive animations, unnecessary gradients and decorative elements that make comparing company information harder.

# 8. Edge cases you must handle

FileSure specifically mentions empty, wrong and very long inputs. Expect the hiring team to test these deliberately.

| Scenario | Expected behaviour |
|---|---|
| Empty input | Show a useful initial screen or browsable company list |
| Only spaces | Treat as empty input |
| Uppercase input | Search normally |
| Misspelled name | Show relevant approximate matches |
| Missing old name | Hide the old-name field |
| Duplicate names | Display every distinct company |
| Random characters | Show a meaningful no-results message |
| Extremely long input | Keep the interface responsive and intact |
| Special characters | Handle safely without crashing |
| No matching filters | Suggest clearing filters |
| Long company names | Wrap neatly without breaking the layout |
| Mobile screen | Avoid horizontal page overflow |
| CSV loading failure | Show an error with a retry option |
| Clearing the query | Restore the appropriate results |

## How the no-results screen should work

A weak implementation would simply display:

> No results found.

A better implementation would display:

### No companies found for “Chandikaxxyz”

Try checking the spelling, searching with fewer words, or entering the company's CIN.

**Clear search**　 **Reset filters**

If the selected filters are causing the problem, you could provide a more specific message.

> No matching companies in Kerala with Active status. Try removing a filter.

This demonstrates that you have thought about how users recover from unsuccessful searches.

# 9. What technology should you use?

FileSure has not specified any mandatory technology stack.

For this assignment, I would recommend:

| Technology | Purpose |
|---|---|
| React | Building the user interface |
| Vite | Project setup and development |
| TypeScript | Type safety and maintainable code |
| Tailwind CSS | Styling and responsive design |
| Fuse.js | Fuzzy name matching |
| Papa Parse | Reading and parsing CSV data |
| Lucide React | Consistent icons |
| Vitest | Testing search functionality |
| Vercel | Deployment |
| GitHub | Code repository |

You can also use normal CSS if you are more comfortable with it.

### Do you need a backend?

**No.**

There are only 600 static company records. You can load the CSV into the browser and perform searching, filtering and ranking locally.

You do not need:

- Node.js or Express backend.
- MongoDB or PostgreSQL.
- Authentication.
- Elasticsearch.
- OpenAI API.
- Machine learning models.
- Vector databases.
- External company information APIs.

FileSure expects you to use AI during development. They have not asked you to integrate AI into the search application itself.

A well-built client-side application is sufficient for this assignment.

# 10. Additional features that could make your project stand out

Once the mandatory requirements work properly, you can consider adding some small but valuable improvements.

| Feature | Benefit | Recommendation |
|---|---|---|
| Highlight matching text | Makes results easier to scan | High |
| Copy CIN button | Useful for professional users | High |
| Former name indicator | Explains old-name matches | High |
| Search result count | Provides immediate feedback | High |
| Clear all filters | Helps users recover quickly | High |
| Search URL parameters | Allows users to share filtered searches | Medium |
| Keyboard shortcuts | Improves efficiency | Medium |
| Did you mean suggestions | Helps with spelling mistakes | Medium |
| Sorting | Helps compare companies | Medium |
| Dark mode | Additional customization | Low |
| Company detail modal | Displays additional information | Low |
| Recent searches | Convenience feature | Low |

My recommendation is to prioritize the first five features.

Remember, this is approximately a three-hour assignment. The hiring team will likely appreciate your ability to prioritize.

# 11. What the hiring team is actually evaluating

Based on the assignment, they are evaluating four major areas.

## 11.1 Functional correctness

They will probably try to break your search.

They may test:

- Misspelled company names.
- Incomplete company names.
- Previous company names.
- Similar registered names.
- Identical registered names.
- Incorrect company numbers.
- Multiple filters together.
- Completely irrelevant queries.

They will observe whether the correct company appears and how quickly they can identify it.

## 11.2 UI/UX and product thinking

They want to see whether you can build something that feels suitable for a real business.

They will likely consider:

- Can someone understand the page immediately?
- Is the search bar easy to find?
- Is the information easy to compare?
- Does the page feel professional?
- Is the mobile experience good?
- Are unsuccessful searches handled properly?
- Are the design decisions meaningful?

This is an opportunity to demonstrate that you understand the user's problem.

## 11.3 How effectively you use AI

This is an unusually important part of the assignment.

They explicitly require your complete AI conversations because they want to understand your development process.

They will look at whether you:

- Understand the problem before coding.
- Give AI clear requirements and relevant context.
- Break complex tasks into smaller problems.
- Question incorrect AI suggestions.
- Verify generated code.
- Identify edge cases independently.
- Improve the output through feedback.
- Understand the code you accept.

### Example of a weak AI prompt

> Build this complete assignment using React and Tailwind.

### Example of a stronger AI prompt

> I have a CSV containing 600 companies, including duplicate registered names and previous company names. Help me design a search ranking strategy that supports exact, partial and fuzzy matches. Exact company numbers should receive the highest priority, and duplicate names must remain separate. Explain the trade-offs before writing the implementation.

The second prompt demonstrates ownership of the problem.

**Your current approach of understanding the assignment before starting development is already a good way to begin your AI chat history.**

## 11.4 Your understanding of the code

If you are shortlisted, they will conduct a 30-minute live coding round.

They might ask you to make changes such as:

- Add a paid-up capital filter.
- Add an incorporation year filter.
- Change the search ranking.
- Improve spelling mistake handling.
- Add sorting.
- Support multiple selected states.
- Modify the mobile layout.
- Add a new field to the dataset.

These are possible examples, not confirmed interview questions.

You should be comfortable explaining:

- How the CSV is loaded.
- How search normalization works.
- How fuzzy matching works.
- How results are ranked.
- How filters are combined.
- How React state is managed.
- Why you made particular design decisions.
- What limitations your implementation has.

Avoid using complicated code that you cannot explain or modify yourself.

# 12. How you should test your application

Before submitting, you should have a small collection of test cases based on the actual dataset.

| Test | Search input | Expected outcome |
|---|---|---|
| Exact match | `Chandika Textiles Private Limited` | All three exact-name records appear prominently |
| Typo | `Chandka Textiles` | Relevant Chandika companies |
| Partial match | `Bluepeak` | Bluepeak companies |
| Old name | `Everline Foods Pvt Ltd` | Quillon Agro India Private Limited |
| Old name typo | `Everlin Foods` | Relevant Quillon Agro record |
| Exact CIN | `U63241UP2023PTC100000` | Specific Chandika company |
| Case insensitive | `bluepeak infra` | Relevant Bluepeak companies |
| Duplicate names | `Manthan Logistics Private Limited` | All five exact-name records |
| Abbreviation | `Chandika Textiles Pvt Ltd` | Relevant Chandika companies |
| Invalid input | `xyzabcqwerty` | Helpful no-results screen |
| Empty input | Empty | Initial company list |
| Excessive spaces | `  Bluepeak   Infra  ` | Normal matching results |
| Status filter | Active | 339 companies without other constraints |
| State filter | Delhi | 70 companies without other constraints |

These test cases will also help you demonstrate that you verified the AI-generated implementation.

# 13. What you have to submit

There are four compulsory deliverables.

| Deliverable | Requirement |
|---|---|
| Live website | Publicly accessible without signing in |
| GitHub repository | Public repository containing all source code |
| Complete AI chats | Every AI conversation used for the assignment, unedited |
| Demonstration video | Maximum 10 minutes, including screen, face and voice |

**Without the AI chats and video, your project will not be reviewed.**

Make sure you preserve this conversation too.

If you use ChatGPT, share the conversation links. If you use Cursor, Claude Code or another editor, export the conversations and include them in your repository as instructed.

Avoid entering passwords, API keys or personal secrets into any assignment-related AI conversation because you need to share the full history.

### Suggested GitHub README content

- Project overview.
- Live website link.
- Features.
- Technology stack.
- Installation instructions.
- Search and ranking approach.
- Design decisions.
- Test cases.
- Known limitations.
- AI conversation links or exported chat folder.

# 14. How to structure your demonstration video

The video is another opportunity to distinguish yourself.

I recommend targeting approximately eight to nine minutes.

| Time | What to explain |
|---|---|
| 0:00–0:30 | Introduction and problem statement |
| 0:30–2:00 | Search functionality demonstration |
| 2:00–3:00 | Typo handling, old names and duplicate companies |
| 3:00–4:00 | Filters, mobile view and edge cases |
| 4:00–5:00 | One design decision you are proud of |
| 5:00–7:00 | Code architecture and search algorithm |
| 7:00–8:30 | An actual AI mistake and how you identified and fixed it |
| 8:30–9:00 | Limitations and possible improvements |

They explicitly want to see at least one genuine mistake made by AI.

During development, keep track of any incorrect suggestions, failed test cases or poor design decisions generated by AI.

For example, if AI generates code that removes duplicate company names and you discover that the dataset contains distinct companies with identical names, that would be a meaningful issue to discuss.

Use a genuine incident from your development process.

# 15. Recommended three-hour development plan

| Phase | Task | Time |
|---|---|---:|
| 1 | Understand requirements and inspect dataset | 15 min |
| 2 | Project setup and CSV integration | 15 min |
| 3 | Search algorithm and ranking | 40 min |
| 4 | Design and implement user interface | 45 min |
| 5 | Filters and responsive behaviour | 20 min |
| 6 | Testing and edge cases | 20 min |
| 7 | Deployment and README | 10 min |
| 8 | Record video and prepare submission | 15 min |
| | **Total** | **180 min** |

This is a suggested time allocation. The company describes the assignment as approximately three hours and does not specify a strict three-hour cutoff in the brief.

Your submission deadline is **Saturday, 26 December 2026, at 11:59 PM IST**.

[FileSure submission portal](https://careers.filesure.in/project/send)

# 16. My overall recommendation for this assignment

I would focus on these five things, in order of importance:

1. **Search accuracy** — the correct company should appear prominently even when the query is imperfect.
2. **Company identification** — users should easily distinguish companies with similar or identical names.
3. **Professional UI/UX** — the application should look like a real financial information product.
4. **Edge-case handling** — the search should remain predictable for incorrect, empty and unusually long inputs.
5. **Code ownership and AI collaboration** — you should understand, verify and confidently explain everything you build.

FileSure has not disclosed an exact numerical marking scheme, although it explicitly gives design equal importance to code.

---

## Final understanding of your project

You are building a **single-page, responsive company search application for 600 Indian company records**, featuring intelligent name matching, former-name lookup, company number search, spelling mistake tolerance, relevance ranking, state and status filtering, and a professional results interface.

The underlying challenge is helping someone confidently identify the right legal entity even when the information they have is incomplete or inaccurate.

**My suggestion is that we next design the search algorithm and user experience before writing any code.** In particular, we should decide how to handle exact matches, duplicate names, spelling mistakes and result ranking. Those decisions will form the foundation of the entire application.

## You — Dec 23, 2026, 6:39 PM

what is the meaning of this lines ? Show enough to tell two similar companies apart.

## ChatGPT — Dec 23, 2026, 6:39 PM

**“Show enough to tell two similar companies apart”** means that your search results should display enough information for users to easily distinguish between companies having similar or even identical names.

For example, your actual CSV contains these two companies.

### ❌ Poor search result

- Manthan Logistics Private Limited
- Manthan Logistics Private Limited

Here, the user cannot identify which company they are looking for.

### ✅ Good search result

| Details | Company 1 | Company 2 |
|---|---|---|
| **Company name** | Manthan Logistics Private Limited | Manthan Logistics Private Limited |
| **CIN** | U16488TG1997PTC100685 | U98736TG2000PTC157129 |
| **State** | Telangana | Telangana |
| **Status** | 🟢 Active | 🟢 Active |
| **Incorporated** | 23 Oct 1997 | 5 Dec 2000 |
| **Paid-up capital** | ₹4.29 Cr | ₹3.28 Cr |
| **Former name** | Harbourly Electricals Private Limited | Harbourly Trading Pvt Ltd |

Notice that both companies have the **same name, state and status**, but they are different companies.

The user can now distinguish them using their CIN, incorporation date, paid-up capital or former name.

### What FileSure expects you to implement

Each search result should clearly display:

- **Company name** — as the main heading.
- **CIN** — unique company identifier.
- **State** — registered location.
- **Status** — with a coloured badge.
- **Incorporation date** — when the company was established.
- **Paid-up capital** — formatted in Indian currency.
- **Former name** — if available.

Ideally, this information should be visible directly in the search results without requiring users to open each company separately.

**In simple words, FileSure wants users to find the right company and confidently identify it among similar companies.**

## You — Dec 23, 2026, 6:41 PM

means if the information is less then we have to show multiple companies which satisfies user current input ?

## ChatGPT — Dec 23, 2026, 6:41 PM

Yes, exactly. If the user's input is insufficient to identify a single company, you should display **all relevant matching companies**, ranked by relevance.

For example, if the user searches **`Manthan Logistics`**, your application should display:

| Company name | State | Incorporated | Status |
|---|---|---|---|
| Manthan Logistics Private Limited | Telangana | 1997 | Active |
| Manthan Logistics Private Limited | Karnataka | 1994 | Active |
| Manthan Logistics Private Limited | Maharashtra | 2012 | Amalgamated |
| Manthan Logistics Private Limited | Rajasthan | 2006 | Active |
| Manthan Logistics Private Limited | Telangana | 2000 | Active |

Now the user can narrow down the results further.

- **Search:** `Manthan Logistics` → 5 exact-name companies.
- **Apply state filter:** Telangana → 2 companies.
- **Enter exact CIN:** `U16488TG1997PTC100685` → 1 company.

However, FileSure's statement has **two requirements**:

1. **Show multiple relevant companies** when the user's input matches multiple records.
2. **Show sufficient information about each company** so the user can distinguish between them and select the correct one.

Even if the user enters the complete company name, multiple companies may still match because the dataset contains identical registered names.

That's why the CIN, incorporation date, state, status and other identifying details are important.

## You — Dec 23, 2026, 7:02 PM

now explain to me how the search algorithm should work and how we will rank the companies if the user enters an incomplete or misspelt name. and aslo explain me how to distiguish the user input like user giving what ? means we are designing a universal input section for the user or giving option to user for like entern the CIN then enter in this box or if you know the name then enter here or if you know the status or state then select this and where no field is mandatory or something like that ? explain me how we are taking input from the user first

## ChatGPT — Dec 23, 2026, 7:02 PM

Let's first understand **how we should take input from the user**, because the design of our input system will determine how we implement the search algorithm.

We will divide the problem into three parts.

1. How to take input from the user.
2. How to understand what the user has entered.
3. How to find and rank the relevant companies.

# 1. How should we take input from the user?

There are two possible approaches.

## Approach 1 — Separate input fields

We could provide individual fields for every search parameter.

| Field | Input type | Required |
|---|---|---|
| Company name | Text input | No |
| Previous company name | Text input | No |
| Company number (CIN) | Text input | No |
| State | Dropdown | No |
| Status | Dropdown | No |

Then we provide a search button.

### Problems with this approach

- Users have to decide which field to use.
- Users might not know whether a name is the current name or previous name.
- It requires more interaction.
- It occupies more screen space on mobile.
- It makes a relatively simple search look like a complicated form.

This approach is more suitable for an advanced search feature.

## Approach 2 — Universal search bar with separate filters (Recommended)

We provide **one intelligent search bar and two optional dropdown filters.**

### Proposed interface

# Find a company

Search across 600 registered companies.

| 🔍 Search by company name, former name or CIN... | Search |
|---|---|

| State ▾ | Status ▾ | Clear filters |
|---|---|---|
| All states | All statuses | |

**600 companies found**

Company results appear below this section.

---

The user can enter any of the following in the same search bar:

- Current company name.
- Previous company name.
- Complete CIN.
- Partial CIN.
- Incomplete company name.
- Misspelled company name.

The user does not need to tell us what type of information they are entering. Our algorithm will handle that automatically.

State and status will have separate dropdowns because they have a predefined set of possible values.

### Why am I recommending this approach?

FileSure explicitly mentions:

> How clear and pleasant it is to use, the first time, with no instructions.

A universal search bar reduces the user's decision-making effort.

Someone who remembers the name `Everline Foods` might not even know that the company has changed its name. Asking them to choose between current name and old name would create unnecessary confusion.

Our application should handle that responsibility.

# 2. Will any input field be mandatory?

**No. All three inputs should be optional.**

The user should be able to use any combination of search and filters.

| Search input | State | Status | Expected behaviour |
|---|---|---|---|
| Empty | All | All | Show all 600 companies |
| Bluepeak | All | All | Show relevant Bluepeak companies |
| Empty | Delhi | All | Show all 70 Delhi companies |
| Empty | All | Active | Show all 339 active companies |
| Empty | Delhi | Active | Show active companies in Delhi |
| Bluepeak | Rajasthan | All | Show matching companies in Rajasthan |
| Bluepeak | Rajasthan | Active | Show active matching companies in Rajasthan |
| Exact CIN | All | All | Show the corresponding company |
| Misspelled name | Karnataka | Active | Show relevant active companies in Karnataka |

We can initially display 10–20 companies per page using pagination.

I would also recommend **search-as-you-type functionality**, where results automatically update as the user types, without requiring them to click a search button.

# 3. How will we distinguish what the user has entered?

This is an important technical question.

Suppose our universal search bar receives these inputs.

| User input | Possible input type |
|---|---|
| `Chandika` | Company name |
| `Chandka` | Misspelled company name |
| `Everline Foods` | Current or previous company name |
| `U63241UP2023PTC100000` | Complete CIN |
| `U63241UP` | Partial CIN |
| `100000` | Possible partial CIN |
| `Bluepeak Infra` | Incomplete company name |
| `Delhi` | Potential name keyword or state |
| `Active` | Potential name keyword or status |

Now the question is how our algorithm will identify these automatically.

## 3.1 Identifying a company number (CIN)

The company numbers in the provided dataset have a structured format.

For example:

`U63241UP2023PTC100000`

We can divide this into parts.

| Part | Example |
|---|---|
| First character | U |
| Five digits | 63241 |
| State code | UP |
| Year | 2023 |
| Company type | PTC |
| Six digits | 100000 |

We can use a regular expression (Regex) to recognize a complete CIN in this format.

```javascript
/^[A-Z]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/i
```

If the user enters something matching this pattern, we can prioritize company number matching.

However, we should not depend entirely on this Regex.

For example:

```text
U63241UP2023PTC100000  → Complete CIN
U63241UP2023           → Partial CIN
U63241UP               → Partial CIN
U63241UP2023PTC10000   → Missing character
```

The last three inputs will not match the complete Regex, but they may still be meaningful company number searches.

Therefore, we will also check for partial and approximately matching company numbers.

## 3.2 Identifying current name vs previous name

**We actually don't need to distinguish between these two inputs beforehand.**

Suppose the user enters:

`Everline Foods`

How can we know whether it is a current name or previous name?

We cannot know just by looking at the input.

Instead, we search both fields simultaneously.

For every company, we compare the query against:

- `name`
- `old_name`

Consider this actual CSV record.

| Field | Value |
|---|---|
| Name | Quillon Agro India Private Limited |
| Old name | Everline Foods Pvt Ltd |
| State | West Bengal |
| Status | Active |

When the user enters `Everline Foods`, the algorithm finds:

| Field | Match |
|---|---|
| Current name | ❌ No |
| Previous name | ✅ Yes |
| Company number | ❌ No |

Therefore, this company should appear in the results.

We should also display:

**Quillon Agro India Private Limited**  
Formerly known as **Everline Foods Pvt Ltd**

This helps the user understand why the company appeared.

## 3.3 What if the user enters a state or status in the search bar?

For the initial version, I recommend keeping the responsibilities clear.

| Input | Responsibility |
|---|---|
| Universal search bar | Current name, previous name, CIN |
| State dropdown | State |
| Status dropdown | Company status |

If the user enters `Delhi` in the search bar, we can treat it as a name keyword and optionally suggest applying the Delhi state filter.

We should avoid automatically applying a state filter because a company could also have Delhi in its registered name.

Similarly, we should avoid automatically interpreting `Active` as a status filter.

This keeps the behaviour predictable.

# 4. How will our complete search algorithm work?

Now that we understand the input structure, let's design our search algorithm.

```mermaid
flowchart TD
    A[Universal search input] --> B[Clean and normalize input]
    C[State dropdown] --> D[Filter eligible companies]
    E[Status dropdown] --> D
    B --> D
    D --> F{Is search input empty?}
    F -->|Yes| G[Display filtered companies]
    F -->|No| H[Compare query with each company]
    H --> I[Company number matching]
    H --> J[Current name matching]
    H --> K[Previous name matching]
    I --> L[Calculate relevance]
    J --> L
    K --> L
    L --> M[Remove irrelevant results]
    M --> N[Sort by relevance]
    N --> O[Display ranked results]
```

Let's understand each step individually.

# 5. Step 1 — Normalize user input

Users can enter the same company name in different formats.

For example:

```text
Chandika Textiles Private Limited
CHANDIKA TEXTILES PRIVATE LIMITED
chandika textiles pvt ltd
Chandika    Textiles    Pvt. Ltd.
```

All four could represent the same company.

Before performing the search, we should convert them into a standardized form.

### Normalization operations

| Operation | Example |
|---|---|
| Convert to lowercase | `CHANDIKA` → `chandika` |
| Remove surrounding spaces | `  chand ika  ` → `chand ika` |
| Remove repeated spaces | `bluepeak   infra` → `bluepeak infra` |
| Handle punctuation | `pvt. ltd.` → `pvt ltd` |
| Expand abbreviations | `pvt ltd` → `private limited` |
| Handle parentheses | `foods (india)` → `foods india` |

We will normalize both the user's input and the searchable company fields.

We should keep the original data unchanged for displaying results.

### Another important consideration

Words such as:

- Private
- Limited
- India
- Pvt
- Ltd

appear frequently in company names.

They should generally have less influence on approximate search relevance than distinctive words like `Chandika`, `Bluepeak` and `Manthan`.

However, we should preserve them for exact matching because they can distinguish similar registered companies.

# 6. Step 2 — Handle incomplete company names

Suppose the user enters:

`Bluepeak Infra`

The actual dataset contains these companies:

| Company name |
|---|
| Bluepeak Infra India Limited |
| Bluepeak Infra India Private Limited |
| Bluepeak Infra Private Limited |
| Bluepeak Trading Private Limited |
| Bluepeak Chemicals Private Limited |
| Bluepeak Software India Private Limited |

If we simply search for companies containing the word `Bluepeak`, all six will match.

But the user has also entered `Infra`, which provides additional information.

Therefore, companies matching both words should receive higher priority.

### Expected ranking

| Rank group | Company | Reason |
|---|---|---|
| 1 | Bluepeak Infra Private Limited | Both words match in order |
| 1 | Bluepeak Infra India Limited | Both words match in order |
| 1 | Bluepeak Infra India Private Limited | Both words match in order |
| Excluded or lower | Bluepeak Trading Private Limited | Only one meaningful word matches |
| Excluded or lower | Bluepeak Chemicals Private Limited | Only one meaningful word matches |
| Excluded or lower | Bluepeak Software India Private Limited | Only one meaningful word matches |

The first three companies are all strong matches. We can use a consistent alphabetical ordering to break ties.

### We should support different types of incomplete searches

| Search input | Matching technique |
|---|---|
| `Blue` | Word prefix matching |
| `Bluepeak` | Exact word matching |
| `Bluepeak Inf` | Multiple word prefix matching |
| `Infra` | Individual word matching |
| `Infra Bluepeak` | Order-independent word matching |
| `Bluepeak Infra India` | Phrase matching |

This technique is commonly known as **token-based matching**, where we split the query into individual words and compare them with the words in company names.

# 7. Step 3 — Handle misspelled company names

This is where **fuzzy searching** comes into play.

Suppose the user searches:

`Chandka Textils`

The intended name is:

`Chandika Textiles`

A normal substring search will fail because the spelling is incorrect.

We need an algorithm that measures how similar two strings are.

## Levenshtein distance

One commonly used algorithm is Levenshtein distance.

It measures the minimum number of character edits required to convert one string into another.

Three basic operations are allowed:

- Insertion
- Deletion
- Replacement

### Example 1

| User input | Correct word | Required change |
|---|---|---|
| Chandka | Chandika | Insert `i` |

Distance = 1

### Example 2

| User input | Correct word | Required change |
|---|---|---|
| Blupeak | Bluepeak | Insert `e` |

Distance = 1

### Example 3

| User input | Correct word | Required change |
|---|---|---|
| Textils | Textiles | Insert `e` |

Distance = 1

We can also use Damerau-Levenshtein distance, which handles adjacent swapped characters effectively.

For example, `Bl uepeak` aside, a common typing mistake such as `Bluepaek` instead of `Bluepeak` involves swapping two adjacent letters.

### How do we calculate similarity?

One possible formula is:

\[
\text{Similarity} =
\left(1-\frac{\text{Edit distance}}{\text{Maximum word length}}\right)
\times 100
\]

For `Chandka` and `Chandika`:

- Edit distance = 1
- Maximum word length = 8

\[
\text{Similarity} =
\left(1-\frac{1}{8}\right)\times100
\]

\[
\boxed{87.5\%}
\]

This gives us an indication of how closely the words match.

### How many mistakes should we allow?

We should avoid applying the same tolerance to every query length.

My initial recommendation would be:

| Word length | Allowed mistakes |
|---|---:|
| 1–3 characters | 0 |
| 4–5 characters | 1 |
| 6–9 characters | 1–2 |
| 10+ characters | 2–3 |

These are starting values that we should test against the actual dataset.

Short words need stricter matching because allowing even one mistake can produce many irrelevant results.

# 8. Step 4 — How will we rank companies?

This is where our search becomes more intelligent.

Each company will receive a **relevance score** depending on how well it matches the user's query.

Higher relevance means the company appears closer to the top.

We can define an initial scoring system like this.

| Match type | Proposed score |
|---|---:|
| Exact CIN match | 100 |
| Exact registered name | 99 |
| Exact previous name | 98 |
| Strong partial CIN match | 95 |
| Exact normalized name | 94 |
| Name starts with complete query | 90 |
| All query words match in sequence | 85 |
| All query words match in different order | 80 |
| Strong fuzzy match | 70–79 |
| Moderate fuzzy match | 60–69 |
| Weak or irrelevant match | Below 60 |

These are illustrative ranking scores, not fixed mathematical probabilities or FileSure requirements.

We can refine them after testing.

## Example 1 — Complete company name

User enters:

`Bluepeak Infra India Limited`

| Company | Illustrative score | Rank |
|---|---:|---:|
| Bluepeak Infra India Limited | 99 | 1 |
| Bluepeak Infra India Private Limited | 85 | 2 |
| Bluepeak Infra Private Limited | 72 | 3 |
| Bluepeak Trading Private Limited | 40 | Excluded |

The exact matching company appears first.

## Example 2 — Incomplete company name

User enters:

`Bluepeak Infra`

| Company | Illustrative score | Rank group |
|---|---:|---:|
| Bluepeak Infra Private Limited | 90 | 1 |
| Bluepeak Infra India Limited | 90 | 1 |
| Bluepeak Infra India Private Limited | 90 | 1 |
| Bluepeak Chemicals Private Limited | 45 | Excluded |

All three relevant companies should be displayed.

## Example 3 — Misspelled company name

User enters:

`Blupeak Infr`

We compare individual words.

| User word | Company word | Match |
|---|---|---|
| Blupeak | Bluepeak | Fuzzy match |
| Infr | Infra | Prefix match |

The algorithm should combine both matches.

| Company | Illustrative score |
|---|---:|
| Bluepeak Infra India Limited | 78 |
| Bluepeak Infra Private Limited | 78 |
| Bluepeak Infra India Private Limited | 78 |
| Bluepeak Trading Private Limited | 38 |
| Manthan Logistics Private Limited | 10 |

Only the relevant companies should be displayed.

## Example 4 — Previous company name

User enters:

`Everline Foods Pvt Ltd`

| Company | Matching field | Score |
|---|---|---:|
| Quillon Agro India Private Limited | Previous name | 98 |

Even though the current company name is completely different, it receives a high ranking because its previous name matches exactly.

# 9. How do we combine scores from different fields?

For every company, we can calculate three separate relevance scores.

```javascript
cinScore
currentNameScore
oldNameScore
```

Then we take the highest applicable score.

```javascript
finalScore = Math.max(
  cinScore,
  currentNameScore,
  oldNameScore
);
```

For example, the user searches `Everline Foods Pvt Ltd`.

| Field | Score |
|---|---:|
| CIN | 0 |
| Current name | 10 |
| Previous name | 98 |
| **Final score** | **98** |

We should also store which field produced the best result.

This will help us display labels such as:

- Matched previous name
- Possible CIN match
- Close spelling match

Taking the highest score also prevents a company from appearing multiple times merely because more than one field matches it.

# 10. How will filters affect ranking?

Filters should work as strict conditions.

Suppose the user enters:

- **Search:** Manthan Logistics
- **State:** Telangana
- **Status:** Active

The dataset contains five companies with the exact registered name Manthan Logistics Private Limited.

| State | Status | Incorporated | Eligible? |
|---|---|---|---|
| Telangana | Active | 1997 | ✅ |
| Karnataka | Active | 1994 | ❌ |
| Maharashtra | Amalgamated | 2012 | ❌ |
| Rajasthan | Active | 2006 | ❌ |
| Telangana | Active | 2000 | ✅ |

Only two of those companies satisfy the selected filters.

Both should be displayed, even if they receive identical relevance scores.

The state and status filters determine **which companies are eligible**, while the search algorithm determines **how relevant those companies are**.

# 11. Should we implement our own algorithm or use Fuse.js?

We have three reasonable options.

| Feature | Custom algorithm | Fuse.js | Hybrid approach |
|---|---|---|---|
| Exact matching | Excellent | Supported | Excellent |
| Fuzzy matching | Requires implementation | Built in | Built in |
| Custom ranking | Full control | Configurable | Full control |
| CIN-specific handling | Easy to customize | Requires additional logic | Easy to customize |
| Abbreviation handling | Custom | Requires preprocessing | Custom |
| Development time | Higher | Lower | Moderate |
| Explainability | High if kept simple | Requires library understanding | High if kept simple |

### My recommendation — Hybrid approach

We can implement our own logic for:

- Input normalization.
- Exact company number matching.
- Partial company number matching.
- Exact name matching.
- Prefix and token matching.
- Abbreviation handling.
- Ranking priorities.
- State and status filtering.

We can use a fuzzy matching library such as Fuse.js for spelling mistake tolerance, or implement a small edit-distance function ourselves.

Since we only have 600 companies, we have enough flexibility to keep the implementation simple.

We do not need machine learning, embeddings, a backend or an AI API for this problem.

# 12. Final proposed search system

| Component | Our decision |
|---|---|
| Search input | Single universal search bar |
| State | Optional dropdown |
| Status | Optional dropdown |
| Mandatory fields | None |
| Default results | All 600 companies with pagination |
| Search behaviour | Search as the user types |
| Current name search | Supported |
| Previous name search | Supported automatically |
| CIN search | Exact, partial and carefully handled approximate matches |
| Misspelled names | Fuzzy matching |
| Incomplete names | Prefix and token matching |
| Ranking | Relevance-based scoring |
| Duplicate names | Preserve every distinct company |
| Unique identifier | Company number |
| No relevant results | Helpful suggestions and reset options |

---

**The main philosophy behind our design is that the user should provide whatever information they remember, and our application should take responsibility for finding the most relevant companies.**

The user should never have to understand our search algorithm to use the application.

Before moving into coding, I would recommend that we finalize the **exact ranking strategy**, particularly how we calculate relevance when the user enters multiple words containing a combination of correct, incomplete and misspelled words. That is probably the most interesting technical challenge in this assignment.

## You — Dec 25, 2026, 4:31 PM

now first list down all the hidden test cases or the cases which we have to handle in this problem statement in summarised way

## ChatGPT — Dec 25, 2026, 4:31 PM

Based on the **FileSure problem statement, actual CSV dataset and expected user behaviour**, we should consider the following test cases before designing our search algorithm.

FileSure hasn't disclosed its hidden tests, so these are anticipated test cases and edge cases.

# 1. Company name search

| # | Test case | Example input | Expected behaviour |
|---|---|---|---|
| 1 | Exact company name | `Chandika Textiles Private Limited` | Exact matches first |
| 2 | Incomplete name | `Chandika Textiles` | Relevant companies |
| 3 | Single word | `Chandika` | All relevant companies |
| 4 | Incomplete word | `Chandik` | Prefix matching |
| 5 | Multiple incomplete words | `Chand Tex` | Match both prefixes |
| 6 | Uppercase input | `CHANDIKA` | Case-insensitive results |
| 7 | Mixed case | `cHaNdIkA` | Same results |
| 8 | Reversed word order | `Textiles Chandika` | Relevant matches |
| 9 | Missing middle word | `Bluepeak India` | Relevant matches |
| 10 | Common suffix only | `Private Limited` | Handle broad matches sensibly |

# 2. Spelling mistakes and fuzzy search

| # | Test case | Example input | Expected behaviour |
|---|---|---|---|
| 11 | Missing character | `Chandka` | Match Chandika |
| 12 | Extra character | `Chandiika` | Match Chandika |
| 13 | Wrong character | `Chandeka` | Match Chandika |
| 14 | Swapped characters | `Bluepaek` | Match Bluepeak |
| 15 | Multiple spelling mistakes | `Chandka Textils` | Find intended company |
| 16 | Correct and incorrect words | `Bluepeak Infre` | Match Bluepeak Infra |
| 17 | Incomplete and misspelled words | `Blupeak Inf` | Relevant matches |
| 18 | Missing space | `BluepeakInfra` | Recognize combined words |
| 19 | Unnecessary space | `Blue peak Infra` | Recognize separated words |
| 20 | Completely unrelated input | `xyzqwerty` | No irrelevant results |

# 3. Previous company name search

| # | Test case | Example input | Expected behaviour |
|---|---|---|---|
| 21 | Exact previous name | `Everline Foods Pvt Ltd` | Show current company |
| 22 | Partial previous name | `Everline` | Find relevant companies |
| 23 | Misspelled previous name | `Everlin Foods` | Find intended company |
| 24 | Missing previous name | Empty CSV field | No errors or null values displayed |
| 25 | Same previous name for multiple companies | Duplicate old names | Show all matching companies |
| 26 | Previous name matches another company's current name | `Quillon Agro Private Limited` | Include both types of matches |
| 27 | Previous name match explanation | `Everline Foods` | Display formerly known as |

# 4. Company number (CIN) search

| # | Test case | Example input | Expected behaviour |
|---|---|---|---|
| 28 | Exact CIN | `U63241UP2023PTC100000` | Return exact company |
| 29 | Lowercase CIN | `u63241up2023ptc100000` | Same result |
| 30 | Partial CIN | `U63241UP` | Matching companies |
| 31 | Last six digits | `100000` | Matching company numbers |
| 32 | Missing character | `U63241UP2023PTC10000` | Possible matches |
| 33 | Incorrect character | `U63241UP2023PTC100001` | Suggest close matches if no exact match |
| 34 | Spaces inside CIN | `U63241 UP 2023 PTC 100000` | Normalize and search |
| 35 | Invalid CIN | `X99999XX9999XXX999999` | No unrelated results |
| 36 | Multiple similar CINs | Similar registration numbers | Prioritize exact match |

# 5. Duplicate and near-identical companies ⭐

These are particularly important because FileSure explicitly mentions near-twins.

| # | Test case | Expected behaviour |
|---|---|---|
| 37 | Exactly identical company names | Display all distinct companies |
| 38 | Same name and same state | Distinguish using other details |
| 39 | Same name, state and status | Show CIN, incorporation date and capital |
| 40 | One company contains an additional word | Preserve meaningful differences |
| 41 | Private Limited vs Limited | Prioritize the correct legal name |
| 42 | India Private Limited vs Private Limited | Distinguish both companies |
| 43 | Same company matches multiple search fields | Display it only once |
| 44 | Multiple companies receive equal relevance | Use consistent tie-breaking |

### Actual examples from the dataset

- Manthan Logistics Private Limited — 5 identical names.
- Kaveriya Trading Private Limited — 5 identical names.
- Devgiri Chemicals Private Limited — 5 identical names.

**Never use the company name as a unique identifier. Use the CIN.**

# 6. Input normalization

| # | Test case | Example input | Expected behaviour |
|---|---|---|---|
| 45 | Leading spaces | `  Chandika` | Ignore spaces |
| 46 | Trailing spaces | `Chandika  ` | Ignore spaces |
| 47 | Multiple internal spaces | `Bluepeak   Infra` | Normalize spaces |
| 48 | Abbreviations | `Pvt Ltd` | Match Private Limited |
| 49 | Punctuation | `Pvt. Ltd.` | Normalize punctuation |
| 50 | Parentheses | `Foods (India)` | Match Foods India |
| 51 | Hyphens | `Bluepeak-Infra` | Handle word separation |
| 52 | Repeated words | `Bluepeak Bluepeak` | Avoid artificially increasing relevance |

# 7. State and status filters

| # | Test case | Expected behaviour |
|---|---|---|
| 53 | State filter only | Show companies from selected state |
| 54 | Status filter only | Show companies with selected status |
| 55 | State and status together | Satisfy both conditions |
| 56 | Company name + state | Apply both conditions |
| 57 | Company name + status | Apply both conditions |
| 58 | Search + state + status | Apply all three conditions |
| 59 | Misspelled name + filters | Fuzzy search within eligible companies |
| 60 | Previous name + filters | Apply filters to current company record |
| 61 | Exact CIN + conflicting filter | Show no results and suggest clearing filters |
| 62 | Change filter after searching | Update results immediately |
| 63 | Clear search while filters remain | Preserve selected filters |
| 64 | Reset all filters | Restore default results |

### Actual filter validation counts

| Condition | Expected results |
|---|---:|
| No filters | 600 |
| Active | 339 |
| Strike Off | 85 |
| Amalgamated | 91 |
| Under Liquidation | 85 |
| Delhi | 70 |
| Uttar Pradesh | 70 |
| Karnataka | 62 |

We can use these counts to verify our implementation.

# 8. Search ranking and relevance

| # | Test case | Expected behaviour |
|---|---|---|
| 65 | Exact vs partial match | Exact match first |
| 66 | Exact vs fuzzy match | Exact match first |
| 67 | Exact previous name vs weak current name | Exact previous name first |
| 68 | All query words vs one matching word | Prioritize greater word coverage |
| 69 | Same word order vs different order | Prefer same order when otherwise equal |
| 70 | Distinctive words vs common suffixes | Give greater importance to distinctive words |
| 71 | Very short query | Avoid excessive fuzzy matching |
| 72 | Low similarity score | Exclude irrelevant companies |
| 73 | Identical relevance scores | Maintain predictable ordering |
| 74 | Same search repeated | Return consistent results |

# 9. Empty, invalid and extreme inputs

FileSure explicitly mentions testing these conditions.

| # | Test case | Expected behaviour |
|---|---|---|
| 75 | Empty search input | Show default company list |
| 76 | Only whitespace | Treat as empty |
| 77 | Single character | Controlled prefix matching |
| 78 | Two characters | Avoid aggressive fuzzy matching |
| 79 | Only special characters | Handle gracefully |
| 80 | Only numbers | Check possible CIN matches |
| 81 | Emoji input | No crash |
| 82 | Random unrelated text | Helpful no-results message |
| 83 | Extremely long input | No freezing or layout breakage |
| 84 | Repeated characters | Avoid irrelevant matches |
| 85 | HTML or script-like input | Display safely without executing it |
| 86 | Rapid typing and deleting | Always show results for the latest input |
| 87 | Pasting multiline text | Normalize whitespace safely |

# 10. UI/UX and responsive design

| # | Test case | Expected behaviour |
|---|---|---|
| 88 | First page visit | Immediately understandable interface |
| 89 | No search results | Helpful suggestions |
| 90 | No results because of filters | Suggest removing filters |
| 91 | Long company name | Proper text wrapping |
| 92 | Long CIN | Readable without page overflow |
| 93 | Mobile screen | Responsive layout |
| 94 | Desktop screen | Easy company comparison |
| 95 | Missing old name | Hide unnecessary field |
| 96 | Different company statuses | Clear, labelled status badges |
| 97 | Currency formatting | Indian currency format |
| 98 | Date formatting | Human-readable dates |
| 99 | Keyboard navigation | Accessible search and filters |
| 100 | Result count | Correct number of matching companies |
| 101 | Pagination | No missing or repeated records |
| 102 | Search while on another page | Reset pagination to first page |
| 103 | Clear search button | Immediately restore eligible results |

# 11. Data handling and performance

| # | Test case | Expected behaviour |
|---|---|---|
| 104 | CSV loading | Appropriate loading state |
| 105 | CSV loading failure | Error message and retry option |
| 106 | Empty CSV fields | Handle safely |
| 107 | CSV parsing | Correctly parse all 600 records |
| 108 | Duplicate company names | Preserve all records |
| 109 | Searching repeatedly | No noticeable performance degradation |
| 110 | Production deployment | CSV loads correctly on the live website |
| 111 | Public access | Website opens without authentication |
| 112 | Page refresh | Application continues working correctly |

---

# 12. Most important hidden test cases

Since this is a three-hour assignment, we should prioritize our efforts. We do not need 112 separate features. Many of these cases will be handled by the same underlying functionality.

These are the **20 test cases I would personally prioritize as an evaluator.**

| Priority | Test case | Importance |
|---|---|---|
| 1 | Exact company name | 🔴 Critical |
| 2 | Misspelled company name | 🔴 Critical |
| 3 | Partial company name | 🔴 Critical |
| 4 | Previous company name | 🔴 Critical |
| 5 | Misspelled previous name | 🔴 Critical |
| 6 | Exact CIN | 🔴 Critical |
| 7 | Mistyped CIN | 🔴 Critical |
| 8 | Identical company names | 🔴 Critical |
| 9 | Same name, state and status | 🔴 Critical |
| 10 | Exact match ranked above fuzzy matches | 🔴 Critical |
| 11 | Multiple incomplete or misspelled words | 🔴 Critical |
| 12 | Combined search and filters | 🔴 Critical |
| 13 | No irrelevant fuzzy results | 🔴 Critical |
| 14 | Empty input | 🔴 Critical |
| 15 | Extremely long input | 🔴 Critical |
| 16 | Helpful no-results state | 🔴 Critical |
| 17 | Mobile responsiveness | 🔴 Critical |
| 18 | Abbreviation handling | 🟠 High |
| 19 | Case and whitespace normalization | 🟠 High |
| 20 | Explaining previous name matches | 🟠 High |

## Final conclusion

To handle these test cases, our implementation needs seven core components.

1. **Input normalization** — clean and standardize user input.
2. **CIN matching** — exact, partial and approximate matching.
3. **Token-based matching** — handle incomplete names and multiple words.
4. **Fuzzy matching** — handle spelling mistakes.
5. **Relevance ranking** — prioritize the most appropriate companies.
6. **Filtering** — enforce state and status conditions.
7. **Result presentation** — distinguish companies and handle different interface states.

These seven components should form the foundation of our application. We can use the above 112 cases as our testing checklist throughout development.

## You — Dec 25, 2026, 4:33 PM

now keeping all these test cases in mind explain to me step by step how we will design our search algorithm and how exactly we will calculate the relevance score and rank the companies with examples.

## ChatGPT — Dec 25, 2026, 4:33 PM

I’ll work through the scoring rules with examples from FileSure’s CSV and check how they rank incomplete names, typos and near-identical companies. I’ll keep this at the design stage.

## ChatGPT — Dec 25, 2026, 4:33 PM

I checked the proposed scoring rules against all 600 rows and caught an earlier counting mistake. `Manthan Logistics` matches seven current names. Five share the exact name `Manthan Logistics Private Limited`, and two have different endings. That makes it a useful example for explaining ties and ranking.

## ChatGPT — Dec 25, 2026, 4:34 PM

Saurabh, now that we have identified the 112 potential test cases, let's design our search algorithm systematically.

I also tested the proposed name-scoring formula against the **actual 600-company CSV dataset** to check whether it produces sensible results.

We will design an algorithm that is accurate, explainable, easy to modify and suitable for a three-hour internship assignment.

# 1. Overall architecture of our search algorithm

We will divide our search algorithm into eight stages.

```mermaid
flowchart TD
    A[User input] --> B[1. Normalize input]
    B --> C[2. Identify input type]
    C --> D[3. Apply state and status filters]
    D --> E{4. Select matching strategy}
    E --> F[CIN matching]
    E --> G[Current name matching]
    E --> H[Previous name matching]
    F --> I[5. Calculate relevance scores]
    G --> I
    H --> I
    I --> J[6. Select best match per company]
    J --> K[7. Remove irrelevant companies and rank]
    K --> L[8. Display results]
```

Our fundamental approach will be:

- **Filtering** determines which companies are eligible.
- **Matching** determines whether a company is relevant.
- **Scoring** determines how relevant it is.
- **Ranking** determines where it appears in the results.

Let's understand each stage.

---

# 2. Step 1 — Preprocess the CSV data

When our application loads, we will read the CSV file and prepare the company data for searching.

Consider this actual CSV record.

| Field | Value |
|---|---|
| Company number | U91543WB1991PTC100411 |
| Name | Quillon Agro India Private Limited |
| Old name | Everline Foods Pvt Ltd |
| State | West Bengal |
| Status | Active |

We will preserve the original data for displaying results and create additional searchable fields internally.

```javascript
{
  name: "Quillon Agro India Private Limited",
  normalizedName: "quillon agro india private limited",
  nameTokens: ["quillon", "agro", "india"],
  legalSuffix: "private limited",

  oldName: "Everline Foods Pvt Ltd",
  normalizedOldName: "everline foods private limited",
  oldNameTokens: ["everline", "foods"],

  cin: "U91543WB1991PTC100411",
  state: "West Bengal",
  status: "Active"
}
```

### Why preprocess the data?

Suppose the user types `Chandika` one character at a time.

If we normalize every company name every time the user types a character, we repeatedly perform unnecessary operations.

Instead, we will preprocess all 600 records once when the application loads.

After that, only the user's new input needs normalization.

---

# 3. Step 2 — Normalize user input

Suppose the user enters:

```text
   BLUEPEAK    Infra   Pvt. LTD.
```

We will perform the following operations.

| Operation | Result |
|---|---|
| Original input | `   BLUEPEAK    Infra   Pvt. LTD.` |
| Convert to lowercase | `   bluepeak    infra   pvt. ltd.` |
| Remove punctuation | `   bluepeak    infra   pvt  ltd` |
| Remove extra spaces | `bluepeak infra pvt ltd` |
| Expand abbreviations | `bluepeak infra private limited` |

Our final normalized query becomes:

```text
bluepeak infra private limited
```

We will perform the same normalization on CSV company names during preprocessing.

## 3.1 Separate legal suffixes

Indian company names frequently contain words such as:

- Private Limited
- Pvt Ltd
- Limited
- Ltd

These words are useful for distinguishing legal names, but they are less useful for identifying the main company name.

Therefore, we will separate them during approximate matching.

| Original name | Core name | Legal suffix |
|---|---|---|
| Bluepeak Infra Private Limited | Bluepeak Infra | Private Limited |
| Bluepeak Infra India Limited | Bluepeak Infra India | Limited |
| Chandika Textiles Pvt Ltd | Chandika Textiles | Private Limited |

We will preserve `India` because it helps distinguish several near-identical companies in the dataset.

We will also preserve the complete normalized name for exact matching.

## 3.2 Tokenization

Tokenization means splitting the query into individual words.

For example:

```text
bluepeak infra india
```

Becomes:

```javascript
["bluepeak", "infra", "india"]
```

This allows us to compare individual words, which is particularly useful for incomplete and misspelled queries.

Repeated query words will be counted only once for scoring.

---

# 4. Step 3 — Identify the type of user input

We have a universal search bar, so we need to understand how to interpret the input.

| Input | Search strategy |
|---|---|
| `Chandika` | Name and old-name search |
| `Chandka` | Name and fuzzy search |
| `Everline Foods` | Name and old-name search |
| `U63241UP2023PTC100000` | Exact CIN search |
| `U63241UP` | Partial CIN search |
| `100000` | Numeric CIN search |
| `U63241UP2023PTC100001` | Exact CIN first, then approximate CIN |
| Empty input | Display filtered companies |

We can recognize complete CINs in this dataset using Regex.

```javascript
/^[A-Z]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/i
```

However, we should also recognize incomplete CINs using their digit patterns and matching company number fragments.

For ambiguous inputs, we can check both CIN and name fields.

We do not need a separate classifier for current names and previous names. We will search both independently.

---

# 5. Step 4 — Apply state and status filters

Before calculating relevance scores, we will apply the selected filters.

Suppose the user enters:

| Input | Value |
|---|---|
| Search | `Manthan Logistics` |
| State | Telangana |
| Status | Active |

We will first remove companies that do not satisfy these two filters.

Conceptually:

```javascript
const filteredCompanies = companies.filter(company => {
  return (
    (!state || company.state === state) &&
    (!status || company.status === status)
  );
});
```

Then we calculate relevance scores only for eligible companies.

### Important principle

State and status are strict conditions.

A company should never appear outside the selected filters simply because its name has a high relevance score.

---

# 6. Step 5 — Design the matching algorithm

This is the most important part of the entire project.

We will use five different matching techniques.

| Matching technique | Example query | Company word/name |
|---|---|---|
| Exact matching | `Bluepeak` | Bluepeak |
| Prefix matching | `Bluep` | Bluepeak |
| Token matching | `Bluepeak India` | Bluepeak Infra India |
| Fuzzy matching | `Blupeak` | Bluepeak |
| Order-independent matching | `Infra Bluepeak` | Bluepeak Infra |

Each technique solves a different category of test cases.

## 6.1 Exact matching

We first compare the complete normalized query against the complete normalized company name.

```javascript
if (query === company.normalizedName) {
  return 100;
}
```

For an exact previous name match:

```javascript
if (query === company.normalizedOldName) {
  return 99;
}
```

This guarantees that exact registered name matches appear first, followed by exact former name matches.

For example:

| Query | Registered name | Score |
|---|---|---:|
| Bluepeak Infra India Limited | Bluepeak Infra India Limited | 100 |
| Everline Foods Pvt Ltd | Quillon Agro India Private Limited | 99 |

If the complete name does not match exactly, we proceed to word-level matching.

## 6.2 Prefix matching

Prefix matching handles incomplete words.

For example:

| User input | Company word | Match |
|---|---|---|
| `Blue` | Bluepeak | Yes |
| `Chand` | Chandika | Yes |
| `Inf` | Infra | Yes |
| `Text` | Textiles | Yes |
| `Log` | Logistics | Yes |

We will assign a prefix match a word score of **0.90**.

An exact word match receives **1.00**.

```javascript
if (queryWord === companyWord) return 1;

if (companyWord.startsWith(queryWord)) return 0.9;
```

Prefix matching is particularly important because our application will search as the user types.

## 6.3 Fuzzy matching

When exact and prefix matching fail, we will check for spelling mistakes.

For this, I recommend using **Damerau-Levenshtein distance**, specifically its simpler Optimal String Alignment variant.

It handles four common typing mistakes.

| Mistake | Incorrect input | Correct word | Distance |
|---|---|---|---:|
| Missing character | Chandka | Chandika | 1 |
| Extra character | Chandiika | Chandika | 1 |
| Wrong character | Chandeka | Chandika | 1 |
| Swapped characters | Bluepaek | Bluepeak | 1 |

### How do we calculate word similarity?

We will use this formula:

\[
\boxed{
Similarity = 1-\frac{EditDistance}{\max(Length_1,Length_2)}
}
\]

### Example 1 — Chandka vs Chandika

```text
User word    = chandka
Company word = chandika
```

- User word length = 7
- Company word length = 8
- Edit distance = 1

\[
Similarity=1-\frac{1}{8}
\]

\[
\boxed{Similarity=0.875}
\]

Therefore, the word match score is **87.5%**.

### Example 2 — Blupeak vs Bluepeak

\[
Similarity=1-\frac{1}{8}=0.875
\]

### Example 3 — Textils vs Textiles

\[
Similarity=1-\frac{1}{8}=0.875
\]

### Example 4 — Infre vs Infra

\[
Similarity=1-\frac{1}{5}=0.8
\]

## 6.4 Limit the allowed spelling mistakes

We cannot accept every fuzzy match.

Otherwise, an unrelated search may return random companies.

We will initially use the following limits.

| Query word length | Maximum allowed edit distance |
|---|---:|
| 1–3 characters | 0 |
| 4–7 characters | 1 |
| 8 or more characters | 2 |

For example:

| Query | Company word | Distance | Accepted? |
|---|---|---:|---|
| Blupeak | Bluepeak | 1 | ✅ |
| Chandka | Chandika | 1 | ✅ |
| Textils | Textiles | 1 | ✅ |
| Inf | Infra | Prefix | ✅ |
| Cat | Bat | 1 | ❌ |
| Xyz | Agro | Too high | ❌ |

We allow fewer mistakes in short words because they can easily match unrelated words.

## 6.5 Final word-level scoring rules

| Match type | Word score |
|---|---:|
| Exact word | 1.00 |
| Prefix word | 0.90 |
| Accepted fuzzy match | Calculated similarity |
| Unrelated word | 0.00 |

We check these rules in the listed order.

---

# 7. Step 6 — Handling multiple words

Now suppose the user searches:

```text
Blupeak Inf
```

The intended company is:

```text
Bluepeak Infra Private Limited
```

After normalization and separating legal suffixes:

```javascript
queryTokens = ["blupeak", "inf"];

companyTokens = ["bluepeak", "infra"];
```

We compare each query word with the company words.

| Query word | Bluepeak | Infra | Best match |
|---|---:|---:|---:|
| Blupeak | 0.875 | 0 | 0.875 |
| Inf | 0 | 0.90 | 0.90 |

Now calculate the average word similarity.

\[
Average=\frac{0.875+0.90}{2}
\]

\[
\boxed{Average=0.8875}
\]

The overall word similarity is **88.75%**.

### What if only one word matches?

Suppose we compare the same query with Bluepeak Chemicals Private Limited.

| Query word | Bluepeak | Chemicals | Best match |
|---|---:|---:|---:|
| Blupeak | 0.875 | 0 | 0.875 |
| Inf | 0 | 0 | 0 |

Although Bluepeak matches, the user has specifically entered `Inf`.

Therefore, we should exclude this company from the primary results.

### Our matching rule

Every meaningful query word should match a distinct company word through exact, prefix or accepted fuzzy matching.

We should also ensure that one company word cannot satisfy multiple different query words.

The company name can contain additional words that the user did not enter.

For example:

| Query | Company | Accepted? |
|---|---|---|
| Bluepeak Infra | Bluepeak Infra India Limited | ✅ |
| Bluepeak India | Bluepeak Infra India Limited | ✅ |
| Infra Bluepeak | Bluepeak Infra Limited | ✅ |
| Bluepeak Infra | Bluepeak Chemicals Limited | ❌ |
| Bluepeak India Infra | Bluepeak Infra Limited | ❌ |

This prevents irrelevant results caused by matching only one common word.

---

# 8. Step 7 — Our final relevance score formula ⭐

This is the scoring system I recommend for the initial implementation.

We will reserve 100 and 99 for complete exact name matches.

For other name matches, we will calculate the score using five components.

| Component | Points |
|---|---:|
| Average word similarity | 80 |
| Word order and sequence | 10 |
| Complete core-name coverage | 5 |
| Matching legal suffix | 3 |
| Previous name adjustment | −1 |
| **Maximum non-exact score** | **98** |

### Final formula

\[
\boxed{
R=80S+O+C+L-P
}
\]

Where:

| Symbol | Meaning | Value |
|---|---|---|
| \(S\) | Average word similarity | 0 to 1 |
| \(O\) | Word order bonus | 0, 5 or 10 |
| \(C\) | Core-name coverage bonus | 0 or 5 |
| \(L\) | Legal suffix bonus | 0 or 3 |
| \(P\) | Previous name penalty | 0 or 1 |

These are proposed ranking weights. FileSure has not specified a scoring formula.

The resulting relevance score is an internal ranking value. It is not a probability that the company is correct.

## 8.1 Average word similarity — 80 points

This is the largest component because spelling and word matching are the main search requirements.

\[
WordScore=80\times AverageSimilarity
\]

| Average similarity | Points |
|---|---:|
| 1.00 | 80 |
| 0.90 | 72 |
| 0.875 | 70 |
| 0.80 | 64 |
| 0.75 | 60 |

## 8.2 Word order bonus — 10 points

Users are more likely to expect companies containing their words in the same sequence.

| Query | Company core name | Bonus |
|---|---|---:|
| Bluepeak Infra | Bluepeak Infra | +10 |
| Bluepeak Infra | Bluepeak Infra India | +10 |
| Bluepeak India | Bluepeak Infra India | +5 |
| Infra Bluepeak | Bluepeak Infra | +0 |

Rules:

- Same order and consecutive words → +10.
- Same order with additional words between them → +5.
- Different order → +0.

A single matched token receives +10 because there is no ordering conflict.

## 8.3 Core-name coverage bonus — 5 points

This bonus prioritizes companies whose core names are fully covered by the query.

Suppose the query is:

`Bluepeak Infra`

| Company core name | Query words | Company words | Bonus |
|---|---:|---:|---:|
| Bluepeak Infra | 2 | 2 | +5 |
| Bluepeak Infra India | 2 | 3 | +0 |

Both are relevant. The first one more closely matches the complete query.

## 8.4 Legal suffix bonus — 3 points

If the user explicitly enters a legal suffix, we should reward companies with the same suffix.

| Query suffix | Company suffix | Bonus |
|---|---|---:|
| Private Limited | Private Limited | +3 |
| Pvt Ltd | Private Limited | +3 |
| Limited | Limited | +3 |
| Private Limited | Limited | +0 |
| Not provided | Private Limited | +0 |

We only apply this bonus when the user provides a legal suffix.

## 8.5 Previous name adjustment — 1 point

If two companies match equally well, one through its current name and another through its previous name, we slightly prioritize the current name.

- Current name match → 0 penalty.
- Previous name match → 1 point penalty.

An exact previous name match still receives 99, so it remains above approximate current-name matches.

---

# 9. Complete ranking examples using the actual dataset

I tested the proposed scoring formula against the supplied CSV for the following examples.

## Example 1 — Incomplete company name

### User searches `Bluepeak Infra`

The dataset contains three relevant companies.

### Company A — Bluepeak Infra Private Limited

| Component | Calculation | Points |
|---|---|---:|
| Bluepeak | Exact match | 1 |
| Infra | Exact match | 1 |
| Average similarity | (1 + 1) / 2 | 1 |
| Word score | 80 × 1 | 80 |
| Order bonus | Consecutive | 10 |
| Coverage bonus | All core words covered | 5 |
| Suffix bonus | No suffix entered | 0 |

\[
R=80+10+5=\boxed{95}
\]

### Company B — Bluepeak Infra India Limited

| Component | Points |
|---|---:|
| Word score | 80 |
| Order bonus | 10 |
| Coverage bonus | 0 |
| Suffix bonus | 0 |

\[
R=80+10=\boxed{90}
\]

The additional word `India` means the query does not cover the complete core name.

### Final ranking

| Rank | Company | Score |
|---|---|---:|
| 1 | Bluepeak Infra Private Limited | **95** |
| 2 | Bluepeak Infra India Limited | **90** |
| 3 | Bluepeak Infra India Private Limited | **90** |
| — | Bluepeak Trading Private Limited | Excluded |
| — | Bluepeak Chemicals Private Limited | Excluded |

---

## Example 2 — Misspelled and incomplete company name

### User searches `Blupeak Inf`

| Query word | Company word | Match type | Score |
|---|---|---|---:|
| Blupeak | Bluepeak | Fuzzy | 0.875 |
| Inf | Infra | Prefix | 0.90 |

Average similarity:

\[
S=\frac{0.875+0.90}{2}=0.8875
\]

Word score:

\[
80\times0.8875=71
\]

For Bluepeak Infra Private Limited:

\[
R=71+10+5=\boxed{86}
\]

For Bluepeak Infra India Limited:

\[
R=71+10+0=\boxed{81}
\]

### Final ranking

| Rank | Company | Score |
|---|---|---:|
| 1 | Bluepeak Infra Private Limited | **86** |
| 2 | Bluepeak Infra India Limited | **81** |
| 3 | Bluepeak Infra India Private Limited | **81** |

Even though the user made a spelling mistake and entered an incomplete second word, we still find the relevant companies.

---

## Example 3 — Multiple spelling mistakes

### User searches `Chandka Textils`

| Query word | Correct word | Similarity |
|---|---|---:|
| Chandka | Chandika | 0.875 |
| Textils | Textiles | 0.875 |

\[
S=\frac{0.875+0.875}{2}=0.875
\]

\[
WordScore=80\times0.875=70
\]

### Final ranking from the dataset

| Rank | Company | State | Score |
|---|---|---|---:|
| 1 | Chandika Textiles Private Limited | Karnataka | 85 |
| 2 | Chandika Textiles Private Limited | Uttar Pradesh | 85 |
| 3 | Chandika Textiles Private Limited | West Bengal | 85 |
| 4 | Chandika Textiles India Private Limited | Maharashtra | 80 |
| 5 | Chandika Textiles India Private Limited | Uttar Pradesh | 80 |

All five are relevant companies.

The first three receive an additional five points because their complete core names are covered.

---

## Example 4 — Previous company name

### User searches `Everlin Foods`

Actual company information:

| Field | Value |
|---|---|
| Current name | Quillon Agro India Private Limited |
| Previous name | Everline Foods Pvt Ltd |

Word comparison:

| Query | Previous name word | Score |
|---|---|---:|
| Everlin | Everline | 0.90 |
| Foods | Foods | 1.00 |

`Everlin` is a prefix of `Everline`, so prefix matching applies.

\[
S=\frac{0.90+1}{2}=0.95
\]

\[
R=(80\times0.95)+10+5-1
\]

\[
\boxed{R=90}
\]

### Search result

**Quillon Agro India Private Limited** · Active  
Formerly known as **Everline Foods Pvt Ltd**  
West Bengal · U91543WB1991PTC100411

The company appears because its previous name matches the user's query.

---

## Example 5 — Current and previous name conflict

This is a particularly interesting case in the actual dataset.

### User searches `Quillon Agro Private Limited`

The CSV contains two companies with this exact current name, and another company has this exact previous name.

### Actual calculated ranking

| Rank | Current company name | Matched through | Score |
|---|---|---|---:|
| 1 | Quillon Agro Private Limited | Exact current name | 100 |
| 2 | Quillon Agro Private Limited | Exact current name | 100 |
| 3 | Westbrooke Foods (India) Private Limited | Exact previous name | 99 |
| 4 | Quillon Agro India Private Limited | Similar current name | 93 |
| 5 | Quillon Agro India Private Limited | Similar current name | 93 |

This example demonstrates why searching previous names independently is important.

---

## Example 6 — Reversed word order

### User searches `Infra Bluepeak`

| Company | Word score | Order bonus | Coverage | Final |
|---|---:|---:|---:|---:|
| Bluepeak Infra Private Limited | 80 | 0 | 5 | **85** |
| Bluepeak Infra India Limited | 80 | 0 | 0 | **80** |
| Bluepeak Infra India Private Limited | 80 | 0 | 0 | **80** |

The companies remain discoverable even though the word order is different.

---

# 10. How will we calculate CIN relevance?

CIN is a unique identifier, so we should use stricter matching rules.

| CIN match type | Proposed score |
|---|---:|
| Exact complete CIN | 100 |
| Exact CIN prefix | 95 |
| Exact partial CIN fragment | 90 |
| Nearly complete CIN with one mistake | 85 |
| Unrelated CIN | Excluded |

For a complete exact CIN, we immediately return the corresponding company if it satisfies the filters.

### Example

Actual CIN:

```text
U63241UP2023PTC100000
```

| User input | Match | Score |
|---|---|---:|
| `U63241UP2023PTC100000` | Exact | 100 |
| `u63241up2023ptc100000` | Exact after normalization | 100 |
| `U63241UP2023` | Prefix | 95 |
| `100000` | Partial | 90 |
| `U63241UP2023PTC100001` | One-character difference | 85 |

For approximate CIN matches, the interface should clearly display:

**Possible CIN match — please verify the company number.**

We should only perform approximate CIN matching for sufficiently long inputs, such as 20–22 characters, and when there is no exact match. This avoids suggesting unrelated companies for short numeric queries.

---

# 11. How will we calculate the final company score?

Each company can match through three different fields.

```javascript
currentNameScore
previousNameScore
cinScore
```

We will take the highest applicable score.

```javascript
const finalScore = Math.max(
  currentNameScore,
  previousNameScore,
  cinScore
);
```

### Example

| Company | Current name | Previous name | CIN | Final score |
|---|---:|---:|---:|---:|
| Company A | 95 | 0 | 0 | 95 |
| Company B | 0 | 99 | 0 | 99 |
| Company C | 85 | 70 | 0 | 85 |
| Company D | 0 | 0 | 100 | 100 |
| Company E | 0 | 0 | 0 | Excluded |

Taking the maximum prevents a company from receiving an unfair advantage simply because it matches multiple fields.

We will also store why the company matched.

```javascript
{
  company: companyData,
  score: 90,
  matchedField: "old_name",
  matchType: "prefix",
  matchedText: "Everline Foods Pvt Ltd"
}
```

This information will help us highlight matching text and explain previous name matches.

---

# 12. How will we handle companies with the same score?

This is extremely important for the FileSure dataset.

During my testing, I caught an issue in our earlier assumption.

Searching `Manthan Logistics` actually matches **seven companies**, although only five have the exact registered name Manthan Logistics Private Limited.

### Actual calculated results

| Company | State | Score |
|---|---|---:|
| Manthan Logistics Limited | Kerala | 95 |
| Manthan Logistics Private Limited | Rajasthan | 95 |
| Manthan Logistics Private Limited | Telangana | 95 |
| Manthan Logistics Private Limited | Maharashtra | 95 |
| Manthan Logistics Private Limited | Karnataka | 95 |
| Manthan Logistics Private Limited | Telangana | 95 |
| Manthan Logistics India Private Limited | Rajasthan | 90 |

We need a consistent tie-breaking strategy.

I recommend the following sorting order:

1. Higher relevance score.
2. Alphabetical registered company name.
3. Alphabetical state.
4. Company number.

```javascript
results.sort((a, b) =>
  b.score - a.score ||
  a.name.localeCompare(b.name) ||
  a.state.localeCompare(b.state) ||
  a.cin.localeCompare(b.cin)
);
```

We should avoid automatically prioritizing active companies, higher capital or newer companies because the user may specifically be searching for an older or inactive company.

The user's selected filters can handle those preferences.

---

# 13. How will we handle the remaining edge cases?

| Edge case | Proposed solution |
|---|---|
| Empty input | Return all filtered companies |
| Only whitespace | Treat as empty input |
| Special characters only | Show helpful invalid-input message |
| `BluepeakInfra` | Compare compact names without spaces |
| `Blue peak Infra` | Attempt compact-name matching |
| `Pvt Ltd` only | Search using legal suffix |
| Repeated words | Deduplicate query tokens |
| Very long input | Limit expensive fuzzy comparisons and show guidance |
| Extremely short input | Prefix matching without fuzzy matching |
| Random text | Exclude failed matches |
| Missing old name | Skip previous name scoring |
| Same company matching two fields | Keep only highest score |
| Identical registered names | Preserve all unique CIN records |
| Exact CIN conflicting with filters | Show no results and suggest clearing filters |
| No matching company | Suggest fewer words, spelling correction or filter reset |
| Rapid typing | Update results using the latest query |
| Pagination | Apply after filtering and ranking |

Compact-name matching should be a fallback for spacing mistakes. We should test it carefully because removing spaces can sometimes make unrelated names look similar.

---

# 14. Complete algorithm in pseudocode

This is how our final search function will conceptually work.

```javascript
function searchCompanies(query, state, status) {

  // 1. Normalize user input
  const normalizedQuery = normalize(query);

  // 2. Apply state and status filters
  const eligibleCompanies = applyFilters(
    companies,
    state,
    status
  );

  // 3. Handle empty input
  if (!query.trim()) {
    return eligibleCompanies;
  }

  // 4. Handle invalid or excessively long input
  if (!isValidQuery(normalizedQuery)) {
    return [];
  }

  // 5. Identify search intent
  const searchType = detectInputType(query);

  // 6. Handle exact CIN lookup
  const exactCompany = findExactCIN(query);

  if (exactCompany) {
    return satisfiesFilters(exactCompany, state, status)
      ? [exactCompany]
      : [];
  }

  const results = [];

  // 7. Calculate relevance for every eligible company
  for (const company of eligibleCompanies) {

    const currentNameScore = scoreName(
      normalizedQuery,
      company.name
    );

    const previousNameScore = scoreOldName(
      normalizedQuery,
      company.oldName
    );

    const cinScore = scoreCIN(
      query,
      company.cin,
      searchType
    );

    const finalScore = Math.max(
      currentNameScore,
      previousNameScore,
      cinScore
    );

    // 8. Keep relevant results
    if (finalScore > 0) {
      results.push({
        ...company,
        score: finalScore
      });
    }
  }

  // 9. Rank companies
  results.sort(compareResults);

  // 10. Return ranked companies
  return results;
}
```

This is conceptual pseudocode. We will implement the individual scoring functions separately when we start development.

---

# 15. Should we use Fuse.js or implement our own algorithm?

After examining the actual dataset and testing this scoring approach, **I would now recommend implementing our own small scoring algorithm for this assignment.**

Earlier, I suggested a hybrid approach using Fuse.js. However, the scoring rules we have developed give us specific control over several important requirements.

| Requirement | Custom algorithm | Fuse.js |
|---|---|---|
| Exact match priority | Explicit control | Additional configuration |
| Previous name ranking | Explicit control | Weighted fields |
| CIN-specific rules | Explicit control | Custom handling required |
| Word order bonus | Explicit control | Additional logic |
| Legal suffix handling | Explicit control | Preprocessing required |
| Fuzzy matching | Implement or use a small distance library | Built in |
| Explainable ranking | Straightforward | Requires understanding library scoring |
| Live interview modifications | Easy to adjust individual weights | Depends on configuration |

We can implement the ranking ourselves and optionally use a small, tested edit-distance library for spelling similarity.

With only 600 companies, we do not need an external search engine or complicated indexing infrastructure.

---

# 16. Final algorithm summary

Our proposed search algorithm is a **rule-based, weighted relevance ranking algorithm with token-level fuzzy matching**.

| Component | Our decision |
|---|---|
| Exact CIN | 100, direct lookup |
| Exact current name | 100 |
| Exact previous name | 99 |
| Exact word similarity | 1.00 |
| Prefix word similarity | 0.90 |
| Fuzzy word similarity | Normalized edit distance |
| Average word similarity weight | 80 points |
| Word order bonus | 10 points |
| Core-name coverage bonus | 5 points |
| Legal suffix bonus | 3 points |
| Previous name penalty | 1 point |
| Unmatched meaningful words | Exclude from primary results |
| Duplicate company names | Preserve separate CINs |
| Tie-breaking | Name, state, CIN |
| Filters | Strict conditions |

### Final scoring formula

\[
\boxed{
Relevance=80S+O+C+L-P
}
\]

The name-scoring examples above were checked against the actual dataset. The remaining rules, including CIN typo handling, spacing variations, suffix-only queries and extreme inputs, still need implementation and testing. The weights are initial design decisions that we can refine based on those tests.

**One important recommendation:** We should keep the numerical relevance scores internal. The user only needs to see correctly ranked companies, highlighted matching text, previous name explanations and possible-match indicators. A score such as 86 could otherwise be mistaken for an 86% probability of identifying the correct legal entity.

## You — Dec 25, 2026, 6:03 PM

now build one full document which includes all our decisions how we designing the searching algorithm and everything including UI and everything for the development which i can deploy that my application to cloud as well .

## ChatGPT — Dec 25, 2026, 6:03 PM

I’ll put together one development-ready document covering the search rules, UI, tests, and deployment. I’ll also check the scoring examples against the CSV and verify the hosting steps so the document can guide the build.

## ChatGPT — Dec 25, 2026, 6:04 PM

I confirmed the ranking examples and found a useful test for the UI. `Lotusfield Healthcare Pvt Ltd` matches one current name and two former names. I’ll include it alongside desktop and mobile layouts that show why each company appeared.

## ChatGPT — Dec 25, 2026, 6:06 PM

The desktop and mobile layouts are drafted. I’ve also made two edge cases explicit in the search rules. A mistyped CIN gets a verification warning, and an exact CIN hidden by a filter prompts the visitor to clear that filter.

## ChatGPT — Dec 25, 2026, 6:08 PM

The guide now covers local setup, GitHub, Vercel and signed-out access checks. I’m turning the earlier 112 cases into a checklist with expected outcomes, so you can use it during development and distinguish proposed tests from checks already run.

## ChatGPT — Dec 25, 2026, 6:10 PM

I've created a **17-page development specification** consolidating all our decisions for the FileSure assignment.

### [FileSure-Development-Guide.pdf](sandbox:/mnt/data/FileSure-Development-Guide.pdf)

The document includes:

| Section | Coverage |
|---|---|
| Project requirements | Objectives, scope and expected functionality |
| Dataset analysis | CSV structure, validation and preprocessing |
| UI/UX design | Desktop and mobile mockups, colours, typography and layouts |
| Search algorithm | Normalization, tokenization and fuzzy matching |
| Relevance scoring | Mathematical formulas, weights and worked examples |
| Edge cases | Duplicate companies, incorrect CINs and invalid inputs |
| Technical architecture | React, TypeScript, Vite, Tailwind CSS and folder structure |
| Development setup | Installation commands and configuration |
| Cloud deployment | Step-by-step GitHub and Vercel deployment |
| Testing | All 112 anticipated test cases with expected outcomes |
| Submission | README, video walkthrough and AI chat requirements |

I've also verified the ranking examples against FileSure's actual 600-company dataset.

**You can use this document as the master reference for development**, including providing it to Cursor, Claude or Codex as your project specification.

The document covers implementation and deployment instructions. The application itself has yet to be built and deployed.

## You — Dec 26, 2026, 7:46 PM

```text
I am submitting my FileSure Company Search take-home assignment.

As part of the submission requirements, I need to export this
entire conversation as an original, unedited Markdown (.md) file.

The company explicitly requires the original AI conversation
history and prohibits AI-generated reconstructions of chats.

Therefore:

- Do not rewrite or reproduce this conversation.
- Do not summarize any messages.
- Do not modify my prompts or your responses.
- Do not generate a reconstructed Markdown transcript.
- Do not remove mistakes, corrections or repeated questions.

Instead, guide me through exporting this original conversation
using a suitable browser extension or native export functionality.

The exported file should preserve:

1. Every user message in full.
2. Every AI response in full.
3. Original chronological order.
4. Original spelling and grammatical mistakes.
5. All code blocks and formatting.
6. All follow-up questions and corrections.
7. All discussions, including rejected approaches and mistakes.

Also explain how to verify that the exported Markdown file is
complete and how to generate a publicly accessible share link
for this conversation.

 produce one downloadable markdown file 
```

## ChatGPT — Dec 26, 2026, 7:46 PM

I’ll check ChatGPT’s current export and sharing options, then make one downloadable Markdown guide. I’ll keep the conversation out of that file so it can’t be mistaken for an original export.

## ChatGPT — Dec 26, 2026, 7:47 PM

I found an important limit for submission. If this chat is in a ChatGPT Business workspace, FileSure reviewers outside that workspace won’t be able to open its share link. The guide includes a signed-out access test and a fallback for restricted chats.

## ChatGPT — Dec 26, 2026, 7:48 PM

[FileSure-Chat-Export-Instructions.md](sandbox:/mnt/data/FileSure-Chat-Export-Instructions.md)

This downloadable Markdown file contains step-by-step instructions for:

- Exporting the original conversation using [GPT Exporter for Chrome](https://chromewebstore.google.com/detail/gpt-exporter/nandcpohedocaebleapnfkihlgfdcbjp).
- Preserving messages, code blocks and formatting.
- Verifying completeness and chronological order.
- Creating and testing a public ChatGPT share link.
- Submitting the verified conversation to FileSure.

**I have deliberately avoided reconstructing or rewriting your conversation.** The downloaded file contains export instructions only.

**Important:** If this conversation belongs to a ChatGPT Team/Business workspace, external reviewers cannot access its shared link. Check this before submission. genui{"citation":{"ref":"turn130148334view1"}}

---

*Exported by GPT Exporter*

[danbenba.dev](https://danbenba.dev)