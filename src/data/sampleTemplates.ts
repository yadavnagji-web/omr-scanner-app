import type { TemplateItem } from '../types/template';

// Helper to generate Fabric.js compatible object JSON for templates
export const SAMPLE_TEMPLATES: TemplateItem[] = [
  // =========================================================================
  // 1. JALAD PRESS SAKODARA: SHADI KA LIFAFA (शादी कार्ड का लिफाफा - ENVELOPE)
  // Matching real printing press image 3
  // =========================================================================
  {
    id: 'tmpl-jalad-envelope-lifafa',
    title: 'Jalad Style 1: Shadi Lifafa (शादी कार्ड लिफाफा साकोदरा)',
    category: 'Wedding Envelope',
    thumbnail: 'envelope-white-black',
    width: 528,
    height: 816,
    tags: ['lifafa', 'envelope', 'sakodara', 'jalad', 'press', 'black and white'],
    active: true,
    createdAt: 1700000010000,
    pages: [
      {
        id: 'p-env-1',
        name: 'Envelope Front (लिफाफा)',
        canvasJson: {
          version: '5.3.0',
          objects: [
            // White Envelope Paper Background
            {
              id: 'env-bg',
              type: 'rect',
              left: 0,
              top: 0,
              width: 528,
              height: 816,
              fill: '#FFFFFF',
              stroke: '#000000',
              strokeWidth: 1.5,
              selectable: false,
              name: 'Envelope Paper'
            },
            // Top Calligraphy Badge: शुभ-विवाह
            {
              id: 'env-shubh-vivah',
              type: 'textbox',
              text: '॥ शुभ-विवाह ॥',
              left: 64,
              top: 40,
              width: 400,
              fontFamily: "'Rozha One', serif",
              fontSize: 48,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Shubh Vivah Title'
            },
            {
              id: 'env-date-header',
              type: 'textbox',
              text: 'दि. 01.05.2023, सोमवार\n━━━━━━━━━━━━━━',
              left: 64,
              top: 105,
              width: 400,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 18,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Wedding Date'
            },

            // Groom & Bride Names
            {
              id: 'env-groom',
              type: 'textbox',
              text: 'आयुष्मान लोकेन्द्र सिंह (देवेन्द्र सिंह)',
              left: 30,
              top: 180,
              width: 468,
              fontFamily: "'Rozha One', serif",
              fontSize: 26,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Groom'
            },
            {
              id: 'env-hastmelap',
              type: 'textbox',
              text: '🤝   हस्तमिलाप   🤝',
              left: 164,
              top: 220,
              width: 200,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 14,
              fill: '#000000',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Hastmelap Icon'
            },
            {
              id: 'env-bride',
              type: 'textbox',
              text: 'आयुष्मती नित्या कुँवर (ऋतुराज कुँवर)',
              left: 30,
              top: 250,
              width: 468,
              fontFamily: "'Rozha One', serif",
              fontSize: 26,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Bride'
            },

            // Recipient Writing Lines (श्रीमान् ________________)
            {
              id: 'env-shriman',
              type: 'textbox',
              text: 'श्रीमान्  ___________________________________\n\n____________________________________________\n\n____________________________________________',
              left: 64,
              top: 330,
              width: 400,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 16,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'left',
              lineHeight: 1.6,
              splitByGrapheme: false,
              name: 'Recipient Lines'
            },
            {
              id: 'env-welcome-tagline',
              type: 'textbox',
              text: 'झाला परिवार आपका हार्दिक स्वागत करता है...',
              left: 40,
              top: 470,
              width: 448,
              fontFamily: "'Yatra One', cursive",
              fontSize: 20,
              fill: '#000000',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Family Welcome'
            },

            // Sender Information (प्रेषक)
            {
              id: 'env-preshek',
              type: 'textbox',
              text: 'प्रेषक :-\nश्रीमती एवं श्री पर्वत सिंहजी झाला\nठीकाना-साकोदरा, त.चिखली, जि.डूंगरपुर(राज.)\nमो. 7737409981',
              left: 30,
              top: 560,
              width: 250,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 14,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'left',
              lineHeight: 1.3,
              splitByGrapheme: false,
              name: 'Sender Info'
            },

            // Pratishthan Box (प्रतिष्ठान)
            {
              id: 'env-pratishthan-box',
              type: 'rect',
              left: 300,
              top: 560,
              width: 200,
              height: 110,
              fill: '#FFFFFF',
              stroke: '#000000',
              strokeWidth: 2,
              strokeDashArray: [4, 3],
              rx: 8,
              name: 'Pratishthan Border'
            },
            {
              id: 'env-pratishthan-text',
              type: 'textbox',
              text: 'प्रतिष्ठान\nखुशबु जनरल स्टोर\nखुशबु मिनरल वॉटर\nरविन्द्र सिंह मो. 9549510475',
              left: 305,
              top: 570,
              width: 190,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 13,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'center',
              lineHeight: 1.25,
              splitByGrapheme: false,
              name: 'Pratishthan Content'
            },

            // Official Press Imprint Footer
            {
              id: 'env-press-footer',
              type: 'textbox',
              text: '[ जलद प्रिन्टर्स साकोदरा, 9982151938 ]',
              left: 64,
              top: 740,
              width: 400,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 13,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Jalad Printers Brand Imprint'
            }
          ]
        }
      }
    ]
  },

  // =========================================================================
  // 2. JALAD PRESS SAKODARA: BHAGORA PARIVAR VIVAH (Matching Press Image 1)
  // =========================================================================
  {
    id: 'tmpl-jalad-bhagora-vivah',
    title: 'Jalad Style 2: Bhagora Parivar Shubh Vivah (भगोरा परिवार कार्ड)',
    category: 'Press Black & White',
    thumbnail: 'press-bhagora-bw',
    width: 672,
    height: 940,
    tags: ['press', 'bhagora', 'sakodara', 'offset', 'screen print', 'black and white'],
    active: true,
    createdAt: 1700000020000,
    pages: [
      {
        id: 'p-bhagora-1',
        name: 'Bhagora Parivar Invitation',
        canvasJson: {
          version: '5.3.0',
          objects: [
            {
              id: 'bhg-bg',
              type: 'rect',
              left: 0,
              top: 0,
              width: 672,
              height: 940,
              fill: '#FFFFFF',
              stroke: '#000000',
              strokeWidth: 2,
              selectable: false,
              name: 'Paper Background'
            },
            // Top Tribal/Regional Invocation
            {
              id: 'bhg-header-shlok',
              type: 'textbox',
              text: '॥ जय जोहार ॥     ॥ जय प्रकृति ॥     ॥ जय भील प्रदेश ॥     ॥ जय आदिवासी ॥',
              left: 36,
              top: 25,
              width: 600,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 14,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Top Invocation'
            },
            {
              id: 'bhg-vandana',
              type: 'textbox',
              text: 'महान वंदनीय, जग प्रख्यात, पवित्र सृजनहार पिता महान धरती माता एवं महान सूर्य, चांद, तारें, हवा, पानी,\nअग्नि, आकाश, अन्न कण, झाइ, खतरी, बावली और कल माता आई, प्रेरणा एवं कुदरत के पवित्र योग मिलन से',
              left: 36,
              top: 50,
              width: 600,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 11,
              fill: '#000000',
              textAlign: 'center',
              lineHeight: 1.25,
              splitByGrapheme: false,
              name: 'Nature Vandana'
            },
            {
              id: 'bhg-blessing',
              type: 'textbox',
              text: 'मातृश्री स्व.सोमीदेवी एवं पिता स्व.श्री बादरा भगोरा के शुभाशीर्वाद से',
              left: 36,
              top: 85,
              width: 600,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 14,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Ancestral Blessing'
            },
            {
              id: 'bhg-host',
              type: 'textbox',
              text: 'श्रीमती हकरी देवी एवं श्री विरजी भगोरा अपने सुपुत्र',
              left: 36,
              top: 115,
              width: 600,
              fontFamily: "'Rozha One', serif",
              fontSize: 24,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Host Line'
            },

            // Groom & Bride Section with Center Mandap/Hastmelap
            {
              id: 'bhg-groom',
              type: 'textbox',
              text: 'आयुष्मान\nअरविन्द\n♥ A ♥',
              left: 40,
              top: 165,
              width: 220,
              fontFamily: "'Rozha One', serif",
              fontSize: 32,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Groom Arvind'
            },
            {
              id: 'bhg-sang',
              type: 'textbox',
              text: 'संग\n🤝\nके\n॥ परिणयोत्सव ॥',
              left: 260,
              top: 160,
              width: 152,
              fontFamily: "'Yatra One', cursive",
              fontSize: 20,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'center',
              lineHeight: 1.2,
              splitByGrapheme: false,
              name: 'Sang Parinay'
            },
            {
              id: 'bhg-bride',
              type: 'textbox',
              text: 'आयुष्मती\nशारदा\n♥ S ♥',
              left: 412,
              top: 165,
              width: 220,
              fontFamily: "'Rozha One', serif",
              fontSize: 32,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Bride Sharda'
            },

            {
              id: 'bhg-inv-msg',
              type: 'textbox',
              text: 'की मधुर वेला पर आपको सादर आमन्त्रित करते है।\nप्यार से बंध रहे है, एक प्यारे रिश्ते का बंधन है, पुरे परिवार सहित आपका हार्दिक अभिनन्दन',
              left: 36,
              top: 295,
              width: 600,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 13,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'center',
              lineHeight: 1.3,
              splitByGrapheme: false,
              name: 'Invitation Welcome'
            },

            // Program Title Header with Diamond Filigree
            {
              id: 'bhg-prog-title',
              type: 'textbox',
              text: '❖❖❖❖❖ वैवाहिक कार्यक्रम ❖❖❖❖❖',
              left: 86,
              top: 345,
              width: 500,
              fontFamily: "'Rozha One', serif",
              fontSize: 24,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Program Title'
            },

            // 4 Ornate Press Program Boxes
            {
              id: 'bhg-event-1',
              type: 'textbox',
              text: '【 हल्दी रस्म 】\nदि. 29.03.2024\nशुक्रवार\nप्रातः 09 बजे से',
              left: 20,
              top: 390,
              width: 150,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 13,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'center',
              lineHeight: 1.25,
              splitByGrapheme: false,
              name: 'Event Haldi'
            },
            {
              id: 'bhg-event-2',
              type: 'textbox',
              text: '【 मण्डप / नोतरा 】\nदि. 05.04.2024\nशुक्रवार\nप्रातः 10 बजे से',
              left: 175,
              top: 390,
              width: 155,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 13,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'center',
              lineHeight: 1.25,
              splitByGrapheme: false,
              name: 'Event Mandap'
            },
            {
              id: 'bhg-event-3',
              type: 'textbox',
              text: '【 प्रीतिभोज 】\nदि. 05.04.2024\nशुक्रवार\nप्रातः 11 बजे से',
              left: 335,
              top: 390,
              width: 155,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 13,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'center',
              lineHeight: 1.25,
              splitByGrapheme: false,
              name: 'Event Preetibhoj'
            },
            {
              id: 'bhg-event-4',
              type: 'textbox',
              text: '【 हस्तमिलाप 】\nदि. 07.04.2024\nरविवार\nप्रातः 11 बजे से',
              left: 495,
              top: 390,
              width: 155,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 13,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'center',
              lineHeight: 1.25,
              splitByGrapheme: false,
              name: 'Event Hastmelap'
            },

            // Press Important Notes
            {
              id: 'bhg-notes',
              type: 'textbox',
              text: 'नोट- बारात दिनांक 07.04.2024 को ढेबरा से पियोला जायेगी।\nनोट- कपड़ा व्यवहार बंद है, रोकडा व्यवहार चालु है।',
              left: 50,
              top: 485,
              width: 572,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 14,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Important Notes'
            },

            // 3-Column Family Lists
            {
              id: 'bhg-col-left',
              type: 'textbox',
              text: 'उत्तराकांक्षी :-\nश्रीमती हकरी देवी एवं\nश्रीविरजी भगोरा\nनि. रोयडा, त.चिखली\nजि. डूंगरपुर (राज.)\nमो.नं. 8955349712\n9982722415\n\nनिहारती पलके :-\nदक्षराज, दिपक, ध्रुवांश\nआयाशी, अन्जली',
              left: 20,
              top: 540,
              width: 190,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 12,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'left',
              lineHeight: 1.25,
              splitByGrapheme: false,
              name: 'Host & Children'
            },
            {
              id: 'bhg-col-center',
              type: 'textbox',
              text: 'दर्शनाभिलाषी :-\nडोलीदेवी-शंकरलाल, कावीदेवी-वालजी\nगोतमीदेवी-लखा, स्व.पुंजीदेवी-अखमा\nज्योतिषीजी, (पूर्व सरपंच), मालीदेवी-रतना\nअनितादेवी-सुखलाल(अध्या), लक्ष्मीदेवी-लक्ष्मण\nसोमीदेवी-मसुरा, सविता-रमेश\nबाबरीदेवी-शम्भु, आखमदेवी-शंकरलाल\nमुकेश, थावरचन्द, राकेश, जीवा, शान्तिलाल\nईश्वरलाल, लालसेंग, बापुलाल, प्रभुलाल\nनवला, सुकम',
              left: 215,
              top: 540,
              width: 240,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 11,
              fill: '#000000',
              textAlign: 'left',
              lineHeight: 1.2,
              splitByGrapheme: false,
              name: 'Darshanabhilashi'
            },
            {
              id: 'bhg-col-right',
              type: 'textbox',
              text: 'स्वागतकर्ता :-\nकलीदेवी-कालु, गोमतदेवी-भेमा\nधुलीदेवी-लक्ष्मण, रिशमदेवी-रावा\nआखमदेवी-चतुरा, लसीदेवी-पुंजा\nरिनादेवी-स्व.शंकरलाल, गितादेवी-राकेश\nलक्ष्मीदेवी-रामा, लालीदेवी-रतना\nकमुदेवी, शारदादेवी, कंकुदेवी, रमेश\n\nमामा माहोल :-\nपुनीदेवी-लक्सी, रतनी-हुरमा, पुनी-कावा\nपुंजी-नाथु, मीरुदेवी-शब्बीर, सविता-हरिश\nजली-सोहन, शारदा-बापुलाल, रिना-सुरेश',
              left: 460,
              top: 540,
              width: 200,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 11,
              fill: '#000000',
              textAlign: 'left',
              lineHeight: 1.2,
              splitByGrapheme: false,
              name: 'Swagatkarta & Mama'
            },

            // Bottom Greeting
            {
              id: 'bhg-bottom-greet',
              type: 'textbox',
              text: 'भगोरा परिवार आपका हार्दिक जौहार करता है',
              left: 86,
              top: 850,
              width: 500,
              fontFamily: "'Yatra One', cursive",
              fontSize: 22,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Bottom Greeting'
            },

            // Official Press Imprint Footer
            {
              id: 'bhg-press-footer',
              type: 'textbox',
              text: '[ जलद प्रिन्टर्स साकोदरा, 9982151938 ]',
              left: 136,
              top: 890,
              width: 400,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 14,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Jalad Printers Imprint'
            }
          ]
        }
      }
    ]
  },

  // =========================================================================
  // 3. JALAD PRESS SAKODARA: RAJPUTANA JHALA PARIVAR 2-PAGE CARD (Image 2)
  // =========================================================================
  {
    id: 'tmpl-jalad-jhala-card-2page',
    title: 'Jalad Style 3: Rajputana Jhala Parivar 2-Page Card (झाला परिवार)',
    category: 'Press Black & White',
    thumbnail: 'press-jhala-bw',
    width: 528,
    height: 816,
    tags: ['press', 'jhala', 'rajput', 'sakodara', '2-page', 'black and white'],
    active: true,
    createdAt: 1700000030000,
    pages: [
      {
        id: 'p-jhala-1',
        name: 'Page 1: निमंत्रण व परिवार',
        canvasJson: {
          version: '5.3.0',
          objects: [
            {
              id: 'jhl1-bg',
              type: 'rect',
              left: 0,
              top: 0,
              width: 528,
              height: 816,
              fill: '#FFFFFF',
              stroke: '#000000',
              strokeWidth: 2,
              selectable: false,
              name: 'Page 1 Background'
            },
            {
              id: 'jhl1-top-shlok',
              type: 'textbox',
              text: '॥ माँ आशापुरा ॥          卐 श्री गणेशाय नमः 卐          ॥ पितृ देवताभ्यो नमः ॥\nवक्रतुण्ड महाकाय, सुर्यकोटि समप्रभः।। निर्विघ्नं कुरुमें देव, सर्वकार्येषु सर्वदाः ।।',
              left: 20,
              top: 25,
              width: 488,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 13,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'center',
              lineHeight: 1.3,
              splitByGrapheme: false,
              name: 'Top Shlok'
            },
            {
              id: 'jhl1-blessing',
              type: 'textbox',
              text: 'माँ आशापुरा की असीम कृपा से\nभबा होकम स्व.श्रीमती जनी कुँवर व दाता होकम स्व.श्री सरदार सिंहजी झाला के शुभ आशीर्वाद से\nश्रीमती हंसा कुँवर एवं श्री पर्वत सिंहजी झाला अपने सुपुत्र',
              left: 20,
              top: 80,
              width: 488,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 12,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'center',
              lineHeight: 1.35,
              splitByGrapheme: false,
              name: 'Host Blessing'
            },
            {
              id: 'jhl1-groom',
              type: 'textbox',
              text: 'आयुष्मान लोकेन्द्र सिंह\n(देवेन्द्र सिंह)',
              left: 20,
              top: 155,
              width: 210,
              fontFamily: "'Rozha One', serif",
              fontSize: 26,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Groom'
            },
            {
              id: 'jhl1-sang',
              type: 'textbox',
              text: '🤝\nके ॥ परिणयोत्सव ॥ के',
              left: 220,
              top: 165,
              width: 90,
              fontFamily: "'Yatra One', cursive",
              fontSize: 13,
              fill: '#000000',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Sang'
            },
            {
              id: 'jhl1-bride',
              type: 'textbox',
              text: 'आयुष्मती नित्या कुंवर\n(ऋतुराज कुँवर)',
              left: 300,
              top: 155,
              width: 210,
              fontFamily: "'Rozha One', serif",
              fontSize: 26,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Bride'
            },
            {
              id: 'jhl1-bride-info',
              type: 'textbox',
              text: 'सुपुत्री श्रीमती एवं स्व. श्री नरपतसिंहजी\nठि. टामटिया राठौड़ (बांसवाड़ा)',
              left: 300,
              top: 230,
              width: 210,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 11,
              fill: '#000000',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Bride Parents'
            },
            {
              id: 'jhl1-invite',
              type: 'textbox',
              text: 'इस सुमधुर अवसर पर आयोजित सभी मांगलिक कार्यक्रम में पधारकर\nवर-वधु को शुभ आशीर्वाद प्रदान कर हमें अनुग्रहित करें ।',
              left: 30,
              top: 285,
              width: 468,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 13,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Invitation Line'
            },
            {
              id: 'jhl1-col-left',
              type: 'textbox',
              text: 'उत्तराकांक्षी :-\nश्रीमती एवं श्री पर्वत सिंहजी झाला\nठीकाना-साकोदरा, त.चिखली, जि.डूंगरपुर(राज.)\nमो. 7737409981, 9549510475\n\n♥ R & D ♥',
              left: 20,
              top: 340,
              width: 220,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 12,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'left',
              lineHeight: 1.3,
              splitByGrapheme: false,
              name: 'Uttarakankshi'
            },
            {
              id: 'jhl1-col-right',
              type: 'textbox',
              text: 'दर्शनाभिलाषी :-\nस्व.श्री गजराज सिंह, अर्जुन सिंह\nसूर्य सिंह, रणजित सिंह, हरि सिंह, राजेन्द्र सिंह\nविनोद सिंह, विक्रम सिंह, करण सिंह, संदीप सिंह\nशिव सिंह, दिप सिंह, राय सिंह, मयंकराज, युवराज\nएवं समस्त झाला परिवार',
              left: 250,
              top: 340,
              width: 260,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 11,
              fill: '#000000',
              textAlign: 'left',
              lineHeight: 1.25,
              splitByGrapheme: false,
              name: 'Darshanabhilashi'
            },
            {
              id: 'jhl1-swagat',
              type: 'textbox',
              text: 'स्वागतकर्ता :-\nफुफोसा होकम स्व.नारायण सिंह जी राठौड़(डूंगरपुर)\nफुफोसा होकम स्व.अनार सिंहजी चौहान (ओबरी)\nफुफोसा होकम नारायण सिंहजी (वमासा), ज.सा.पर्वत सिंह परमार(टिटोई)\nज.सा.प्रहलाद सिंह बारोड़(चिखली), ज.सा.विक्रम सिंह कितावत(पिपलादा)',
              left: 20,
              top: 550,
              width: 488,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 11,
              fill: '#000000',
              textAlign: 'center',
              lineHeight: 1.3,
              splitByGrapheme: false,
              name: 'Swagatkarta'
            },
            {
              id: 'jhl1-footer',
              type: 'textbox',
              text: '[ जलद प्रिन्टर्स साकोदरा, 9982151938 ]',
              left: 64,
              top: 760,
              width: 400,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 13,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Jalad Printers Imprint'
            }
          ]
        }
      },
      {
        id: 'p-jhala-2',
        name: 'Page 2: मांगलिक कार्यक्रम व बाल मनुहार',
        canvasJson: {
          version: '5.3.0',
          objects: [
            {
              id: 'jhl2-bg',
              type: 'rect',
              left: 0,
              top: 0,
              width: 528,
              height: 816,
              fill: '#FFFFFF',
              stroke: '#000000',
              strokeWidth: 2,
              selectable: false,
              name: 'Page 2 Background'
            },
            {
              id: 'jhl2-header',
              type: 'textbox',
              text: '卐 मांगलिक कार्यक्रम 卐',
              left: 64,
              top: 25,
              width: 400,
              fontFamily: "'Rozha One', serif",
              fontSize: 26,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Program Header'
            },
            // 4 Program Badges
            {
              id: 'jhl2-ev-1',
              type: 'textbox',
              text: '【 छोटा गणेश 】\nदि. 26.04.2023, बुधवार\nसमय- प्रातः 11 बजे',
              left: 20,
              top: 75,
              width: 220,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 13,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Chhota Ganesh'
            },
            {
              id: 'jhl2-ev-2',
              type: 'textbox',
              text: '【 बड़ा गणेश 】\nदि. 30.04.2023, रविवार\nसमय- प्रातः 9 से 12 तक',
              left: 280,
              top: 75,
              width: 220,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 13,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Bada Ganesh'
            },
            {
              id: 'jhl2-ev-3',
              type: 'textbox',
              text: '【 ग्रह शान्ति, मंडप 】\nदि. 30.04.2023, रविवार\nसमय- दोपहर 1 बजे',
              left: 20,
              top: 165,
              width: 220,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 13,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Grah Shanti'
            },
            {
              id: 'jhl2-ev-4',
              type: 'textbox',
              text: '【 पाणिग्रहण संस्कार 】\nदि. 01.05.2023, सोमवार\nसमय- प्रातः 11 से 1:30 बजे तक',
              left: 280,
              top: 165,
              width: 220,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 13,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Panigrahan'
            },

            // Swaruchi Bhoj Box
            {
              id: 'jhl2-bhoj',
              type: 'textbox',
              text: '॥ स्वरुचि भोज ॥\nदि. 30 अप्रैल 2023, रविवार | समय- सांय 6 बजे से',
              left: 30,
              top: 260,
              width: 468,
              fontFamily: "'Rozha One', serif",
              fontSize: 22,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'center',
              lineHeight: 1.3,
              splitByGrapheme: false,
              name: 'Swaruchi Bhoj'
            },
            {
              id: 'jhl2-barat-note',
              type: 'textbox',
              text: 'बारात प्रस्थान- दिनांक 1 मई 2023, सोमवार प्रातः 7:30 बजे साकोदरा से टामटिया राठौड़ प्रस्थान करेगी।\nनोट- कृपया कपड़ा व्यवहार न करें।',
              left: 20,
              top: 335,
              width: 488,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 12,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Barat Departure'
            },
            // Nanihal Paksha & Bal Manuhar
            {
              id: 'jhl2-nanihal',
              type: 'textbox',
              text: 'ननिहाल पक्ष :-\nनानोसा होकम स्व.सव सिंहजी राणावत\nमामोसा होकम श्री राम सिंहजी\nकिशोर सिंहजी, राजेन्द्र सिंहजी\nरणवीर सिंहजी, एवं समस्त\nराणावत परिवार रोहनिया लक्ष्मण सिंह',
              left: 20,
              top: 400,
              width: 240,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 11,
              fill: '#000000',
              textAlign: 'left',
              lineHeight: 1.25,
              splitByGrapheme: false,
              name: 'Nanihal Paksha'
            },
            {
              id: 'jhl2-bal-manuhar',
              type: 'textbox',
              text: 'बाल मनुहार :-\nहीम सा, वंशराज, आर्यन, तनु\nसांची, मानवी, पुरुजीत\nमौर्य, मीतराज, अर्पिता, पूर्वाशी\n\nHeartly Invitation :-\nस्व. खुशबु कुँवर, निलु कुँवर,\nप्रहलाद सिंह बारोड, चिखली',
              left: 280,
              top: 400,
              width: 230,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 11,
              fill: '#000000',
              textAlign: 'left',
              lineHeight: 1.25,
              splitByGrapheme: false,
              name: 'Bal Manuhar'
            },
            {
              id: 'jhl2-footer',
              type: 'textbox',
              text: '[ जलद प्रिन्टर्स साकोदरा, 9982151938 ]',
              left: 64,
              top: 760,
              width: 400,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 13,
              fontWeight: 'bold',
              fill: '#000000',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Jalad Printers Imprint'
            }
          ]
        }
      }
    ]
  },
  // 1. Royal Rajputana Shubh Vivah (Fixed Exact Coordinates, Independent Widths, Real Layout)
  {
    id: 'tmpl-royal-rajputana',
    title: 'Royal Rajputana Shubh Vivah (शाही विवाह)',
    category: 'Hindu Wedding',
    thumbnail: 'royal-maroon',
    width: 672,
    height: 940,
    tags: ['royal', 'rajputana', 'shubh vivah', 'maroon', 'gold', 'traditional'],
    active: true,
    createdAt: 1700000100000,
    pages: [
      {
        id: 'p1',
        name: 'Cover & Invitation',
        canvasJson: {
          version: '5.3.0',
          objects: [
            // Background Layer (Exact 672 × 940 canvas fill)
            {
              id: 'raj-bg-rect',
              type: 'rect',
              left: 0,
              top: 0,
              width: 672,
              height: 940,
              fill: '#6B0F1A',
              selectable: false,
              name: 'Royal Maroon Velvet Background'
            },
            // Outer Gold Border (20px inset)
            {
              id: 'raj-border-outer',
              type: 'rect',
              left: 20,
              top: 20,
              width: 632,
              height: 900,
              stroke: '#D4AF37',
              strokeWidth: 3,
              fill: 'transparent',
              rx: 12,
              selectable: false,
              name: 'Golden Zari Outer Border'
            },
            // Inner Filigree Line (32px inset)
            {
              id: 'raj-border-inner',
              type: 'rect',
              left: 32,
              top: 32,
              width: 608,
              height: 876,
              stroke: '#D4AF37',
              strokeWidth: 1.5,
              strokeDashArray: [6, 4],
              fill: 'transparent',
              rx: 8,
              selectable: false,
              name: 'Inner Filigree Line'
            },

            // ---------------- TOP SECTION ----------------
            // Ganesh Header Shlok
            {
              id: 'raj-shlok-top',
              type: 'textbox',
              text: '॥ श्री गणेशाय नमः ॥',
              left: 116,
              top: 50,
              width: 440,
              fontFamily: "'Rozha One', serif",
              fontSize: 22,
              fill: '#FFD700',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Ganesh Shlok'
            },
            // Ganesh Vandana Sub-shlok
            {
              id: 'raj-shlok-sub',
              type: 'textbox',
              text: 'वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ। निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥',
              left: 66,
              top: 86,
              width: 540,
              fontFamily: "'Tiro Devanagari Hindi', serif",
              fontSize: 14,
              fill: '#FFE082',
              textAlign: 'center',
              lineHeight: 1.3,
              splitByGrapheme: false,
              name: 'Ganesh Vandana'
            },

            // ---------------- CENTER HEADING ----------------
            // Main Heading: शुभ विवाह
            {
              id: 'raj-main-heading',
              type: 'textbox',
              text: 'शुभ विवाह',
              left: 86,
              top: 130,
              width: 500,
              fontFamily: "'Rozha One', serif",
              fontSize: 56,
              fill: '#FFD700',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Main Heading'
            },
            // Sneha Aamantran Tagline
            {
              id: 'raj-tagline',
              type: 'textbox',
              text: '॥ सप्रेम स्नेह निमंत्रण ॥',
              left: 136,
              top: 205,
              width: 400,
              fontFamily: "'Yatra One', cursive",
              fontSize: 20,
              fill: '#FFE082',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Sneha Nimantran'
            },

            // ---------------- BRIDE & GROOM SECTION (SIDE BY SIDE) ----------------
            // Groom: आयुष (Left Column)
            {
              id: 'raj-groom-name',
              type: 'textbox',
              text: 'आयुष',
              left: 66,
              top: 255,
              width: 230,
              fontFamily: "'Rozha One', serif",
              fontSize: 38,
              fill: '#FFFFFF',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Groom Name'
            },
            {
              id: 'raj-groom-parents',
              type: 'textbox',
              text: '(सुपुत्र: श्रीमती सुनीता एवं श्री राजेश सिंह)',
              left: 46,
              top: 305,
              width: 270,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 13,
              fill: '#F5EBE1',
              textAlign: 'center',
              lineHeight: 1.2,
              splitByGrapheme: false,
              name: 'Groom Parents'
            },
            // Center Connector: संग
            {
              id: 'raj-couple-sang',
              type: 'textbox',
              text: 'संग',
              left: 311,
              top: 265,
              width: 50,
              fontFamily: "'Great Vibes', cursive",
              fontSize: 34,
              fill: '#FFD700',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Sang Connector'
            },
            // Bride: प्रियंका (Right Column)
            {
              id: 'raj-bride-name',
              type: 'textbox',
              text: 'प्रियंका',
              left: 376,
              top: 255,
              width: 230,
              fontFamily: "'Rozha One', serif",
              fontSize: 38,
              fill: '#FFFFFF',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Bride Name'
            },
            {
              id: 'raj-bride-parents',
              type: 'textbox',
              text: '(सुपुत्री: श्रीमती कविता एवं श्री विक्रम सिंह)',
              left: 356,
              top: 305,
              width: 270,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 13,
              fill: '#F5EBE1',
              textAlign: 'center',
              lineHeight: 1.2,
              splitByGrapheme: false,
              name: 'Bride Parents'
            },

            // ---------------- INVITATION TEXT ----------------
            {
              id: 'raj-invitation-body',
              type: 'textbox',
              text: 'परम पिता परमेश्वर की असीम कृपा से हमारे परिवार में शुभ विवाह के पावन अवसर पर आप सपरिवार सादर आमंत्रित हैं। आपकी गरिमामयी उपस्थिति नवदम्पति के लिए मंगलकारी होगी।',
              left: 66,
              top: 360,
              width: 540,
              fontFamily: "'Tiro Devanagari Hindi', serif",
              fontSize: 15,
              fill: '#FDFBF7',
              textAlign: 'center',
              lineHeight: 1.4,
              splitByGrapheme: false,
              name: 'Invitation Body'
            },

            // ---------------- PROGRAM & SCHEDULE ----------------
            {
              id: 'raj-program-header',
              type: 'textbox',
              text: '॥ मांगलिक कार्यक्रम ॥',
              left: 186,
              top: 445,
              width: 300,
              fontFamily: "'Rozha One', serif",
              fontSize: 22,
              fill: '#FFD700',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Program Header'
            },
            {
              id: 'raj-program-schedule',
              type: 'textbox',
              text: '• हल्दी एवं मेहंदी: प्रातः १०:०० बजे  |  • बारात आगमन: सायं ०७:०० बजे\n• पाणिग्रहण संस्कार: रात्रि ०९:१५ बजे  |  • प्रीतिभोज: सायं ०८:०० बजे',
              left: 66,
              top: 485,
              width: 540,
              fontFamily: "'Noto Serif Devanagari', serif",
              fontSize: 14,
              fill: '#FFE082',
              textAlign: 'center',
              lineHeight: 1.5,
              splitByGrapheme: false,
              name: 'Program Schedule'
            },

            // ---------------- DATE & VENUE ----------------
            {
              id: 'raj-wedding-date',
              type: 'textbox',
              text: 'शुक्रवार, १२ दिसंबर २०२६',
              left: 86,
              top: 555,
              width: 500,
              fontFamily: "'Rozha One', serif",
              fontSize: 24,
              fill: '#FFD700',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Wedding Date'
            },
            {
              id: 'raj-venue-text',
              type: 'textbox',
              text: '॥ मांगलिक स्थल ॥\nशाही राजमहल पैलेस, सिविल लाइन्स, जयपुर (राज.)',
              left: 86,
              top: 605,
              width: 500,
              fontFamily: "'Tiro Devanagari Hindi', serif",
              fontSize: 16,
              fill: '#FFFFFF',
              textAlign: 'center',
              lineHeight: 1.3,
              splitByGrapheme: false,
              name: 'Venue Text'
            },

            // ---------------- BOTTOM: FAMILY & RSVP ----------------
            {
              id: 'raj-bal-manuhar',
              type: 'textbox',
              text: '"भेज रहा हूँ स्नेह निमंत्रण प्रियवर तुम्हें बुलाने को,\nहे मानस के राजहंस तुम भूल ना जाना आने को।"',
              left: 86,
              top: 695,
              width: 500,
              fontFamily: "'Yatra One', cursive",
              fontSize: 14,
              fill: '#F5EBE1',
              textAlign: 'center',
              lineHeight: 1.3,
              splitByGrapheme: false,
              name: 'Bal Manuhar'
            },
            {
              id: 'raj-family-rsvp',
              type: 'textbox',
              text: 'विनीत: समस्त राठौड़ एवं शेखावत परिवार\nदर्शनाभिलाषी: सर्वमित्र मंडल एवं स्नेहीजन  |  मो.: +91 98765 43210',
              left: 86,
              top: 775,
              width: 500,
              fontFamily: "'Mukta', sans-serif",
              fontSize: 14,
              fill: '#D4AF37',
              textAlign: 'center',
              lineHeight: 1.4,
              splitByGrapheme: false,
              name: 'Family RSVP'
            }
          ]
        }
      }
    ]
  },

  // 2. Vedic Sandalwood Patrika
  {
    id: 'tmpl-vedic-sandalwood',
    title: 'Vedic Sandalwood Patrika (पारंपरिक लग्न पत्रिका)',
    category: 'Hindu Wedding',
    thumbnail: 'vedic-cream',
    width: 672,
    height: 940,
    tags: ['vedic', 'patrika', 'cream', 'red', 'sanskrit'],
    active: true,
    createdAt: 1700000101000,
    pages: [
      {
        id: 'p1',
        name: 'Vedic Patrika Cover',
        canvasJson: {
          version: '5.3.0',
          objects: [
            {
              id: 'ved-bg',
              type: 'rect',
              left: 0,
              top: 0,
              width: 672,
              height: 940,
              fill: '#FFFDF7',
              selectable: false,
              name: 'Cream Raw Silk Background'
            },
            {
              id: 'ved-border',
              type: 'rect',
              left: 20,
              top: 20,
              width: 632,
              height: 900,
              stroke: '#8B0000',
              strokeWidth: 4,
              fill: 'transparent',
              rx: 8,
              name: 'Maroon Vedic Border'
            },
            {
              id: 'ved-shlok',
              type: 'textbox',
              text: '॥ ॐ श्री गणेशाय नमः ॥',
              left: 86,
              top: 60,
              width: 500,
              fontFamily: "'Rozha One', serif",
              fontSize: 26,
              fill: '#8B0000',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Top Shlok'
            },
            {
              id: 'ved-heading',
              type: 'textbox',
              text: 'सप्रेम निमंत्रण',
              left: 86,
              top: 130,
              width: 500,
              fontFamily: "'Rozha One', serif",
              fontSize: 48,
              fill: '#B8860B',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Heading'
            },
            {
              id: 'ved-couple',
              type: 'textbox',
              text: 'रोहन  संग  रिया',
              left: 86,
              top: 240,
              width: 500,
              fontFamily: "'Rozha One', serif",
              fontSize: 44,
              fill: '#8B0000',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Couple Heading'
            },
            {
              id: 'ved-body',
              type: 'textbox',
              text: 'मान्यवर, परमपिता परमात्मा की अनुकम्पा से हमारे सुपुत्र का पाणिग्रहण संस्कार संपन्न होना सुनिश्चित हुआ है। आपकी गरिमामयी उपस्थिति सादर प्रार्थनीय है।',
              left: 76,
              top: 360,
              width: 520,
              fontFamily: "'Tiro Devanagari Hindi', serif",
              fontSize: 18,
              fill: '#3E2723',
              textAlign: 'center',
              lineHeight: 1.4,
              splitByGrapheme: false,
              name: 'Body Letter'
            },
            {
              id: 'ved-venue',
              type: 'textbox',
              text: 'कार्यक्रम स्थल: वृंदावन हेरिटेज गार्डन, दिल्ली रोड\nदिनांक: रविवार, २५ नवम्बर २०२६',
              left: 86,
              top: 550,
              width: 500,
              fontFamily: "'Noto Serif Devanagari', serif",
              fontSize: 18,
              fill: '#8B0000',
              textAlign: 'center',
              lineHeight: 1.4,
              splitByGrapheme: false,
              name: 'Venue Info'
            }
          ]
        }
      }
    ]
  },

  // 3. Royal Nikah Mubarak
  {
    id: 'tmpl-nikah-mubarak',
    title: 'Royal Nikah Mubarak (शाही निकाह)',
    category: 'Muslim Wedding',
    thumbnail: 'emerald-gold',
    width: 672,
    height: 940,
    tags: ['nikah', 'muslim', 'emerald', 'gold', 'bismillah'],
    active: true,
    createdAt: 1700000102000,
    pages: [
      {
        id: 'p1',
        name: 'Nikah Mubarak Invitation',
        canvasJson: {
          version: '5.3.0',
          objects: [
            {
              id: 'nikah-bg',
              type: 'rect',
              left: 0,
              top: 0,
              width: 672,
              height: 940,
              fill: '#064E3B',
              selectable: false,
              name: 'Emerald Green Background'
            },
            {
              id: 'nikah-border',
              type: 'rect',
              left: 30,
              top: 30,
              width: 612,
              height: 880,
              stroke: '#D4AF37',
              strokeWidth: 3,
              fill: 'transparent',
              rx: 16,
              name: 'Golden Arch Inset'
            },
            {
              id: 'nikah-bismillah',
              type: 'textbox',
              text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
              left: 86,
              top: 80,
              width: 500,
              fontFamily: "'Tiro Devanagari Hindi', serif",
              fontSize: 30,
              fill: '#FFD700',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Bismillah'
            },
            {
              id: 'nikah-title',
              type: 'textbox',
              text: 'NIKAH CEREMONY',
              left: 86,
              top: 170,
              width: 500,
              fontFamily: "'Cinzel Decorative', serif",
              fontSize: 32,
              fill: '#FFE082',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Nikah Title'
            },
            {
              id: 'nikah-couple',
              type: 'textbox',
              text: 'Zayan & Anam',
              left: 86,
              top: 290,
              width: 500,
              fontFamily: "'Great Vibes', cursive",
              fontSize: 64,
              fill: '#FFD700',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Couple Names'
            },
            {
              id: 'nikah-body',
              type: 'textbox',
              text: 'Request the pleasure of your company\nto celebrate the auspicious Nikah of their beloved children',
              left: 86,
              top: 420,
              width: 500,
              fontFamily: "'Playfair Display', serif",
              fontSize: 18,
              fill: '#FFFFFF',
              textAlign: 'center',
              lineHeight: 1.4,
              splitByGrapheme: false,
              name: 'Invitation Paragraph'
            },
            {
              id: 'nikah-venue',
              type: 'textbox',
              text: 'Saturday, 18th December 2026\nat The Royal Palms Grand Ballroom, Mumbai',
              left: 86,
              top: 580,
              width: 500,
              fontFamily: "'Poppins', sans-serif",
              fontSize: 18,
              fill: '#FFE082',
              textAlign: 'center',
              lineHeight: 1.3,
              splitByGrapheme: false,
              name: 'Date Venue'
            }
          ]
        }
      }
    ]
  },

  // 4. Modern Ring Ceremony / Sagai
  {
    id: 'tmpl-engagement-sagai',
    title: 'Ring Ceremony & Engagement (सगाई समारोह)',
    category: 'Engagement',
    thumbnail: 'navy-rose-gold',
    width: 672,
    height: 940,
    tags: ['engagement', 'ring ceremony', 'sagai', 'navy', 'rose gold'],
    active: true,
    createdAt: 1700000103000,
    pages: [
      {
        id: 'p1',
        name: 'Ring Ceremony Card',
        canvasJson: {
          version: '5.3.0',
          objects: [
            {
              id: 'eng-bg',
              type: 'rect',
              left: 0,
              top: 0,
              width: 672,
              height: 940,
              fill: '#0F172A',
              selectable: false,
              name: 'Midnight Navy Background'
            },
            {
              id: 'eng-title',
              type: 'textbox',
              text: 'ENGAGEMENT CEREMONY',
              left: 86,
              top: 100,
              width: 500,
              fontFamily: "'Cinzel Decorative', serif",
              fontSize: 26,
              fill: '#F48FB1',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Header'
            },
            {
              id: 'eng-couple',
              type: 'textbox',
              text: 'Kabir & Meera',
              left: 86,
              top: 220,
              width: 500,
              fontFamily: "'Great Vibes', cursive",
              fontSize: 66,
              fill: '#FFD700',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Names'
            },
            {
              id: 'eng-body',
              type: 'textbox',
              text: 'We invite you to celebrate our new beginning\nas we exchange rings and promises of forever',
              left: 86,
              top: 360,
              width: 500,
              fontFamily: "'Playfair Display', serif",
              fontSize: 18,
              fill: '#E2E8F0',
              textAlign: 'center',
              lineHeight: 1.4,
              splitByGrapheme: false,
              name: 'Message'
            },
            {
              id: 'eng-venue',
              type: 'textbox',
              text: 'November 20, 2026 • 7:00 PM Onwards\nLeela Palace Ballroom, Bengaluru',
              left: 86,
              top: 520,
              width: 500,
              fontFamily: "'Poppins', sans-serif",
              fontSize: 18,
              fill: '#F48FB1',
              textAlign: 'center',
              lineHeight: 1.3,
              splitByGrapheme: false,
              name: 'Venue'
            }
          ]
        }
      }
    ]
  },

  // 5. Haldi Ceremony Festive Utsav
  {
    id: 'tmpl-haldi-utsav',
    title: 'Haldi Ceremony Festive Utsav (हल्दी उत्सव)',
    category: 'Haldi',
    thumbnail: 'haldi-yellow',
    width: 672,
    height: 940,
    tags: ['haldi', 'yellow', 'genda', 'festive', 'dhol'],
    active: true,
    createdAt: 1700000104000,
    pages: [
      {
        id: 'p1',
        name: 'Haldi Invitation',
        canvasJson: {
          version: '5.3.0',
          objects: [
            {
              id: 'haldi-bg',
              type: 'rect',
              left: 0,
              top: 0,
              width: 672,
              height: 940,
              fill: '#FEF08A',
              selectable: false,
              name: 'Yellow Haldi Background'
            },
            {
              id: 'haldi-title',
              type: 'textbox',
              text: '॥ शुभ हल्दी उत्सव ॥',
              left: 86,
              top: 80,
              width: 500,
              fontFamily: "'Rozha One', serif",
              fontSize: 42,
              fill: '#B45309',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Haldi Title'
            },
            {
              id: 'haldi-sub',
              type: 'textbox',
              text: 'Haldi & Phoolon Ki Holi',
              left: 86,
              top: 155,
              width: 500,
              fontFamily: "'Playfair Display', serif",
              fontSize: 28,
              fill: '#D97706',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Subtitle'
            },
            {
              id: 'haldi-couple',
              type: 'textbox',
              text: 'Aarav & Diya',
              left: 86,
              top: 270,
              width: 500,
              fontFamily: "'Great Vibes', cursive",
              fontSize: 60,
              fill: '#92400E',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Couple'
            },
            {
              id: 'haldi-shlok',
              type: 'textbox',
              text: 'पीले रंग के परिधान में सजकर आइए,\nहल्दी के पावन रंग में खुशियाँ मनाइए!',
              left: 86,
              top: 410,
              width: 500,
              fontFamily: "'Yatra One', cursive",
              fontSize: 22,
              fill: '#78350F',
              textAlign: 'center',
              lineHeight: 1.4,
              splitByGrapheme: false,
              name: 'Haldi Shlok'
            },
            {
              id: 'haldi-venue',
              type: 'textbox',
              text: 'प्रातः १०:०० बजे | सनशाइन कोर्टयार्ड, उदयपुर',
              left: 86,
              top: 550,
              width: 500,
              fontFamily: "'Noto Serif Devanagari', serif",
              fontSize: 20,
              fill: '#B45309',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Haldi Time'
            }
          ]
        }
      }
    ]
  },

  // 6. Mehndi Ki Raat
  {
    id: 'tmpl-mehndi-raat',
    title: 'Mehndi Ki Raat & Sangeet (मेहंदी की रात)',
    category: 'Mehndi',
    thumbnail: 'teal-henna',
    width: 672,
    height: 940,
    tags: ['mehndi', 'sangeet', 'teal', 'henna', 'dance'],
    active: true,
    createdAt: 1700000105000,
    pages: [
      {
        id: 'p1',
        name: 'Mehndi Invitation',
        canvasJson: {
          version: '5.3.0',
          objects: [
            {
              id: 'mhn-bg',
              type: 'rect',
              left: 0,
              top: 0,
              width: 672,
              height: 940,
              fill: '#134E4A',
              selectable: false,
              name: 'Teal Henna Background'
            },
            {
              id: 'mhn-title',
              type: 'textbox',
              text: 'MEHNDI & SANGEET NIGHT',
              left: 86,
              top: 100,
              width: 500,
              fontFamily: "'Cinzel Decorative', serif",
              fontSize: 28,
              fill: '#2DD4BF',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Title'
            },
            {
              id: 'mhn-tagline',
              type: 'textbox',
              text: 'रिया के हाथों में सजेगी साजन की मेहंदी',
              left: 86,
              top: 200,
              width: 500,
              fontFamily: "'Rozha One', serif",
              fontSize: 28,
              fill: '#FFD700',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Hindi Tagline'
            },
            {
              id: 'mhn-desc',
              type: 'textbox',
              text: 'Join us for an evening of music, henna & dance!',
              left: 86,
              top: 340,
              width: 500,
              fontFamily: "'Playfair Display', serif",
              fontSize: 20,
              fill: '#F0FDFA',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'English Info'
            },
            {
              id: 'mhn-venue',
              type: 'textbox',
              text: 'Thursday, Dec 10 • 6:30 PM Onwards\nGrand Chhatrapati Lawn, Pune',
              left: 86,
              top: 490,
              width: 500,
              fontFamily: "'Poppins', sans-serif",
              fontSize: 18,
              fill: '#2DD4BF',
              textAlign: 'center',
              lineHeight: 1.3,
              splitByGrapheme: false,
              name: 'Time Venue'
            }
          ]
        }
      }
    ]
  },

  // 7. Grand Royal Reception
  {
    id: 'tmpl-royal-reception',
    title: 'Grand Royal Reception (भव्य प्रीतिभोज)',
    category: 'Reception',
    thumbnail: 'purple-gold',
    width: 672,
    height: 940,
    tags: ['reception', 'preetibhoj', 'purple', 'gold', 'royal'],
    active: true,
    createdAt: 1700000106000,
    pages: [
      {
        id: 'p1',
        name: 'Reception Invitation',
        canvasJson: {
          version: '5.3.0',
          objects: [
            {
              id: 'rcp-bg',
              type: 'rect',
              left: 0,
              top: 0,
              width: 672,
              height: 940,
              fill: '#3B0764',
              selectable: false,
              name: 'Deep Royal Purple Background'
            },
            {
              id: 'rcp-header',
              type: 'textbox',
              text: 'WEDDING RECEPTION',
              left: 86,
              top: 100,
              width: 500,
              fontFamily: "'Cinzel Decorative', serif",
              fontSize: 30,
              fill: '#E9D8A6',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Header'
            },
            {
              id: 'rcp-sub',
              type: 'textbox',
              text: '॥ प्रीतिभोज एवं स्वागत ॥',
              left: 86,
              top: 180,
              width: 500,
              fontFamily: "'Rozha One', serif",
              fontSize: 36,
              fill: '#FFD700',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Subheader'
            },
            {
              id: 'rcp-names',
              type: 'textbox',
              text: 'Vikram & Ananya',
              left: 86,
              top: 310,
              width: 500,
              fontFamily: "'Great Vibes', cursive",
              fontSize: 62,
              fill: '#FFFFFF',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Names'
            },
            {
              id: 'rcp-inv',
              type: 'textbox',
              text: 'Warmly invite you to dinner and celebrations',
              left: 86,
              top: 450,
              width: 500,
              fontFamily: "'Playfair Display', serif",
              fontSize: 18,
              fill: '#E9D8A6',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Dinner Text'
            },
            {
              id: 'rcp-venue',
              type: 'textbox',
              text: 'December 15, 2026 • 8:00 PM\nITC Grand Bharat, Gurugram',
              left: 86,
              top: 560,
              width: 500,
              fontFamily: "'Poppins', sans-serif",
              fontSize: 18,
              fill: '#FFD700',
              textAlign: 'center',
              lineHeight: 1.3,
              splitByGrapheme: false,
              name: 'Details'
            }
          ]
        }
      }
    ]
  },

  // 8. Shubh Tilak & Lagan Patrika
  {
    id: 'tmpl-tilak-lagan',
    title: 'Shubh Tilak & Lagan Patrika (शुभ तिलक)',
    category: 'Tilak',
    thumbnail: 'saffron-maroon',
    width: 672,
    height: 940,
    tags: ['tilak', 'sagan', 'saffron', 'maroon', 'traditional'],
    active: true,
    createdAt: 1700000107000,
    pages: [
      {
        id: 'p1',
        name: 'Tilak Ceremony',
        canvasJson: {
          version: '5.3.0',
          objects: [
            {
              id: 'tlk-bg',
              type: 'rect',
              left: 0,
              top: 0,
              width: 672,
              height: 940,
              fill: '#7C2D12',
              selectable: false,
              name: 'Saffron Maroon Background'
            },
            {
              id: 'tlk-title',
              type: 'textbox',
              text: '॥ शुभ तिलक संस्कार ॥',
              left: 86,
              top: 100,
              width: 500,
              fontFamily: "'Rozha One', serif",
              fontSize: 40,
              fill: '#FFD700',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Title'
            },
            {
              id: 'tlk-boy',
              type: 'textbox',
              text: 'आयु. देवेश का तिलक समारोह',
              left: 86,
              top: 240,
              width: 500,
              fontFamily: "'Yatra One', cursive",
              fontSize: 32,
              fill: '#FFFFFF',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Boy Name'
            },
            {
              id: 'tlk-bless',
              type: 'textbox',
              text: 'शुभ लग्न एवं सगन के पावन अवसर पर आपकी स्नेहमयी उपस्थिति सादर प्रार्थनीय है।',
              left: 86,
              top: 380,
              width: 500,
              fontFamily: "'Tiro Devanagari Hindi', serif",
              fontSize: 18,
              fill: '#FED7AA',
              textAlign: 'center',
              lineHeight: 1.4,
              splitByGrapheme: false,
              name: 'Blessing Text'
            },
            {
              id: 'tlk-venue',
              type: 'textbox',
              text: 'शुभ दिनांक: ५ दिसंबर २०२६ | प्रातः ११:०० बजे\nस्थान: होटल क्लार्क्स अवध, लखनऊ',
              left: 86,
              top: 540,
              width: 500,
              fontFamily: "'Noto Serif Devanagari', serif",
              fontSize: 18,
              fill: '#FFD700',
              textAlign: 'center',
              lineHeight: 1.3,
              splitByGrapheme: false,
              name: 'Venue Info'
            }
          ]
        }
      }
    ]
  },

  // 9. Gujarati Lagan Kankotri
  {
    id: 'tmpl-gujarati-kankotri',
    title: 'Royal Gujarati Lagan Kankotri (શુભ લગ્ન કંકોત્રી)',
    category: 'Hindu Wedding',
    thumbnail: 'kankotri-red',
    width: 672,
    height: 940,
    tags: ['gujarati', 'kankotri', 'lagan', 'red', 'gold', 'ahmedabad'],
    active: true,
    createdAt: 1700000108000,
    pages: [
      {
        id: 'p1',
        name: 'Kankotri Cover',
        canvasJson: {
          version: '5.3.0',
          objects: [
            {
              id: 'kkt-bg',
              type: 'rect',
              left: 0,
              top: 0,
              width: 672,
              height: 940,
              fill: '#831843',
              selectable: false,
              name: 'Kankotri Red Background'
            },
            {
              id: 'kkt-ganesh',
              type: 'textbox',
              text: '॥ શ્રી ગણેશાય નમઃ ॥',
              left: 86,
              top: 80,
              width: 500,
              fontFamily: "'Noto Serif Gujarati', serif",
              fontSize: 28,
              fill: '#FFD700',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Gujarati Ganesh'
            },
            {
              id: 'kkt-title',
              type: 'textbox',
              text: 'શુભ લગ્ન કંકોત્રી',
              left: 86,
              top: 170,
              width: 500,
              fontFamily: "'Noto Serif Gujarati', serif",
              fontSize: 48,
              fill: '#FFFFFF',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Kankotri Title'
            },
            {
              id: 'kkt-couple',
              type: 'textbox',
              text: 'ચિ. ચિરાગ  સંગ  ચિ. પાયલ',
              left: 86,
              top: 290,
              width: 500,
              fontFamily: "'Noto Serif Gujarati', serif",
              fontSize: 34,
              fill: '#FFD700',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Gujarati Couple'
            },
            {
              id: 'kkt-body',
              type: 'textbox',
              text: 'સ્નેહી શ્રી, અમારા આંગણે રૂડા અવસરનું માંગલિક આયોજન કરેલ છે, તો આપ સર્વે સપરિવાર પધારી નવદંપતીને આશીર્વાદ આપશો.',
              left: 86,
              top: 410,
              width: 500,
              fontFamily: "'Noto Serif Gujarati', serif",
              fontSize: 18,
              fill: '#FCE7F3',
              textAlign: 'center',
              lineHeight: 1.4,
              splitByGrapheme: false,
              name: 'Gujarati Letter'
            },
            {
              id: 'kkt-venue',
              type: 'textbox',
              text: 'શુભ લગ્ન તારીખ: રવિવાર, ૨૭ ડિસેમ્બર ૨૦૨૬\nસ્થળ: કર્ણાવતી ક્લબ, એસ.જી. હાઇવે, અમદાવાદ',
              left: 86,
              top: 560,
              width: 500,
              fontFamily: "'Noto Serif Gujarati', serif",
              fontSize: 18,
              fill: '#FFD700',
              textAlign: 'center',
              lineHeight: 1.3,
              splitByGrapheme: false,
              name: 'Gujarati Venue'
            }
          ]
        }
      }
    ]
  },

  // 10. South Indian Kalyanam
  {
    id: 'tmpl-kalyanam',
    title: 'South Indian Temple Kalyanam (சுப கல்யாணம்)',
    category: 'Hindu Wedding',
    thumbnail: 'kanjeevaram-gold',
    width: 672,
    height: 940,
    tags: ['kalyanam', 'south indian', 'temple', 'kanjeevaram', 'gold'],
    active: true,
    createdAt: 1700000109000,
    pages: [
      {
        id: 'p1',
        name: 'Kalyanam Invitation',
        canvasJson: {
          version: '5.3.0',
          objects: [
            {
              id: 'kly-bg',
              type: 'rect',
              left: 0,
              top: 0,
              width: 672,
              height: 940,
              fill: '#500724',
              selectable: false,
              name: 'Kanjeevaram Silk Maroon Background'
            },
            {
              id: 'kly-header',
              type: 'textbox',
              text: '॥ SRI MAHALAKSHMI PRASANNA ॥',
              left: 86,
              top: 80,
              width: 500,
              fontFamily: "'Cinzel Decorative', serif",
              fontSize: 22,
              fill: '#FFD700',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Shlok Header'
            },
            {
              id: 'kly-title',
              type: 'textbox',
              text: 'SUBHA MUHURTHAM',
              left: 86,
              top: 150,
              width: 500,
              fontFamily: "'Cinzel Decorative', serif",
              fontSize: 34,
              fill: '#FFFFFF',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Title'
            },
            {
              id: 'kly-names',
              type: 'textbox',
              text: 'Karthik & Swathi',
              left: 86,
              top: 270,
              width: 500,
              fontFamily: "'Great Vibes', cursive",
              fontSize: 64,
              fill: '#FFD700',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Couple Names'
            },
            {
              id: 'kly-sub',
              type: 'textbox',
              text: 'Request the pleasure of your blessings and presence\non the sacred wedding ceremony of their children',
              left: 86,
              top: 410,
              width: 500,
              fontFamily: "'Playfair Display', serif",
              fontSize: 18,
              fill: '#FDF2F8',
              textAlign: 'center',
              lineHeight: 1.4,
              splitByGrapheme: false,
              name: 'Subtext'
            },
            {
              id: 'kly-venue',
              type: 'textbox',
              text: 'Date: Sunday, 14th Feb 2026 | Muhurtham: 7:30 AM to 9:00 AM\nVenue: Sri Sankara Hall, TTK Road, Chennai',
              left: 86,
              top: 550,
              width: 500,
              fontFamily: "'Poppins', sans-serif",
              fontSize: 17,
              fill: '#FFD700',
              textAlign: 'center',
              lineHeight: 1.3,
              splitByGrapheme: false,
              name: 'Venue Info'
            }
          ]
        }
      }
    ]
  }
];

