export const dashboardGuide = [
  {
    title: "Review Policy Statistics",
    detail:
      "The dashboard is the overview page for uploaded, reviewed, compliant, and conflicting policy counts.",
    points: [
      "Use Uploaded Policies to confirm how many documents are available in the system.",
      "Use Reviewed, Needs Review, and Conflicts counts to identify pending compliance work.",
      "Start here before opening detail pages so you know which workflow needs attention first.",
    ],
  },
  {
    title: "Monitor Compliance Metrics",
    detail:
      "The compliance cards summarize real-time compliance rates and overall review quality.",
    points: [
      "Use the Compliant card to see how many reviewed policies currently meet expectations.",
      "Flip the compliance card to inspect the average compliance score across reviewed policies.",
      "Use these metrics to judge whether recent reviews are improving overall policy health.",
    ],
  },
  {
    title: "Follow Conflicts And Updates",
    detail:
      "The lower cards help you stay aware of new regulatory changes and contradiction risks.",
    points: [
      "Use the Conflicts count to spot overlapping or contradictory policies that need comparison.",
      "Use Regulatory Updates to stay informed about changes that may affect policy reviews.",
      "Check both sections together to prioritize which compliance issues need action next.",
    ],
  },
  {
    title: "Check Scheduler Status",
    detail:
      "The Compliance Scheduler card shows whether automated compliance checks are enabled and when the next run is planned.",
    points: [
      "Use the enabled status to confirm whether automated monitoring is active.",
      "Use the next run time to track upcoming scheduled compliance checks.",
      "Refresh the scheduler card after changes so the dashboard reflects the latest schedule.",
    ],
  },
];

export const checkPolicyGuide = [
  {
    title: "Upload Or Select A Policy",
    detail:
      "Start by uploading a new file or selecting an existing policy from the dropdown for analysis.",
    points: [
      "Use Upload New Policy when the document is not yet in the system.",
      "Use Enter policy URL if you want to analyze a hosted document reference.",
      "Choose an existing policy when you want to re-run compliance analysis.",
    ],
  },
  {
    title: "Choose Focus Areas",
    detail:
      "The right-side focus area panel controls which regulatory themes are included in the analysis.",
    points: [
      "Select only the focus areas relevant to the policy under review.",
      "Use Select All or Deselect All to speed up repeated reviews.",
      "A focused selection usually makes the issue list easier to action.",
    ],
  },
  {
    title: "Review And Remediate Issues",
    detail:
      "After analysis, inspect the report, issue cards, and remediation suggestions in sequence.",
    points: [
      "Check the compliance score and executive summary first.",
      "Read each issue's regulatory assessments and recommendation before applying a fix.",
      "Use Fix using AI to generate remediation guidance and then export the updated PDF if needed.",
    ],
  },
];

export const conflictsGuide = [
  {
    title: "Pick Two Policies",
    detail:
      "Choose two different policy documents from the dropdowns before running a comparison.",
    points: [
      "Use the first selector for the baseline policy.",
      "Use the second selector for the policy you want to compare against.",
      "The page blocks duplicate selection to avoid invalid comparisons.",
    ],
  },
  {
    title: "Run Conflict Detection",
    detail:
      "Start the comparison to identify contradictions, duplicates, and outdated overlaps.",
    points: [
      "The summary cards update after each successful comparison.",
      "Use Total Conflicts to understand overall workload.",
      "Use type-specific cards to spot the most urgent conflict category.",
    ],
  },
  {
    title: "Inspect Detected Conflicts",
    detail:
      "Use the detected conflict list to open detailed side-by-side comparisons for resolution.",
    points: [
      "Click any conflict card to open the comparison modal.",
      "Review severity, dates, and descriptions before deciding next actions.",
      "Use Clear All only when you intentionally want to reset the saved comparison history.",
    ],
  },
];

export const policyDatabaseGuide = [
  {
    title: "Use Tabs By Workflow State",
    detail:
      "Each tab groups policies by the current stage of the review lifecycle.",
    points: [
      "Approved Policies contains finalized documents.",
      "Reviewed Policies shows items already checked but not necessarily approved.",
      "Needs Review and Uploaded help triage pending work.",
    ],
  },
  {
    title: "Manage Policy Records",
    detail:
      "Open the relevant tab first, then work on the records shown in that state-specific view.",
    points: [
      "Use Uploaded Policies to verify newly added files are present.",
      "Use Needs Review to focus on documents requiring approver attention.",
      "Switch tabs instead of searching across unrelated stages.",
    ],
  },
  {
    title: "Progress Reviews Efficiently",
    detail:
      "Move from uploaded to reviewed to approved states as the compliance workflow advances.",
    points: [
      "Start with the oldest or highest-risk policies in Needs Review.",
      "Confirm supporting details before changing workflow status.",
      "Use the database page as the operational hub for document review tracking.",
    ],
  },
];

export const readabilityGuide = [
  {
    title: "Select Document And Audience",
    detail:
      "Choose both a policy document and a target audience before starting readability analysis.",
    points: [
      "Policy selection defines which document is evaluated.",
      "Target Audience changes how readability is interpreted for that reader group.",
      "The page will not run analysis until both fields are selected.",
    ],
  },
  {
    title: "Run And Compare Results",
    detail:
      "Use Analyze Readability to generate section-wise readability output for the chosen document.",
    points: [
      "Review the policy name and selected audience in the result header.",
      "Each section row shows multiple pills for readability metrics or flags.",
      "Compare sections to spot areas that need simplification.",
    ],
  },
  {
    title: "Maintain Analysis Data",
    detail:
      "Use the header actions to keep readability data current and clean while iterating.",
    points: [
      "Refresh reloads the latest saved inputs and analysis.",
      "Clear Analysis removes stored readability results when you want a clean state.",
      "Re-run the analysis after content changes to validate improvements.",
    ],
  },
];

export const chatGuide = [
  {
    title: "Start Or Resume A Conversation",
    detail:
      "Use the sidebar to open an existing chat or create a new one for a fresh policy discussion.",
    points: [
      "Existing chats remain available in the left sidebar.",
      "Use New Chat to start a separate thread for a different policy topic.",
      "The home view appears until you select or create a chat.",
    ],
  },
  {
    title: "Ask Policy-Focused Questions",
    detail:
      "Use the chat window to ask for summaries, clarifications, and workflow guidance.",
    points: [
      "Keep prompts specific to the policy or compliance issue you are working on.",
      "Use follow-up questions to narrow down unclear sections.",
      "Treat the chat as a support workflow alongside the analysis pages.",
    ],
  },
  {
    title: "Use Suggestions To Move Faster",
    detail:
      "The home screen suggestions help you kick off common policy assistance tasks quickly.",
    points: [
      "Pick a suggestion to seed a new conversation.",
      "Use separate chats for different topics to keep context cleaner.",
      "Return to past chats when you need to revisit previous guidance.",
    ],
  },
];
