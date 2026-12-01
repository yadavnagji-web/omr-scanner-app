export type Language = 'en' | 'hi';

export const translations = {
  en: {
    appTitle: 'OMR Sheet Scanner',
    appSubtitle: 'ClassGrade 100-Question Form V2 Desktop Scanner & Evaluation System',
    brandName: 'OMR Sheet Scanner',
    developerInfo: 'Designed by NAGJI YADAV SAKODARA, V SAKODARA, P CHIKHALI, D DUNGARPUR RAJASTHAN, PIN 314030',
    helpContact: 'Help No: 9982151938',
    
    // Navigation
    dashboard: 'Dashboard',
    omrScanner: 'OMR Scanner',
    uploadSheets: 'Upload Sheets',
    answerKey: 'Answer Key',
    results: 'Results',
    questionAnalysis: 'Question Analysis',
    userManual: 'User Manual',
    templateInfo: 'ClassGrade Template',
    settings: 'Settings',
    testMode: 'Test Generator',
    
    // Dashboard & Exam Profile
    examProfile: 'Active Exam Profile',
    selectClass: 'Select Class',
    quizName: 'Quiz / Exam Name',
    examDate: 'Exam Date',
    totalSheets: 'Total Sheets Scanned',
    processed: 'Successfully Processed',
    needsReview: 'Needs Review',
    averageScore: 'Average Score',
    passRate: 'Pass Percentage',
    highestScore: 'Highest Score',
    lowestScore: 'Lowest Score',
    
    // Scanner
    uploadPrompt: 'Drag and drop OMR sheet files here, or click to browse',
    uploadNote: 'Supports Single PDF, Bulk Multi-Page PDF (e.g. 100+ pages), JPG, PNG',
    startScan: 'Start Scan',
    processAllPages: 'Process All Pages',
    singlePageVerify: 'Verify First Page',
    templateDetected: 'Template Detected: ClassGrade Form V2',
    alignmentStatus: 'Alignment Check',
    questionsCount: '100 Questions (5 Options: A, B, C, D, E)',
    studentIdFormat: 'Student ID Checked Per Page (OMR Bubbles)',
    
    // Tables & Results
    studentId: 'Student ID',
    name: 'Name',
    class: 'Class',
    score: 'Score',
    percentage: 'Percentage',
    status: 'Status',
    correct: 'Correct',
    wrong: 'Wrong',
    blank: 'Blank',
    multiple: 'Multiple',
    actions: 'Actions',
    review: 'Review / Edit',
    viewSheet: 'View Sheet',
    printReport: 'Print Report',
    delete: 'Delete',
    
    // Statuses
    pass: 'PASS',
    fail: 'FAIL',
    valid: 'Valid',
    needsReviewBadge: 'Needs Review',
    alignmentFailed: 'Alignment Failed',
    
    // Exports
    exportExcel: 'Export Excel',
    exportCsv: 'Export CSV',
    exportPdf: 'Export PDF',
    print: 'Print',
    
    // Manual Alignment
    manualAlignment: 'Manual Alignment',
    clickCornersPrompt: 'Click the 4 corner alignment markers in order: Top-Left, Top-Right, Bottom-Left, Bottom-Right.',
    resetPoints: 'Reset Points',
    applyAlignment: 'Apply Alignment',
    
    // Manual Correction
    manualCorrection: 'Manual Answer Correction',
    correctionNote: 'If the software misread any bubble or pencil smudge, click an option to correct it. Score updates automatically.',
    saveCorrection: 'Save Corrections',
    
    // Answer Key
    saveKey: 'Save Answer Key',
    clearKey: 'Clear Key',
    importCsvKey: 'Import CSV Key',
    keyHelp: 'Click bubbles below to set correct answers (A-E) or upload CSV format: Question,Answer',
    
    // Settings
    scoringRules: 'Scoring Rules',
    marksPerCorrect: 'Marks per Correct Answer',
    negativeMarks: 'Negative Marks per Wrong Answer',
    blankMarks: 'Marks for Blank Question',
    passThresholdPct: 'Minimum Passing Percentage (%)',
    thresholdConfig: 'OMR Darkness Thresholds',
    emptyThreshold: 'Empty Bubble Threshold',
    filledThreshold: 'Filled Bubble Threshold',
    ambiguousThreshold: 'Ambiguous Threshold',
    confidenceThreshold: 'Confidence Threshold (%)',
    saveSettings: 'Save Settings',
    
    // Test Generator
    generateSynthetic: 'Generate Synthetic Test Sheets',
    testNote: 'Quickly test the OpenCV pipeline with realistic simulated student sheets.',
    generateSingle: 'Generate Single Test Sheet',
    generateBulk: 'Generate Bulk 10-Page Test PDF',
    runTestNow: 'Generate & Scan Now'
  },
  hi: {
    appTitle: 'ओएमआर शीट स्कैनर',
    appSubtitle: 'क्लासग्रेड 100-प्रश्न फॉर्म वी2 डेस्कटॉप स्कैनर एवं मूल्यांकन प्रणाली',
    brandName: 'ओएमआर शीट स्कैनर (ClassGrade)',
    developerInfo: 'Designed by NAGJI YADAV SAKODARA, V SAKODARA, P CHIKHALI, D DUNGARPUR RAJASTHAN, PIN 314030',
    helpContact: 'हेल्पलाइन नंबर: 9982151938',
    
    // Navigation
    dashboard: 'डैशबोर्ड',
    omrScanner: 'ओएमआर स्कैनर',
    uploadSheets: 'शीट अपलोड करें',
    answerKey: 'उत्तर कुंजी (Answer Key)',
    results: 'परिणाम सूची',
    questionAnalysis: 'प्रश्न विश्लेषण',
    userManual: 'उपयोगकर्ता मार्गदर्शिका (Manual)',
    templateInfo: 'क्लासग्रेड टेम्पलेट',
    settings: 'सेटिंग्स',
    testMode: 'परीक्षण जनरेटर',
    
    // Dashboard & Exam Profile
    examProfile: 'परीक्षा एवं कक्षा विवरण',
    selectClass: 'कक्षा चुनें (Class)',
    quizName: 'परीक्षा / विषय का नाम',
    examDate: 'परीक्षा तिथि (Date)',
    totalSheets: 'कुल जांची गई शीट',
    processed: 'सफलतापूर्वक जांची गई',
    needsReview: 'समीक्षा आवश्यक (Review)',
    averageScore: 'औसत अंक (Average)',
    passRate: 'उत्तीर्ण प्रतिशत (Pass %)',
    highestScore: 'उच्चतम अंक',
    lowestScore: 'न्यूनतम अंक',
    
    // Scanner
    uploadPrompt: 'ओएमआर शीट पीडीएफ या फोटो यहाँ खींचें या चुनें',
    uploadNote: 'सिंगल पीडीएफ, बहु-पृष्ठीय पीडीएफ (उदा. 100+ पेज), जेपीजी, पीएनजी समर्थित',
    startScan: 'स्कैन शुरू करें',
    processAllPages: 'सभी पृष्ठ स्कैन करें',
    singlePageVerify: 'पहला पृष्ठ सत्यापित करें',
    templateDetected: 'पहचाना गया टेम्पलेट: ClassGrade Form V2',
    alignmentStatus: 'अलाइनमेंट जाँच',
    questionsCount: '100 प्रश्न (5 विकल्प: A, B, C, D, E)',
    studentIdFormat: 'प्रति पेज छात्र आईडी चेक की जाती है (OMR Bubbles)',
    
    // Tables & Results
    studentId: 'छात्र आईडी',
    name: 'नाम',
    class: 'कक्षा',
    score: 'प्राप्तांक',
    percentage: 'प्रतिशत',
    status: 'स्थिति',
    correct: 'सही',
    wrong: 'गलत',
    blank: 'खाली',
    multiple: 'अमान्य/दोहरा',
    actions: 'क्रियाएं',
    review: 'समीक्षा / सुधार',
    viewSheet: 'शीट देखें',
    printReport: 'प्रिंट रिपोर्ट',
    delete: 'हटाएं',
    
    // Statuses
    pass: 'उत्तीर्ण (PASS)',
    fail: 'अनुत्तीर्ण (FAIL)',
    valid: 'मान्य',
    needsReviewBadge: 'समीक्षा जरूरी',
    alignmentFailed: 'अलाइनमेंट विफल',
    
    // Exports
    exportExcel: 'एक्सेल डाउनलोड',
    exportCsv: 'सीएसवी डाउनलोड',
    exportPdf: 'पीडीएफ डाउनलोड',
    print: 'प्रिंट करें',
    
    // Manual Alignment
    manualAlignment: 'मैन्युअल अलाइनमेंट',
    clickCornersPrompt: 'शीट के 4 कोनों के मार्कर पर क्रम से क्लिक करें: ऊपर-बायां, ऊपर-दायां, नीचे-बायां, नीचे-दायां।',
    resetPoints: 'रीसेट करें',
    applyAlignment: 'अलाइन करें',
    
    // Manual Correction
    manualCorrection: 'उत्तर सुधारें (मैन्युअल करेक्शन)',
    correctionNote: 'यदि किसी प्रश्न का गोला गलत पहचाना गया हो, तो सही विकल्प पर क्लिक करें। अंक अपने-आप अपडेट होंगे।',
    saveCorrection: 'सुधार सहेजें',
    
    // Answer Key
    saveKey: 'उत्तर कुंजी सहेजें',
    clearKey: 'कुंजी साफ़ करें',
    importCsvKey: 'CSV से आयात करें',
    keyHelp: 'सही उत्तर सेट करने के लिए नीचे दिए गए गोलों (A-E) पर क्लिक करें या CSV फ़ाइल अपलोड करें।',
    
    // Settings
    scoringRules: 'अंकन नियम (Scoring Rules)',
    marksPerCorrect: 'प्रत्येक सही उत्तर के अंक',
    negativeMarks: 'गलत उत्तर पर काटे जाने वाले अंक (Negative)',
    blankMarks: 'खाली छोड़े गए प्रश्न के अंक',
    passThresholdPct: 'न्यूनतम उत्तीर्ण प्रतिशत (%)',
    thresholdConfig: 'ओएमआर बबल थ्रेशोल्ड',
    emptyThreshold: 'खाली बबल थ्रेशोल्ड',
    filledThreshold: 'भरा हुआ बबल थ्रेशोल्ड',
    ambiguousThreshold: 'संदेहास्पद थ्रेशोल्ड',
    confidenceThreshold: 'विश्वास स्तर थ्रेशोल्ड (%)',
    saveSettings: 'सेटिंग्स सुरक्षित करें',
    
    // Test Generator
    generateSynthetic: 'सिंथेटिक टेस्ट शीट बनाएं',
    testNote: 'कंप्यूटर द्वारा बनाई गई शीटों के साथ स्कैनर की सटीकता तुरंत जांचें।',
    generateSingle: 'एक टेस्ट शीट बनाएं',
    generateBulk: '10-पेज की टेस्ट पीडीएफ बनाएं',
    runTestNow: 'बनाएं और स्कैन करें'
  }
};
