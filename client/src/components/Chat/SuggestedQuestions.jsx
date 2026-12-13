import React from 'react';
import { HelpCircle, Sparkles } from 'lucide-react';
import { useTranslation } from '../../i18n';

export default function SuggestedQuestions({ onSelectQuestion, lastMessage = null }) {
  const { t, language } = useTranslation();

  const getContextualSuggestions = () => {
    if (!lastMessage || !lastMessage.content) {
      return t('home.demoQuestions') || [];
    }

    const text = lastMessage.content.toLowerCase();

    // Hindi Contextual Suggestions
    if (language === 'hi') {
      if (text.includes('फीस') || text.includes('शुल्क') || text.includes('fee') || text.includes('tuition') || text.includes('₹')) {
        return [
          'छात्रावास का शुल्क क्या है?',
          'B.Tech CSE की वार्षिक ट्यूशन फीस क्या है?',
          'फीस भुगतान की अंतिम तिथि और लेट फीस क्या है?'
        ];
      }
      if (text.includes('छात्रावास') || text.includes('कर्फ्यू') || text.includes('hostel') || text.includes('मेस')) {
        return [
          'मेस का समय क्या है?',
          'छात्रावास में आगंतुकों और आउट-पास के क्या नियम हैं?',
          'बायोमेट्रिक उपस्थिति का समय क्या है?'
        ];
      }
      if (text.includes('प्रवेश') || text.includes('admission') || text.includes('पात्रता')) {
        return [
          'B.Tech CSE में प्रवेश की पात्रता क्या है?',
          'काउंसलिंग के लिए आवश्यक दस्तावेजों की सूची क्या है?',
          'आवेदन की अंतिम तिथि कब है?'
        ];
      }
      return t('home.demoQuestions') || [];
    }

    // Telugu Contextual Suggestions
    if (language === 'te') {
      if (text.includes('ఫీజు') || text.includes('fee') || text.includes('tuition') || text.includes('₹')) {
        return [
          'హాస్టల్ ఫీజు ఎంత?',
          'B.Tech CSE వార్షిక ట్యూషన్ ఫీజు ఎంత?',
          'ఫీజు చెల్లింపు గడువు మరియు జరిమానా ఎంత?'
        ];
      }
      if (text.includes('హాస్టల్') || text.includes('కర్ఫ్యూ') || text.includes('hostel') || text.includes('మెస్')) {
        return [
          'మెస్ వేళలు ఏమిటి?',
          'హాస్టల్ నిబంధనలు మరియు విజిటర్ పాలసీ ఏమిటి?',
          'బయోమెట్రిక్ హాజరు సమయాలు ఏమిటి?'
        ];
      }
      if (text.includes('అడ్మిషన్') || text.includes('admission') || text.includes('అర్హత')) {
        return [
          'B.Tech CSE అడ్మిషన్ అర్హతలు ఏమిటి?',
          'కౌన్సెలింగ్ తేదీలు మరియు అవసరమైన సర్టిఫికెట్లు ఏమిటి?',
          'దరఖాస్తుకు చివరి తేదీ ఎప్పుడు?'
        ];
      }
      return t('home.demoQuestions') || [];
    }

    // English Contextual Suggestions
    if (text.includes('fee') || text.includes('tuition') || text.includes('inr') || text.includes('₹')) {
      return [
        'What is the hostel fee structure?',
        'What is the B.Tech CSE annual tuition fee?',
        'What is the fee payment deadline & late penalty?'
      ];
    }
    if (text.includes('hostel') || text.includes('curfew') || text.includes('room') || text.includes('mess')) {
      return [
        'What are the mess meal timings?',
        'What is the hostel visitor and out-pass policy?',
        'What is the biometric attendance requirement?'
      ];
    }
    if (text.includes('admission') || text.includes('seat') || text.includes('eligibility') || text.includes('apply')) {
      return [
        'What are the B.Tech CSE eligibility criteria?',
        'What is the regular application deadline?',
        'What documents are required for admission counseling?'
      ];
    }

    return t('home.demoQuestions') || [];
  };

  const suggestions = getContextualSuggestions();

  return (
    <div className="w-full">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2.5">
        <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
        <span>{lastMessage ? 'Suggested Follow-up Questions' : t('chat.suggestedTopics')}</span>
      </div>

      <div className="flex flex-wrap gap-2">
        {Array.isArray(suggestions) && suggestions.map((q, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onSelectQuestion(q)}
            className="text-left text-xs px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-200 border border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-500/40 transition-all duration-150 hover:scale-[1.01] active:scale-[0.99] flex items-center gap-2 shadow-xs"
          >
            <HelpCircle className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
            <span>{q}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
