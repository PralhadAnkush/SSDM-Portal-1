export type AppLanguage = 'en' | 'mr';

export const TRANSLATIONS = {
  en: {
    // Header & Navigation
    collegeTitle: 'SSDM Science Faculty',
    facultySub: 'Science Faculty & AI Doubt Solver',
    navMaterials: 'Study Materials',
    navOffline: 'Saved Offline',
    navDoubtSolver: 'Damaji Doubt Solver 2.O',
    navAdmin: 'Admin Roster',
    uploadMaterial: 'Upload Material',
    signIn: 'Sign In',
    logout: 'Logout',
    adminBadge: 'Admin',

    // Language Toggle
    langEn: 'English',
    langMr: 'मराठी',
    langTooltip: 'Switch language (मराठी / English)',

    // Catalog Header
    libraryBadge: 'SSDM Academic Curriculum Library · Verified Documents',
    catalogHeading: 'Study Materials, Syllabus & Notes',
    catalogSubheading: 'Search across all academic semesters, syllabi, practical handbooks, and previous question papers.',
    syncDrive: 'Sync Drive',
    syncing: 'Syncing...',
    openDrive: 'Open Drive',
    uploadAddFile: '+ Upload / Add File',

    // Search & Counts
    searchPlaceholder: 'Search by title, subject, or folder (e.g., Chemistry, Physics, Syllabus, PYQ)...',
    showingDocs: 'Showing',
    of: 'of',
    documents: 'documents',

    // Categories
    allDocs: 'All Documents',
    syllabus: 'Syllabus',
    notes: 'Notes',
    bScI: 'B.Sc-I',
    bScII: 'B.Sc-II',
    bScIII: 'B.Sc-III',
    pyq: 'Question Papers (PYQ)',
    practicals: 'Practicals',
    app: 'Android App',
    offlineSaved: 'Offline Saved',

    // Folders & Filters
    driveFolders: 'Drive Folders:',
    allFolders: 'All Folders',
    subject: 'Subject:',
    allSubjects: 'All Subjects',

    // Empty state
    noDocsTitle: 'No matching documents found',
    noDocsDesc: 'We could not find any documents matching your criteria. Try adjusting your search query or reset filters.',
    resetFilters: 'Reset All Filters',
    syncGoogleDrive: 'Sync Google Drive',

    // Document Card Actions
    view: 'View',
    askAi: 'Ask AI',
    saveOffline: 'Save for offline reading',
    savedOffline: 'Saved for offline reading',
    download: 'Download document',
    downloadAdminOnly: 'Download (Faculty Admin Only)',
    downloadLocked: 'View Only (Download Locked)',

    // PDF Viewer & In-Doc Search & Smooth Zoom
    protectedReader: 'SSDM Protected Reader',
    switchEngine: 'Switch Engine',
    engineDrive: 'Drive Engine',
    engineDocs: 'Docs Engine',
    loadingDoc: 'Loading study material...',
    takingLong: 'Taking long? Switch viewer engine',
    sharingDisabled: 'Sharing & Download Disabled',
    viewerProtected: 'Protected Reader',
    searchInDoc: 'Search in document...',
    searchPlaceholderDoc: 'Type topic, formula, or keyword to search inside document...',
    noMatchesFound: 'No matches found in document',
    searchingDoc: 'Searching inside document...',
    matchesFound: 'matches found',
    match: 'Match',
    prevMatch: 'Previous match',
    nextMatch: 'Next match',
    pageLabel: 'Page',
    zoomIn: 'Zoom In',
    zoomOut: 'Zoom Out',
    resetZoom: 'Reset 100%',
    fitWidth: 'Fit Width',
    smoothZoom: 'Smooth Zoom',
    pinchZoom: 'Pinch with Fingers',
    pinchInstruction: 'Pinch with 2 fingers to zoom in or out',
    fingerZoomActive: 'Finger Zoom: Active',
    readMode: 'Page Scroll Mode',
    doubleTapHint: 'Double tap to zoom',
  },
  mr: {
    // Header & Navigation
    collegeTitle: 'एसएसडीएम विज्ञान शाखा',
    facultySub: 'विज्ञान शाखा व एआय डाऊट सॉल्व्हर',
    navMaterials: 'अभ्यास साहित्य',
    navOffline: 'ऑफलाईन सेव्ह केलेले',
    navDoubtSolver: 'दामाजी डाऊट सॉल्व्हर २.०',
    navAdmin: 'ॲडमिन पॅनल',
    uploadMaterial: 'साहित्य अपलोड',
    signIn: 'साइन इन',
    logout: 'बाहेर पडा',
    adminBadge: 'ॲडमिन',

    // Language Toggle
    langEn: 'English',
    langMr: 'मराठी',
    langTooltip: 'भाषा बदला (English / मराठी)',

    // Catalog Header
    libraryBadge: 'एसएसडीएम अभ्यासक्रम ग्रंथालय · अधिकृत अभ्यास साहित्य',
    catalogHeading: 'अभ्यास साहित्य, सिलॅबस व नोट्स',
    catalogSubheading: 'सर्व वर्षांचे अभ्यास साहित्य, सिलॅबस, प्रात्यक्षिक पुस्तिका आणि मागील प्रश्नपत्रिका शोधा.',
    syncDrive: 'ड्राईव्ह सिंक करा',
    syncing: 'सिंक होत आहे...',
    openDrive: 'ड्राईव्ह उघडा',
    uploadAddFile: '+ नवीन फाईल जोडा',

    // Search & Counts
    searchPlaceholder: 'शीर्षक, विषय किंवा फोल्डरनुसार शोधा (उदा. Chemistry, Physics, Syllabus, PYQ)...',
    showingDocs: 'दाखवत आहे',
    of: 'पैकी',
    documents: 'साहित्य',

    // Categories
    allDocs: 'सर्व साहित्य',
    syllabus: 'सिलॅबस',
    notes: 'अभ्यास नोट्स',
    bScI: 'प्रथम वर्ष (B.Sc-I)',
    bScII: 'द्वितीय वर्ष (B.Sc-II)',
    bScIII: 'तृतीय वर्ष (B.Sc-III)',
    pyq: 'प्रश्नपत्रिका (PYQ)',
    practicals: 'प्रात्यक्षिक (Practicals)',
    app: 'अँड्रॉइड ॲप',
    offlineSaved: 'ऑफलाईन सेव्ह केलेले',

    // Folders & Filters
    driveFolders: 'ड्राईव्ह फोल्डर्स:',
    allFolders: 'सर्व फोल्डर्स',
    subject: 'विषय:',
    allSubjects: 'सर्व विषय',

    // Empty state
    noDocsTitle: 'कोणतेही अभ्यास साहित्य सापडले नाही',
    noDocsDesc: 'शोधलेल्या निकषांनुसार फाईल सापडली नाही. कृपया फिल्टर्स बदला किंवा पुन्हा सिंक करा.',
    resetFilters: 'सर्व फिल्टर्स रीसेट करा',
    syncGoogleDrive: 'गुगल ड्राईव्ह सिंक करा',

    // Document Card Actions
    view: 'वाचा',
    askAi: 'AI विचारा',
    saveOffline: 'ऑफलाईनसाठी सेव्ह करा',
    savedOffline: 'ऑफलाईन सेव्ह केले आहे',
    download: 'दस्तऐवज डाउनलोड करा',
    downloadAdminOnly: 'डाउनलोड (केवळ ॲडमिन)',
    downloadLocked: 'केवळ वाचनासाठी (डाउनलोड लॉक)',

    // PDF Viewer & In-Doc Search & Smooth Zoom
    protectedReader: 'एसएसडीएम सुरक्षित वाचक',
    switchEngine: 'व्ह्यूअर बदला',
    engineDrive: 'ड्राईव्ह इंजिन',
    engineDocs: 'डॉक्स इंजिन',
    loadingDoc: 'दस्तऐवज लोड होत आहे...',
    takingLong: 'वेळ लागत आहे का? व्ह्यूअर बदला',
    sharingDisabled: 'डाउनलोड व शेअरिंग प्रतिबंधित',
    viewerProtected: 'सुरक्षित',
    searchInDoc: 'दस्तऐवजात शोधा...',
    searchPlaceholderDoc: 'दस्तऐवजात विषय, संकल्पना किंवा शब्द शोधा...',
    noMatchesFound: 'दस्तऐवजात कोणताही शब्द सापडला नाही',
    searchingDoc: 'दस्तऐवजात शोधत आहे...',
    matchesFound: 'निकाल सापडले',
    match: 'निकाल',
    prevMatch: 'मागील निकाल',
    nextMatch: 'पुढील निकाल',
    pageLabel: 'पृष्ठ',
    zoomIn: 'मोठे करा (झूम इन)',
    zoomOut: 'लहान करा (झूम आउट)',
    resetZoom: '१००% रीसेट करा',
    fitWidth: 'स्क्रीनमध्ये बसवा',
    smoothZoom: 'स्मूथ झूम',
    pinchZoom: 'बोटांनी पिंच झूम',
    pinchInstruction: '२ बोटांनी पिंच करून झूम इन किंवा आउट करा',
    fingerZoomActive: 'बोटांनी झूम चालू (पिंच)',
    readMode: 'स्क्रोल वाचन मोड',
    doubleTapHint: 'डबल टॅप करून झूम करा',
  }
};
