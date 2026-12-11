export const LANGUAGE_STORAGE_KEY = 'aster-learning-language'

export const languageOptions = [
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'हिन्दी' },
  { code: 'kn', name: 'ಕನ್ನಡ' },
]

const english = {
  homeAria: 'Aster Learning home',
  languageLabel: 'Language',
  languageSelect: 'Select language',
  navHome: 'Home', navCourses: 'Courses', navRegistration: 'Registration', navExternalData: 'External Data', navContact: 'Contact Us',
  signIn: 'Sign In', menuOpen: 'Open menu', menuClose: 'Close menu',
  courseCollection: 'THE COURSE COLLECTION', courseCount: '{count} COURSES', catalog: 'CATALOG', loadingCourses: 'Loading courses…', courseLoadError: 'We could not load the course catalog. Check your connection and try again.', retry: 'Try again', noCourses: 'No courses are available yet.', toBeConfirmed: 'To be confirmed', duration: 'Duration', difficulty: 'Difficulty', courseModules: 'COURSE MODULES',
  heroEyebrow: 'A PLACE TO BEGIN AGAIN', heroTitle: 'Make room for', heroTitleEmphasis: "what's next.", heroCopy: 'Thoughtful courses for curious people. Find a new perspective, follow an idea, and see where it takes you.', exploreCourses: 'Explore the courses', heroNote: 'A considered way to keep learning.', scrollExplore: 'Scroll to explore', heroEdition: 'LEARNING, AT YOUR OWN PACE · EST. 2026',
  approachLabel: 'Our approach', learningIntention: 'LEARNING, WITH INTENTION', introFirst: "A good course doesn't just teach you something new. It helps you", introEmphasis: 'see differently.',
  coursesEyebrow: 'A FEW PLACES TO START', coursesTitle: 'Ideas worth', coursesTitleEmphasis: 'following.', coursesNote: 'A small selection of subjects to spark your curiosity. Catalog details and prices are illustrative until confirmed.', loadingCatalog: 'Loading courses…', noAvailableCourses: 'No courses are available yet.', registerInterestFor: 'Register your interest in {course}', courseOverview: 'COURSE OVERVIEW', illustrativeCourse: 'ILLUSTRATIVE COURSE', exploreModules: 'Explore modules', browseCatalog: 'Browse the full catalog', courseFootnote: 'Course catalog and availability are subject to confirmation.',
  externalEyebrow: 'A LIVE LOOK OUTSIDE', externalTitle: 'People behind the', externalTitleEmphasis: 'profiles.', externalIntro: 'A sample directory retrieved live from JSONPlaceholder. These records are demonstration data, not learner accounts.', externalData: 'EXTERNAL DATA', axiosGet: 'AXIOS GET', updatingDirectory: 'Updating directory…', directoryUnavailable: 'Directory unavailable', profileCount: '{shown} of {total} profiles', searchHint: 'Search by name, username, email, or company', searchUsersLabel: 'Search external user records', searchPlaceholder: 'Search directory', clearSearch: 'Clear search', loadingUsers: 'Loading user data…', usersError: 'We could not load the user list. Check your connection and try again.', noUserRecords: 'No user records were returned.', noProfilesMatch: 'No profiles match “{query}”. Try another name or company.', externalTable: 'External user data table', profile: 'Profile', emailAddress: 'Email address', organization: 'Organization', telephone: 'Telephone', notProvided: 'Not provided', externalSource: 'SOURCE: JSONPLACEHOLDER · USER RECORDS',
  manifestoLabel: 'A note on learning', asterApproach: 'THE ASTER APPROACH', learningQuote: '“The beautiful thing about learning is that no one can take it away from you.”', noteCurious: 'A NOTE TO THE CURIOUS',
  nextChapter: 'YOUR NEXT CHAPTER', startCuriosity: 'Start with', curiosity: 'curiosity.', joinCopy: 'Join the learning list for course notes, new releases, and a little inspiration for the week ahead.', emailPlaceholder: 'you@example.com', youreOnList: 'You’re on the list', registerInterest: 'Register interest', joinSuccess: 'Thank you — your interest has been noted in this demo.', joinTerms: 'By joining, you agree to receive occasional learning updates.',
  findWay: 'FIND YOUR WAY', dashboard: 'Dashboard', sayHello: 'SAY HELLO', contactPrompt: "Leave your email and we'll be in touch.", sendContact: 'Send contact request', contactSuccess: 'Thanks — your message is noted in this demo.', contactDemo: 'Contact form demonstration; no message is sent.', copyright: '© 2026 Aster Learning', footerTagline: 'Independent learning, thoughtfully made.', backToTop: 'Back to top',
}

