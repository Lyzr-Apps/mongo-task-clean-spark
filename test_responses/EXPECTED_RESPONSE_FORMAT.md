# Task Prioritization Agent - Expected Response Format

Based on analysis of existing schema file at:
`/app/nextjs-project/response_schemas/task_prioritization_agent_response.json`

---

## Response Type: NATURAL LANGUAGE TEXT

The agent does **NOT** return structured JSON data. It returns conversational text responses.

---

## Typical Response Structure

```
[Conversational introduction]

🔥 HIGH PRIORITY TASKS:

1. [Task Name] (Priority: X/10)
   - Deadline: [Date]
   - Complexity: [High/Medium/Low]
   - Impact: [Description]
   - Recommendation: [Action to take]

2. [Task Name] (Priority: X/10)
   - [Similar structure]

🟠 MEDIUM PRIORITY TASKS:

3. [Task Name] (Priority: X/10)
   - [Similar structure]

🟢 LOWER PRIORITY TASKS:

4. [Task Name] (Priority: X/10)
   - [Similar structure]

[Productivity Tips or Suggestions]

[Closing question or offer to help further]
```

---

## Example Actual Response

From the `raw_test_response` field in the existing schema:

```
As a Task Intelligence Assistant, I'm ready to help you manage and
prioritize tasks effectively. Since no specific tasks or context have
been provided, I'll give you a sample demonstration of how I typically
analyze and prioritize tasks.

Sample Task Priority Analysis:

🔥 High Priority Tasks:
1. Project Quarterly Report (Priority: 9/10)
   - Deadline: End of this week
   - Complexity: High
   - Impact: Critical for management review
   - Recommendation: Allocate focused time immediately

2. Client Proposal Finalization (Priority: 8/10)
   - Deadline: In 3 days
   - Complexity: Medium
   - Dependencies: Requires team input
   - Recommendation: Schedule collaborative review sessions

🟠 Medium Priority Tasks:
3. Team Performance Evaluations (Priority: 6/10)
   - Deadline: Next week
   - Complexity: Medium
   - Recommendation: Begin drafting, allocate 2-3 hours

🟢 Lower Priority Tasks:
4. Training Module Update (Priority: 4/10)
   - Deadline: End of month
   - Complexity: Low
   - Recommendation: Work on during less intensive periods

Productivity Tips:
- Block dedicated time for high-priority tasks
- Use time-blocking technique
- Minimize distractions during critical work

Would you like me to elaborate on any aspect of task prioritization
or productivity strategies?
```

---

## Response Characteristics

### Formatting
- Uses emoji bullets (🔥, 🟠, 🟢)
- Uses numbered lists
- Uses bullet points (-)
- Conversational tone

### Content Elements
1. **Priority Tiers** - High, Medium, Low
2. **Numeric Scores** - X/10 format
3. **Task Attributes**
   - Deadline
   - Complexity
   - Impact
   - Dependencies (sometimes)
4. **Recommendations** - Specific actions
5. **Context** - Reasoning for priority
6. **Tips** - Additional productivity advice
7. **Follow-up** - Questions or offers to help

### Language Style
- Professional but friendly
- Actionable recommendations
- Clear reasoning
- Encourages user engagement

---

## UI Implementation Implications

### Display Strategy
1. **Primary Display:** Text area with preserved formatting
2. **Optional Enhancement:** Parse and highlight priorities
3. **Markdown Rendering:** Convert formatting to HTML
4. **Fallback:** Plain text display if parsing fails

### Parsing Approach (Optional)
```javascript
// Pseudocode for parsing
const response = agentResponse.result?.response || agentResponse;

// Extract priority sections
const highPriority = extractSection(response, /🔥.*?:/);
const mediumPriority = extractSection(response, /🟠.*?:/);
const lowPriority = extractSection(response, /🟢.*?:/);

// Extract individual tasks
const tasks = extractTasks(response, /\d+\.\s+(.+?)\s+\(Priority:\s+(\d+)\/10\)/);

// Display formatted or raw
displayFormatted(tasks) || displayRaw(response);
```

### Recommended UI Components
1. **Chat Interface** - Most natural for conversational responses
2. **Markdown Viewer** - For formatted text display
3. **Task Cards** - If parsing into structured data
4. **Text Area** - Fallback for raw display

---

## API Wrapper Format (Expected)

While the agent returns text, the API likely wraps it:

```json
{
  "status": "success",
  "result": {
    "response": "[Full natural language text here]",
    "action_taken": "Task prioritization analysis",
    "data": {},
    "suggestions": []
  },
  "metadata": {
    "agent_name": "Task Prioritization Agent",
    "timestamp": "2026-01-28T21:00:00Z"
  }
}
```

The actual agent output is in `result.response` as a string.

---

## Testing Recommendations

### Manual Testing Checklist
- [ ] Test with realistic task data
- [ ] Verify emoji rendering
- [ ] Check priority score parsing
- [ ] Validate recommendation extraction
- [ ] Test with various task quantities (1, 5, 10, 20+)
- [ ] Test edge cases (no due dates, missing tags, etc.)

### Production Considerations
- Network timeout handling
- Response parsing error handling
- Fallback display for malformed responses
- User-friendly error messages
- Loading states during API calls

---

## Conclusion

The Task Prioritization Agent returns **natural language text responses**, not structured JSON. The UI should be designed to display conversational text with optional parsing for enhanced presentation.

**Key Takeaway:** Build a chat-like interface with text display as the primary feature.
