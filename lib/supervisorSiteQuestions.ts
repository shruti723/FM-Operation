export const supervisorSiteQuestions = [
    {
        section: "Basic Details",
        questions: [
            {
                question: "Date Time of Assessment",
                type: "text",
                required: true,
                readonly: true,
            },
            {
                question: "Site Name",
                type: "text",
                required: true,
                readonly: true,
            },
            {
                question: "Name of Site Supervisor",
                type: "text",
                required: true,
            },
            {
                question: "Was work started on time today?",
                type: "yesno",
                required: true,
            },
        ],
    },
    {
        section: "Staff Attendance",
        questions: [
            {
                question: "How many housekeeping staff were present today?",
                type: "number",
                required: true,
            },
            {
                question: "Is any staff on weekly off?",
                type: "yesno",
                required: true,
            },
            {
                question: "Were all required staff present as per duty plan?",
                type: "yesno",
                required: true,
            },
            {
                question: "Was attendance recorded properly?",
                type: "yesno",
                required: true,
            },
            {
                question: "Were staff wearing proper uniform / ID card, if applicable?",
                type: "select",
                options: ["Yes", "No", "Not Applicable"],
                required: true,
            },
        ],
    },
    {
        section: "Housekeeping Work",
        questions: [
            { question: "Was office cleaning completed properly today?", type: "yesno", required: true },
            { question: "Were toilets / washrooms cleaned properly?", type: "yesno", required: true },
            { question: "Were tables, chairs, doors, windows, and office furniture dusted?", type: "yesno", required: true },
            { question: "Were entrance, corridor, reception, and common areas cleaned?", type: "yesno", required: true },
            { question: "Was garbage collected and disposed of properly?", type: "yesno", required: true },
            { question: "Is any cleaning work still pending?", type: "yesno", required: true },
            { question: "Mention area and reason.", type: "textarea" },
        ],
    },
    {
        section: "Material & Consumables",
        questions: [
            { question: "Are cleaning materials available in sufficient quantity?", type: "yesno", required: true },
            { question: "Are toilet consumables available?", type: "yesno", required: true },
            { question: "Is there any shortage of housekeeping material?", type: "yesno", required: true },
        ],
    },
    {
        section: "Drinking Water & Pantry",
        questions: [
            { question: "Is drinking water available for staff and visitors?", type: "yesno", required: true },
            { question: "Were water jars / bottles supplied as required?", type: "yesno", required: true },
            { question: "Is the drinking water area clean?", type: "yesno", required: true },
            { question: "Was tea / coffee service provided as required?", type: "select", options: ["Yes", "No", "Not Required Today"], required: true },
            { question: "Was pantry area clean and organized?", type: "yesno", required: true },
            { question: "Were meeting refreshments provided, if required?", type: "select", options: ["Yes", "No", "Not Required Today"], required: true },
        ],
    },
    {
        section: "Equipment & Safety",
        questions: [
            { question: "Are cleaning tools and equipment in working condition?", type: "yesno", required: true },
            { question: "Is any equipment damaged or not working?", type: "yesno", required: true },
            { question: "Were staff following basic safety while working?", type: "yesno", required: true },
            { question: "Were wet floor / caution boards used during cleaning, if required?", type: "select", options: ["Yes", "No", "Not Applicable"], required: true },
            { question: "Was any unsafe condition noticed at site?", type: "yesno", required: true },
        ],
    },
    {
        section: "Client Complaint & Final Status",
        questions: [
            { question: "Did any MPIDC officer / client give complaint or observation today?", type: "yesno", required: true },
            {
                question: "Any support required from head office?",
                type: "yesno",
                required: true,
            },
        ],
    },
]