// Procedurally generate templates 11 through 20 with explicit widths
const generateAdditionalTemplates = (): TemplateItem[] => {
  const extraConfigs = [
    { id: '11', title: 'Shubh Mundan Sanskar (मुंडन संस्कार)', cat: 'Mundan', bg: '#0284C7', textBg: '#E0F2FE', mainText: '॥ शुभ मुंडन संस्कार ॥' },
    { id: '12', title: 'Griha Pravesh & Vastu Shanti (गृह प्रवेश)', cat: 'Religious', bg: '#854D0E', textBg: '#FEF3C7', mainText: '॥ गृह प्रवेश एवं वास्तु शांति ॥' },
    { id: '13', title: 'Golden 50th Wedding Anniversary (स्वर्ण जयंती)', cat: 'Anniversary', bg: '#713F12', textBg: '#FEF08A', mainText: 'Golden Anniversary Celebration' },
    { id: '14', title: 'Royal Prince 1st Birthday (प्रथम जन्मोत्सव)', cat: 'Birthday', bg: '#1E3A8A', textBg: '#DBEAFE', mainText: 'Happy 1st Birthday Prince' },
    { id: '15', title: 'Jaipur Destination Wedding (गुलाबी नगरी)', cat: 'Hindu Wedding', bg: '#9F1239', textBg: '#FFE4E6', mainText: '॥ मांगलिक परिणयोत्सव ॥' },
    { id: '16', title: 'Pastel Floral Minimalist Card (सॉफ्ट फ्लोरल)', cat: 'Invitation', bg: '#065F46', textBg: '#D1FAE5', mainText: 'Together With Their Families' },
    { id: '17', title: 'Punjabi Anand Karaj (आनंद कारज)', cat: 'Hindu Wedding', bg: '#1E293B', textBg: '#E2E8F0', mainText: '॥ ੴ सतिगुर प्रसादि ॥' },
    { id: '18', title: 'Sangeet & Cocktail Night (संगीत संध्या)', cat: 'Haldi', bg: '#4C1D95', textBg: '#EDE9FE', mainText: 'Musical Sangeet & Cocktail Night' },
    { id: '19', title: 'Satyanarayan Mahapooja (सत्यनारायण कथा)', cat: 'Religious', bg: '#A16207', textBg: '#FEF9C3', mainText: '॥ श्री सत्यनारायण कथा एवं पूजन ॥' },
    { id: '20', title: 'Executive Wedding Invitation Card (क्लासिक इनविटेशन)', cat: 'Invitation', bg: '#312E81', textBg: '#E0E7FF', mainText: 'Wedding Celebration of Siddharth & Aditi' }
  ];

  return extraConfigs.map((cfg, idx) => ({
    id: `tmpl-sample-${cfg.id}`,
    title: cfg.title,
    category: cfg.cat as any,
    thumbnail: `theme-${cfg.id}`,
    width: 672,
    height: 940,
    tags: [cfg.cat.toLowerCase(), 'wedding', 'invitation', 'press', 'indian'],
    active: true,
    createdAt: 1700000110000 + idx * 1000,
    pages: [
      {
        id: `p-${cfg.id}`,
        name: 'Cover Page',
        canvasJson: {
          version: '5.3.0',
          objects: [
            {
              id: `bg-${cfg.id}`,
              type: 'rect',
              left: 0,
              top: 0,
              width: 672,
              height: 940,
              fill: cfg.bg,
              selectable: false,
              name: 'Background'
            },
            {
              id: `border-${cfg.id}`,
              type: 'rect',
              left: 20,
              top: 20,
              width: 632,
              height: 900,
              stroke: '#D4AF37',
              strokeWidth: 2.5,
              fill: 'transparent',
              rx: 10,
              name: 'Gold Border'
            },
            {
              id: `head-${cfg.id}`,
              type: 'textbox',
              text: cfg.mainText,
              left: 86,
              top: 130,
              width: 500,
              fontFamily: "'Rozha One', serif",
              fontSize: 34,
              fill: '#FFD700',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Main Heading'
            },
            {
              id: `names-${cfg.id}`,
              type: 'textbox',
              text: 'Aarav & Diya',
              left: 86,
              top: 280,
              width: 500,
              fontFamily: "'Great Vibes', cursive",
              fontSize: 58,
              fill: '#FFFFFF',
              textAlign: 'center',
              splitByGrapheme: false,
              name: 'Names'
            },
            {
              id: `desc-${cfg.id}`,
              type: 'textbox',
              text: 'Cordially invite you to celebrate this auspicious occasion\nwith your gracious presence and warm blessings.',
              left: 86,
              top: 420,
              width: 500,
              fontFamily: "'Playfair Display', serif",
              fontSize: 18,
              fill: cfg.textBg,
              textAlign: 'center',
              lineHeight: 1.4,
              splitByGrapheme: false,
              name: 'Invitation Text'
            },
            {
              id: `date-${cfg.id}`,
              type: 'textbox',
              text: 'Sunday, December 20, 2026 • 7:00 PM\nHotel Grand Heritage Resort',
              left: 86,
              top: 560,
              width: 500,
              fontFamily: "'Poppins', sans-serif",
              fontSize: 18,
              fill: '#FFD700',
              textAlign: 'center',
              lineHeight: 1.3,
              splitByGrapheme: false,
              name: 'Date Venue'
            }
          ]
        }
      }
    ]
  }));
};

export const ALL_TEMPLATES: TemplateItem[] = [
  ...SAMPLE_TEMPLATES,
  ...generateAdditionalTemplates()
];