const hindi = {
  homeAria: 'Aster Learning का मुखपृष्ठ',
  languageLabel: 'भाषा',
  languageSelect: 'भाषा चुनें',
  navHome: 'मुखपृष्ठ', navCourses: 'पाठ्यक्रम', navRegistration: 'पंजीकरण', navExternalData: 'बाहरी डेटा', navContact: 'संपर्क करें',
  signIn: 'साइन इन', menuOpen: 'मेनू खोलें', menuClose: 'मेनू बंद करें',
  courseCollection: 'पाठ्यक्रम संग्रह', courseCount: '{count} पाठ्यक्रम', catalog: 'पाठ्यक्रम सूची', loadingCourses: 'पाठ्यक्रम लोड हो रहे हैं…', courseLoadError: 'पाठ्यक्रम सूची लोड नहीं हो सकी। कनेक्शन जाँचकर फिर कोशिश करें।', retry: 'फिर कोशिश करें', noCourses: 'अभी कोई पाठ्यक्रम उपलब्ध नहीं है।', toBeConfirmed: 'पुष्टि होनी बाकी है', duration: 'अवधि', difficulty: 'कठिनाई स्तर', courseModules: 'पाठ्यक्रम के मॉड्यूल',
  heroEyebrow: 'एक नई शुरुआत की जगह', heroTitle: 'आने वाले कल के लिए', heroTitleEmphasis: 'जगह बनाएं।', heroCopy: 'जिज्ञासु लोगों के लिए सोच-समझकर तैयार किए गए पाठ्यक्रम। नया नज़रिया खोजें, किसी विचार को आगे बढ़ाएँ और देखें कि वह आपको कहाँ ले जाता है।', exploreCourses: 'पाठ्यक्रम देखें', heroNote: 'सीखते रहने का एक विचारपूर्ण तरीका।', scrollExplore: 'और देखने के लिए नीचे जाएँ', heroEdition: 'अपनी गति से सीखें · 2026 से',
  approachLabel: 'हमारा नज़रिया', learningIntention: 'सोच-समझकर सीखें', introFirst: 'एक अच्छा पाठ्यक्रम आपको सिर्फ़ कुछ नया नहीं सिखाता। यह आपको', introEmphasis: 'एक नया नज़रिया देता है।',
  coursesEyebrow: 'शुरुआत के लिए कुछ विकल्प', coursesTitle: 'ऐसे विचार जिनके', coursesTitleEmphasis: 'पीछे चलें।', coursesNote: 'आपकी जिज्ञासा जगाने वाले कुछ विषय। पाठ्यक्रम की जानकारी और कीमतें पुष्टि होने तक उदाहरण मात्र हैं।', loadingCatalog: 'पाठ्यक्रम लोड हो रहे हैं…', noAvailableCourses: 'अभी कोई पाठ्यक्रम उपलब्ध नहीं है।', registerInterestFor: '{course} में रुचि दर्ज करें', courseOverview: 'पाठ्यक्रम परिचय', illustrativeCourse: 'उदाहरण पाठ्यक्रम', exploreModules: 'मॉड्यूल देखें', browseCatalog: 'पूरी पाठ्यक्रम सूची देखें', courseFootnote: 'पाठ्यक्रम सूची और उपलब्धता की पुष्टि होना बाकी है।',
  externalEyebrow: 'बाहरी दुनिया की एक झलक', externalTitle: 'प्रोफ़ाइल के पीछे के', externalTitleEmphasis: 'लोग।', externalIntro: 'JSONPlaceholder से लाइव प्राप्त नमूना निर्देशिका। ये प्रदर्शन के लिए रिकॉर्ड हैं, शिक्षार्थियों के खाते नहीं।', externalData: 'बाहरी डेटा', axiosGet: 'AXIOS GET', updatingDirectory: 'निर्देशिका अपडेट हो रही है…', directoryUnavailable: 'निर्देशिका उपलब्ध नहीं है', profileCount: '{total} में से {shown} प्रोफ़ाइल', searchHint: 'नाम, उपयोगकर्ता नाम, ईमेल या कंपनी से खोजें', searchUsersLabel: 'बाहरी उपयोगकर्ता रिकॉर्ड खोजें', searchPlaceholder: 'निर्देशिका खोजें', clearSearch: 'खोज साफ़ करें', loadingUsers: 'उपयोगकर्ता डेटा लोड हो रहा है…', usersError: 'उपयोगकर्ता सूची लोड नहीं हो सकी। कनेक्शन जाँचकर फिर कोशिश करें।', noUserRecords: 'कोई उपयोगकर्ता रिकॉर्ड नहीं मिला।', noProfilesMatch: '“{query}” से कोई प्रोफ़ाइल मेल नहीं खाती। कोई दूसरा नाम या कंपनी आज़माएँ।', externalTable: 'बाहरी उपयोगकर्ता डेटा तालिका', profile: 'प्रोफ़ाइल', emailAddress: 'ईमेल पता', organization: 'संस्था', telephone: 'फ़ोन', notProvided: 'जानकारी नहीं दी गई', externalSource: 'स्रोत: JSONPLACEHOLDER · उपयोगकर्ता रिकॉर्ड',
  manifestoLabel: 'सीखने पर एक विचार', asterApproach: 'ASTER का नज़रिया', learningQuote: '“सीखने की ख़ूबसूरती यह है कि इसे आपसे कोई छीन नहीं सकता।”', noteCurious: 'जिज्ञासुओं के लिए एक संदेश',
  nextChapter: 'आपका अगला अध्याय', startCuriosity: 'शुरुआत करें', curiosity: 'जिज्ञासा से।', joinCopy: 'पाठ्यक्रम संबंधी जानकारी, नई पेशकशों और हर सप्ताह थोड़ी प्रेरणा पाने के लिए हमारी सीखने की सूची से जुड़ें।', emailPlaceholder: 'you@example.com', youreOnList: 'आप सूची में शामिल हैं', registerInterest: 'रुचि दर्ज करें', joinSuccess: 'धन्यवाद — इस डेमो में आपकी रुचि दर्ज कर ली गई है।', joinTerms: 'जुड़कर, आप समय-समय पर सीखने से जुड़े अपडेट पाने के लिए सहमति देते हैं।',
  findWay: 'अपना रास्ता चुनें', dashboard: 'डैशबोर्ड', sayHello: 'संपर्क करें', contactPrompt: 'अपना ईमेल दें, हम आपसे संपर्क करेंगे।', sendContact: 'संपर्क अनुरोध भेजें', contactSuccess: 'धन्यवाद — इस डेमो में आपका संदेश दर्ज कर लिया गया है।', contactDemo: 'यह संपर्क फ़ॉर्म केवल डेमो है; कोई संदेश नहीं भेजा जाता।', copyright: '© 2026 Aster Learning', footerTagline: 'सोच-समझकर, स्वतंत्र रूप से सीखें।', backToTop: 'सबसे ऊपर जाएँ',
}

const kannada = {
  homeAria: 'Aster Learning ಮುಖಪುಟ',
  languageLabel: 'ಭಾಷೆ',
  languageSelect: 'ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ',
  navHome: 'ಮುಖಪುಟ', navCourses: 'ಕೋರ್ಸ್‌ಗಳು', navRegistration: 'ನೋಂದಣಿ', navExternalData: 'ಬಾಹ್ಯ ಡೇಟಾ', navContact: 'ಸಂಪರ್ಕಿಸಿ',
  signIn: 'ಸೈನ್ ಇನ್', menuOpen: 'ಮೆನು ತೆರೆಯಿರಿ', menuClose: 'ಮೆನು ಮುಚ್ಚಿರಿ',
  courseCollection: 'ಕೋರ್ಸ್‌ಗಳ ಸಂಗ್ರಹ', courseCount: '{count} ಕೋರ್ಸ್‌ಗಳು', catalog: 'ಕೋರ್ಸ್ ಪಟ್ಟಿ', loadingCourses: 'ಕೋರ್ಸ್‌ಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ…', courseLoadError: 'ಕೋರ್ಸ್ ಪಟ್ಟಿಯನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಸಂಪರ್ಕವನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.', retry: 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ', noCourses: 'ಈಗ ಯಾವುದೇ ಕೋರ್ಸ್‌ಗಳು ಲಭ್ಯವಿಲ್ಲ.', toBeConfirmed: 'ಇನ್ನೂ ದೃಢೀಕರಿಸಬೇಕಿದೆ', duration: 'ಅವಧಿ', difficulty: 'ಕಠಿಣತೆ', courseModules: 'ಕೋರ್ಸ್ ಘಟಕಗಳು',
  heroEyebrow: 'ಮತ್ತೆ ಹೊಸದಾಗಿ ಆರಂಭಿಸಲು ಒಂದು ಸ್ಥಳ', heroTitle: 'ಮುಂದಿನ ಹೆಜ್ಜೆಗೆ', heroTitleEmphasis: 'ಜಾಗ ಮಾಡಿಕೊಳ್ಳಿ.', heroCopy: 'ಕುತೂಹಲಿಗಳಿಗಾಗಿ ಆಲೋಚಿಸಿ ರೂಪಿಸಿದ ಕೋರ್ಸ್‌ಗಳು. ಹೊಸ ದೃಷ್ಟಿಕೋನವನ್ನು ಕಂಡುಕೊಳ್ಳಿ, ಒಂದು ಆಲೋಚನೆಯನ್ನು ಹಿಂಬಾಲಿಸಿ, ಅದು ನಿಮ್ಮನ್ನು ಎಲ್ಲಿಗೆ ಕರೆದೊಯ್ಯುತ್ತದೆ ಎಂದು ನೋಡಿ.', exploreCourses: 'ಕೋರ್ಸ್‌ಗಳನ್ನು ಅನ್ವೇಷಿಸಿ', heroNote: 'ಕಲಿಯುತ್ತಲೇ ಇರಲು ಒಂದು ಅರ್ಥಪೂರ್ಣ ಮಾರ್ಗ.', scrollExplore: 'ಇನ್ನಷ್ಟು ನೋಡಲು ಕೆಳಗೆ ಸರಿಸಿ', heroEdition: 'ನಿಮ್ಮದೇ ವೇಗದಲ್ಲಿ ಕಲಿಯಿರಿ · 2026ರಿಂದ',
  approachLabel: 'ನಮ್ಮ ವಿಧಾನ', learningIntention: 'ಉದ್ದೇಶಪೂರ್ವಕ ಕಲಿಕೆ', introFirst: 'ಒಳ್ಳೆಯ ಕೋರ್ಸ್ ನಿಮಗೆ ಹೊಸದನ್ನು ಕಲಿಸುವುದಷ್ಟೇ ಅಲ್ಲ. ಅದು ನಿಮಗೆ', introEmphasis: 'ಬೇರೆ ರೀತಿಯಲ್ಲಿ ನೋಡಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ.',
  coursesEyebrow: 'ಆರಂಭಿಸಲು ಕೆಲವು ಆಯ್ಕೆಗಳು', coursesTitle: 'ಹಿಂಬಾಲಿಸಲು ಯೋಗ್ಯವಾದ', coursesTitleEmphasis: 'ಆಲೋಚನೆಗಳು.', coursesNote: 'ನಿಮ್ಮ ಕುತೂಹಲವನ್ನು ಕೆರಳಿಸುವ ಕೆಲವು ವಿಷಯಗಳು. ದೃಢೀಕರಿಸುವವರೆಗೆ ಕೋರ್ಸ್ ವಿವರಗಳು ಮತ್ತು ಬೆಲೆಗಳು ಉದಾಹರಣಾರ್ಥವಾಗಿವೆ.', loadingCatalog: 'ಕೋರ್ಸ್‌ಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ…', noAvailableCourses: 'ಈಗ ಯಾವುದೇ ಕೋರ್ಸ್‌ಗಳು ಲಭ್ಯವಿಲ್ಲ.', registerInterestFor: '{course} ಕುರಿತು ನಿಮ್ಮ ಆಸಕ್ತಿಯನ್ನು ನೋಂದಾಯಿಸಿ', courseOverview: 'ಕೋರ್ಸ್ ಪರಿಚಯ', illustrativeCourse: 'ಉದಾಹರಣಾರ್ಥ ಕೋರ್ಸ್', exploreModules: 'ಘಟಕಗಳನ್ನು ಅನ್ವೇಷಿಸಿ', browseCatalog: 'ಪೂರ್ಣ ಕೋರ್ಸ್ ಪಟ್ಟಿಯನ್ನು ನೋಡಿ', courseFootnote: 'ಕೋರ್ಸ್ ಪಟ್ಟಿ ಮತ್ತು ಲಭ್ಯತೆಯನ್ನು ದೃಢೀಕರಿಸಬೇಕಿದೆ.',
  externalEyebrow: 'ಹೊರಗಿನ ಜಗತ್ತಿನ ಒಂದು ನೋಟ', externalTitle: 'ಪ್ರೊಫೈಲ್‌ಗಳ ಹಿಂದಿರುವ', externalTitleEmphasis: 'ಜನರು.', externalIntro: 'JSONPlaceholder ನಿಂದ ಲೈವ್ ಆಗಿ ಪಡೆದ ಮಾದರಿ ಡೈರೆಕ್ಟರಿ. ಇವು ಪ್ರದರ್ಶನದ ದಾಖಲೆಗಳು; ಕಲಿಯುವವರ ಖಾತೆಗಳಲ್ಲ.', externalData: 'ಬಾಹ್ಯ ಡೇಟಾ', axiosGet: 'AXIOS GET', updatingDirectory: 'ಡೈರೆಕ್ಟರಿಯನ್ನು ನವೀಕರಿಸಲಾಗುತ್ತಿದೆ…', directoryUnavailable: 'ಡೈರೆಕ್ಟರಿ ಲಭ್ಯವಿಲ್ಲ', profileCount: '{total}ರಲ್ಲಿ {shown} ಪ್ರೊಫೈಲ್‌ಗಳು', searchHint: 'ಹೆಸರು, ಬಳಕೆದಾರ ಹೆಸರು, ಇಮೇಲ್ ಅಥವಾ ಕಂಪನಿಯಿಂದ ಹುಡುಕಿ', searchUsersLabel: 'ಬಾಹ್ಯ ಬಳಕೆದಾರ ದಾಖಲೆಗಳನ್ನು ಹುಡುಕಿ', searchPlaceholder: 'ಡೈರೆಕ್ಟರಿಯಲ್ಲಿ ಹುಡುಕಿ', clearSearch: 'ಹುಡುಕಾಟವನ್ನು ತೆರವುಗೊಳಿಸಿ', loadingUsers: 'ಬಳಕೆದಾರರ ಡೇಟಾವನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ…', usersError: 'ಬಳಕೆದಾರರ ಪಟ್ಟಿಯನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಸಂಪರ್ಕವನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.', noUserRecords: 'ಯಾವುದೇ ಬಳಕೆದಾರರ ದಾಖಲೆಗಳು ಬಂದಿಲ್ಲ.', noProfilesMatch: '“{query}”ಗೆ ಯಾವುದೇ ಪ್ರೊಫೈಲ್ ಹೊಂದಿಕೆಯಾಗಿಲ್ಲ. ಬೇರೆ ಹೆಸರು ಅಥವಾ ಕಂಪನಿಯನ್ನು ಪ್ರಯತ್ನಿಸಿ.', externalTable: 'ಬಾಹ್ಯ ಬಳಕೆದಾರರ ಡೇಟಾ ಕೋಷ್ಟಕ', profile: 'ಪ್ರೊಫೈಲ್', emailAddress: 'ಇಮೇಲ್ ವಿಳಾಸ', organization: 'ಸಂಸ್ಥೆ', telephone: 'ದೂರವಾಣಿ', notProvided: 'ಒದಗಿಸಿಲ್ಲ', externalSource: 'ಮೂಲ: JSONPLACEHOLDER · ಬಳಕೆದಾರರ ದಾಖಲೆಗಳು',
  manifestoLabel: 'ಕಲಿಕೆಯ ಕುರಿತು ಒಂದು ಮಾತು', asterApproach: 'ASTER ವಿಧಾನ', learningQuote: '“ಕಲಿಕೆಯ ಸೌಂದರ್ಯವೆಂದರೆ ಅದನ್ನು ನಿಮ್ಮಿಂದ ಯಾರೂ ಕಸಿದುಕೊಳ್ಳಲಾರರು.”', noteCurious: 'ಕುತೂಹಲಿಗಳಿಗೆ ಒಂದು ಟಿಪ್ಪಣಿ',
  nextChapter: 'ನಿಮ್ಮ ಮುಂದಿನ ಅಧ್ಯಾಯ', startCuriosity: 'ಆರಂಭಿಸಿ', curiosity: 'ಕುತೂಹಲದಿಂದ.', joinCopy: 'ಕೋರ್ಸ್ ಟಿಪ್ಪಣಿಗಳು, ಹೊಸ ಬಿಡುಗಡೆಗಳು ಮತ್ತು ವಾರಕ್ಕೊಮ್ಮೆ ಸ್ಫೂರ್ತಿಗಾಗಿ ಕಲಿಕಾ ಪಟ್ಟಿಗೆ ಸೇರಿ.', emailPlaceholder: 'you@example.com', youreOnList: 'ನೀವು ಪಟ್ಟಿಗೆ ಸೇರಿದ್ದೀರಿ', registerInterest: 'ಆಸಕ್ತಿಯನ್ನು ನೋಂದಾಯಿಸಿ', joinSuccess: 'ಧನ್ಯವಾದಗಳು — ಈ ಡೆಮೋದಲ್ಲಿ ನಿಮ್ಮ ಆಸಕ್ತಿಯನ್ನು ದಾಖಲಿಸಲಾಗಿದೆ.', joinTerms: 'ಸೇರುವ ಮೂಲಕ, ಕಾಲಕಾಲಕ್ಕೆ ಕಲಿಕಾ ಅಪ್‌ಡೇಟ್‌ಗಳನ್ನು ಸ್ವೀಕರಿಸಲು ನೀವು ಒಪ್ಪುತ್ತೀರಿ.',
  findWay: 'ನಿಮ್ಮ ದಾರಿಯನ್ನು ಕಂಡುಕೊಳ್ಳಿ', dashboard: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್', sayHello: 'ಸಂಪರ್ಕಿಸಿ', contactPrompt: 'ನಿಮ್ಮ ಇಮೇಲ್ ನೀಡಿ; ನಾವು ಸಂಪರ್ಕಿಸುತ್ತೇವೆ.', sendContact: 'ಸಂಪರ್ಕ ವಿನಂತಿ ಕಳುಹಿಸಿ', contactSuccess: 'ಧನ್ಯವಾದಗಳು — ಈ ಡೆಮೋದಲ್ಲಿ ನಿಮ್ಮ ಸಂದೇಶವನ್ನು ದಾಖಲಿಸಲಾಗಿದೆ.', contactDemo: 'ಸಂಪರ್ಕ ಫಾರ್ಮ್ ಡೆಮೋ ಮಾತ್ರ; ಯಾವುದೇ ಸಂದೇಶ ಕಳುಹಿಸಲಾಗುವುದಿಲ್ಲ.', copyright: '© 2026 Aster Learning', footerTagline: 'ಚಿಂತನಶೀಲವಾಗಿ, ಸ್ವತಂತ್ರವಾಗಿ ಕಲಿಯಿರಿ.', backToTop: 'ಮೇಲಕ್ಕೆ ಹಿಂತಿರುಗಿ',
}

export const translations = { en: english, hi: hindi, kn: kannada }

export function getSavedLanguage(storage) {
  try {
    const saved = (storage ?? globalThis.localStorage)?.getItem(LANGUAGE_STORAGE_KEY)
    return Object.prototype.hasOwnProperty.call(translations, saved) ? saved : 'en'
  } catch {
    return 'en'
  }
}

export function translate(language, key, values = {}) {
  const template = translations[language]?.[key] ?? english[key] ?? key
  return Object.entries(values).reduce((result, [name, value]) => result.replaceAll(`{${name}}`, String(value)), template)
}
