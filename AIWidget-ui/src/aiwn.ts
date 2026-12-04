// Global type declarations for jQuery types which are loaded via devDependencies
declare global {
  interface Window {
    AIWidgetNext: {
      init: (options: AIWidgetNextOptions) => void;
      open: () => void;
      close: () => void;
      toggle: () => void;
      sendMessage: (message: string) => void;
      openRegulationDocument?: (doc: RegulationDocRef) => void;
      translate?: (key: string) => string;
      i18n?: Record<string, { en: string; pl: string }>;
    };
    initAiwn: () => void;
    aiwn_i18n?: Record<string, { en: string; pl: string }>;
  }
}

const aiwn_i18n: Record<string, { en: string; pl: string }> = {
  // Regulations & Documents
  "OPEN_DOCUMENT": {
    "en": "Open document",
    "pl": "Otwórz dokument"
  },
  "REGULATION_BADGE_TITLE": {
    "en": "View regulation in document: %s",
    "pl": "Zobacz regulamin w dokumencie: %s"
  },
  "SUGGESTION_REGULATION": {
    "en": "Can I transport a bicycle on Polregio?",
    "pl": "Czy mogę przewieźć rower w POLREGIO?"
  },
  "MOCK_RESP_REGULATION": {
    "en": "Yes, bicycles can be transported on POLREGIO trains according to Taryfa punkt 4 and Regulamin Przewozu § 25. Folded bicycles in bags are transported free of charge.",
    "pl": "Tak, w pociągach POLREGIO można odpłatnie przewozić rowery zgodnie z Taryfa punkt 4 oraz Regulamin Przewozu § 25. Złożone rowery w pokrowcu nie podlegają opłacie."
  },

  // Banner
  "HELLO_BANNER_ALL_MAPS": {
    "pl": "Inne mapy",
    "en": "All maps"
  },
  "HELLO_BANNER_VIEW_TRAVEL": {
    "pl": "Podgląd",
    "en": "Preview"
  },

  // Titles & Subtitles
  "WIDGET_TITLE": {
    "en": "AI Travel Assistant",
    "pl": "Asystent Mapy AI"
  },
  "WIDGET_SUBTITLE": {
    "en": "Online",
    "pl": "Dostępny"
  },
  "WELCOME_MESSAGE": {
    "en": "Hello! I am your AI assistant for ShareMapTraveller. How can I help you plan your journey today?",
    "pl": "Witaj! Jestem Twoim asystentem podróży w ShareMapTraveller. Opowiedz mi o swoich planach podróży, a chętnie pomogę Ci je zaplanować i naniosę ciekawe miejsca na mapę!"
  },

  // Header & Controls
  "NEW_CHAT": {
    "en": "New Chat",
    "pl": "Nowy czat"
  },
  "START_NEW_CHAT": {
    "en": "Start a new conversation",
    "pl": "Rozpocznij nową rozmowę"
  },
  "LIMIT_REACHED_INFO": {
    "en": "Thank you for your insightful questions. If you have more, please start a new conversation.",
    "pl": "Dziekuje ci za wnikliwe pytania, jezeli masz jeszcze jakies rozpocznij nowa rozmowe"
  },
  "DELETE_CHAT": {
    "en": "Delete Active Chat",
    "pl": "Usuń aktywny czat"
  },
  "CLOSE": {
    "en": "Close",
    "pl": "Zamknij"
  },
  "SWITCH_CHAT": {
    "en": "Switch chat thread",
    "pl": "Zmień wątek czatu"
  },

  // Input & Suggestions
  "SUGGESTED_QUESTIONS": {
    "en": "Suggested Questions",
    "pl": "Sugerowane pytania"
  },
  "ASK_QUESTION": {
    "en": "Ask a question...",
    "pl": "Zadaj pytanie..."
  },
  "SUGGESTION_PLACES_CISNA": {
    "en": "give me interesting places near cisna?",
    "pl": "pokaż mi ciekawe miejsca w pobliżu cisnej"
  },
  "SUGGESTION_SHARE_MAP": {
    "en": "How do I share a map?",
    "pl": "Jak udostępnić mapę?"
  },
  "SUGGESTION_OFFLINE_MODE": {
    "en": "Is there an offline mode?",
    "pl": "Czy dostępny jest tryb offline?"
  },
  "SUGGESTION_CUSTOM_MARKERS": {
    "en": "How to add custom markers?",
    "pl": "Jak dodać własne znaczniki?"
  },

  // Map & Place Actions
  "SHOW_ON_MAP": {
    "en": "Show on map",
    "pl": "Pokaż na mapie"
  },
  "POLREGIO_SEARCH_TITLE": {
    "en": "Polregio Connection Search ID",
    "pl": "Identyfikator wyszukiwania połączenia Polregio"
  },
  "POLREGIO_SEARCH_LABEL": {
    "en": "Polregio Search:",
    "pl": "Połączenie Polregio:"
  },

  // Dialogs & Notifications
  "ENTER_CHAT_TITLE": {
    "en": "Enter a title for the new chat thread (or leave empty for default):",
    "pl": "Wprowadź tytuł nowego wątku czatu (lub pozostaw puste dla wartości domyślnej):"
  },
  "DEFAULT_CHAT_TITLE": {
    "en": "Default Chat",
    "pl": "Domyślny czat"
  },
  "CHAT_PREFIX": {
    "en": "Chat",
    "pl": "Czat"
  },
  "FAILED_CREATE_CHAT": {
    "en": "Failed to create a new chat thread.",
    "pl": "Nie udało się utworzyć nowego wątku czatu."
  },
  "CONFIRM_DELETE_CHAT": {
    "en": "Are you sure you want to delete \"%s\"?",
    "pl": "Czy na pewno chcesz usunąć \"%s\"?"
  },
  "THIS_CHAT": {
    "en": "this chat",
    "pl": "ten czat"
  },
  "FAILED_DELETE_CHAT": {
    "en": "Failed to delete chat thread.",
    "pl": "Nie udało się usunąć wątku czatu."
  },
  "CONNECTION_ERROR": {
    "en": "Sorry, I encountered an issue connecting to the servers. Please try again later.",
    "pl": "Przepraszamy, wystąpił problem z połączeniem z serwerem. Spróbuj ponownie później."
  },

  // Mock responses
  "MOCK_DEFAULT_REPLY": {
    "en": "I am a simple AI Widget mock helper. Try asking about 'ShareMapTraveller', 'offline mode', 'sharing maps', or 'custom markers'.",
    "pl": "Jestem prostym asystentem demonstracyjnym AI. Spróbuj zapytać o 'ShareMapTraveller', 'tryb offline', 'udostępnianie map' lub 'własne znaczniki'."
  },
  "MOCK_RESP_CISNA": {
    "en": "Cisna is a fantastic base for exploring the Bieszczady Mountains! Here are some interesting places nearby:\n\n* **Bieszczady National Park**: {'Bieszczady National Park','The third-largest national park in Poland, offering vast wilderness, hiking trails, and diverse wildlife',49.12,22.65} This expansive park is perfect for hiking, wildlife spotting, and enjoying untouched nature.\n* **Bieszczady Forest Railway (Majdan near Cisna)**: {'Bieszczady Forest Railway','Historic narrow-gauge railway offering scenic views',49.25,22.45} A historic narrow-gauge railway offering rides through the forests.\n* **Chatka Puchatka (Hut of Pooh)**: {'Chatka Puchatka','The highest located mountain hut in the Polish Bieszczady Mountains, offering basic accommodation and a unique atmosphere, popular with hikers',49.17,22.49} A rustic mountain hut located on Polonina Wetlinska, known for its unique atmosphere and as a resting point for hikers.",
    "pl": "Cisna to fantastyczna baza wypadowa w Bieszczady! Oto kilka ciekawych miejsc w pobliżu:\n\n* **Bieszczadzki Park Narodowy**: {'Bieszczadzki Park Narodowy','Trzeci co do wielkości park narodowy w Polsce, oferujący dziką przyrodę, szlaki górskie i różnorodną faunę',49.12,22.65} Rozległy park idealny na wędrówki, obserwację dzikiej przyrody i obcowanie z naturą.\n* **Bieszczadzka Kolejka Leśna (Majdan k. Cisnej)**: {'Bieszczadzka Kolejka Leśna','Zabytkowa kolej wąskotorowa, malownicze widoki',49.25,22.45} Wspaniała atrakcja oferująca przejażdżki zabytkowym pociągiem wąskotorowym przez lasy.\n* **Chatka Puchatka**: {'Chatka Puchatka','Najwyżej położone schronisko w polskich Bieszczadach, na Połoninie Wetlińskiej',49.17,22.49} Kultowe schronisko na Połoninie Wetlińskiej ze wspaniałą panoramą."
  },
  "MOCK_RESP_SHARE_MAP": {
    "en": "To share a map, open the map dashboard, click on the \"Share\" button in the upper right corner, and copy the unique link. You can also invite collaborators by adding their email addresses.",
    "pl": "Aby udostępnić mapę, otwórz panel mapy, kliknij przycisk „Udostępnij” w prawym górnym rogu i skopiuj unikalny link. Możesz także zaprosić współpracowników, wpisując ich adresy e-mail."
  },
  "MOCK_RESP_OFFLINE_MODE": {
    "en": "Yes! If you download your travel maps beforehand using our mobile application, you can view your maps, routes, and saved places offline without using cellular data.",
    "pl": "Tak! Jeśli pobierzesz swoje mapy podróży wcześniej za pomocą naszej aplikacji mobilnej, możesz przeglądać mapy, trasy i zapisane miejsca offline bez użycia danych komórkowych."
  },
  "MOCK_RESP_CUSTOM_MARKERS": {
    "en": "To add a custom marker, search for a location or click anywhere on the map grid. Select \"Add Point\" from the context menu, customize the icon and description, and click save.",
    "pl": "Aby dodać własny znacznik, wyszukaj lokalizację lub kliknij w dowolnym miejscu na mapie. Wybierz „Dodaj punkt” z menu kontekstowego, dostosuj ikonę i opis, a następnie kliknij Zapisz."
  }
};

function toUpperSnakeCase(str: string): string {
  return str.replace(/([A-Z])/g, '_$1').toUpperCase();
}

function getLanguage(): 'en' | 'pl' {
  const raw = (config.lang || config.forceLanguage || 'en').toLowerCase();
  return (raw === 'pl' || raw === 'polish') ? 'pl' : 'en';
}

function translate(key: string): string {
  const lang = getLanguage();
  const dict = (typeof window !== 'undefined' && window.aiwn_i18n)
    ? { ...aiwn_i18n, ...window.aiwn_i18n }
    : aiwn_i18n;

  const upperKey = key.toUpperCase();
  const snakeKey = toUpperSnakeCase(key);

  const entry = dict[key] || dict[upperKey] || dict[snakeKey];
  if (!entry) return key;

  return lang === 'pl' ? (entry.pl || entry.en) : (entry.en || entry.pl);
}

export interface RegulationDocRef {
  rawText: string;
  documentTitle: string;
  section?: string;
  filename?: string;
  page?: number | string;
  url?: string;
}

interface AIWidgetNextAdapter {
  onPlaceDetected?: (place: any) => void;
  onPlaceClicked?: (place: any) => void;
  clearPlaces?: () => void;
  onRegulationClicked?: (doc: RegulationDocRef) => void;
}

// Widget Options Interface
interface AIWidgetNextOptions {
  title?: string;
  subtitle?: string;
  welcomeMessage?: string;
  primaryColor?: string;
  theme?: 'light' | 'dark';
  fullScreen?: boolean;
  fullscreen?: boolean;
  suggestions?: string[];
  showSuggestions?: boolean;
  showChatSelector?: boolean;
  apiEndpoint?: string;
  mockDelay?: number;
  mockResponses?: { [key: string]: string } | ((message: string) => string);
  renderPlaceMetadata?: boolean;
  userId?: string;
  debugMode?: boolean;
  forceLanguage?: string;
  lang?: 'en' | 'pl' | string;
  kbPrefix?: string;
  regulationBaseUrl?: string;
  onMessageSent?: (msg: string) => void;
  onResponseReceived?: (response: string) => void;
  onRegulationClicked?: (doc: RegulationDocRef) => void;
  adapter?: AIWidgetNextAdapter;
}

// Config defaults
let config: AIWidgetNextOptions = {
  lang: 'en',
  title: 'AI Travel Assistant',
  subtitle: 'Online',
  welcomeMessage: 'Hello! I am your AI assistant for ShareMapTraveller. How can I help you plan your journey today?',
  primaryColor: '#6366f1',
  theme: 'light',
  fullScreen: false,
  renderPlaceMetadata: false,
  userId: 'user-123',
  debugMode: false,
  showSuggestions: false,
  showChatSelector: true,
  mockDelay: 1000,
  kbPrefix: 'https://dev.sharemap.org/files/Polregio/polregio_kb_pdf/',
  regulationBaseUrl: 'https://dev.sharemap.org/files/Polregio/polregio_kb_pdf/'
};

// State variables
let $container: JQuery<HTMLElement>;
let $backdrop: JQuery<HTMLElement>;
let $window: JQuery<HTMLElement>;
let $body: JQuery<HTMLElement>;
let $input: JQuery<HTMLTextAreaElement>;
let $launcher: JQuery<HTMLElement>;
let isWindowOpen = false;
let isTyping = false;
let chats: { id: number; user_id: string; title: string; created_at: string }[] = [];
let activeChatId: number | null = null;
let mockUserPromptsCount = 0;

// Inline SVG icons to avoid external dependencies
const icons = {
  launcher: `<svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-6H6V6h12v2z"/></svg>`,
  close: `<svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>`,
  minimize: `<svg viewBox="0 0 24 24"><path d="M19 13H5v-2h14v2z"/></svg>`,
  send: `<svg viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>`,
  add: `<svg viewBox="0 0 24 24"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>`,
  trash: `<svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>`
};

// Core functions
function init(options: AIWidgetNextOptions) {
  // Extend default config with user options
  config = { ...config, ...options };

  // Normalize fullScreen option (support both fullScreen and fullscreen)
  if (options.fullScreen !== undefined) {
    config.fullScreen = Boolean(options.fullScreen);
  } else if (options.fullscreen !== undefined) {
    config.fullScreen = Boolean(options.fullscreen);
  }

  // Resolve initial language parameter [en, pl]
  if (options.lang) {
    const l = options.lang.toLowerCase();
    config.lang = (l === 'pl' || l === 'polish') ? 'pl' : 'en';
  } else if (options.forceLanguage) {
    const l = options.forceLanguage.toLowerCase();
    config.lang = (l === 'pl' || l === 'polish') ? 'pl' : 'en';
  } else if (!config.lang) {
    config.lang = 'en';
  }
  config.forceLanguage = config.lang;

  // Set localized defaults if not explicitly provided in options
  if (!options.title) config.title = translate('WIDGET_TITLE');
  if (!options.subtitle) config.subtitle = translate('WIDGET_SUBTITLE');
  if (!options.welcomeMessage) config.welcomeMessage = translate('WELCOME_MESSAGE');
  if (!options.suggestions) {
    config.suggestions = [
      translate('SUGGESTION_PLACES_CISNA'),
      translate('SUGGESTION_SHARE_MAP'),
      translate('SUGGESTION_OFFLINE_MODE'),
      translate('SUGGESTION_CUSTOM_MARKERS')
    ];
  }

  const isPl = config.lang === 'pl';
  if (!options.mockResponses) {
    if (isPl) {
      config.mockResponses = {
        'pokaż mi ciekawe miejsca w pobliżu cisnej': translate('MOCK_RESP_CISNA'),
        'ciekawe miejsca': translate('MOCK_RESP_CISNA'),
        'cisna': translate('MOCK_RESP_CISNA'),
        'jak udostępnić mapę?': translate('MOCK_RESP_SHARE_MAP'),
        'udostępnij': translate('MOCK_RESP_SHARE_MAP'),
        'czy dostępny jest tryb offline?': translate('MOCK_RESP_OFFLINE_MODE'),
        'offline': translate('MOCK_RESP_OFFLINE_MODE'),
        'jak dodać własne znaczniki?': translate('MOCK_RESP_CUSTOM_MARKERS'),
        'znaczniki': translate('MOCK_RESP_CUSTOM_MARKERS')
      };
    } else {
      config.mockResponses = {
        'give me interesting places near cisna?': translate('MOCK_RESP_CISNA'),
        'cisna': translate('MOCK_RESP_CISNA'),
        'how do i share a map?': translate('MOCK_RESP_SHARE_MAP'),
        'is there an offline mode?': translate('MOCK_RESP_OFFLINE_MODE'),
        'how to add custom markers?': translate('MOCK_RESP_CUSTOM_MARKERS')
      };
    }
  }

  // Apply primary color variable and theme config at root elements
  applyStylesAndTheme();

  // Build and inject HTML structure
  createWidgetDOM();

  // Setup event listeners
  bindEvents();

  if (config.apiEndpoint) {
    loadChats();
  } else {
    // Hide chat selector, show static title
    $container.find('.aiwn-chat-selector-container').addClass('aiwn-hidden');
    $container.find('.aiwn-title-container').removeClass('aiwn-hidden');
    $body.empty();
    appendMessage(config.welcomeMessage || '', 'bot');
  }
}

function applyStylesAndTheme() {
  if (config.primaryColor) {
    document.documentElement.style.setProperty('--aiwn-primary', config.primaryColor);
    // Generate hover color (slightly darker - shorthand computation)
    document.documentElement.style.setProperty('--aiwn-primary-hover', adjustColorBrightness(config.primaryColor, -15));
    // Convert primary color to RGB string for box shadow transparency
    const rgb = hexToRgb(config.primaryColor);
    if (rgb) {
      document.documentElement.style.setProperty('--aiwn-primary-rgb', `${rgb.r}, ${rgb.g}, ${rgb.b}`);
    }
  }
}

function createWidgetDOM() {
  // Remove existing container if re-initializing
  $('.aiwn-widget-container').remove();
  isWindowOpen = false;

  const themeClass = config.theme === 'dark' ? 'aiwn-dark-theme' : '';
  const fullScreenClass = config.fullScreen ? 'aiwn-fullscreen' : '';

  const chatWindowHtml = `
        <!-- Chat Window -->
        <div class="aiwn-chat-window">
          <!-- Header -->
          <div class="aiwn-chat-header">
            <div class="aiwn-header-info">
              
              <div class="aiwn-chat-selector-container aiwn-hidden">
                <select class="aiwn-chat-select" title="${translate('switchChat')}"></select>
                <button class="aiwn-btn-add-chat" title="${translate('newChat')}">${icons.add}</button>
                <button class="aiwn-btn-delete-chat" title="${translate('deleteChat')}">${icons.trash}</button>
              </div>

              <div class="aiwn-title-container">
                <div class="aiwn-title">${config.title}</div>
                <div class="aiwn-status">${config.subtitle}</div>
              </div>
            </div>
            <div class="aiwn-header-actions">
              <button class="aiwn-btn-close" title="${translate('close')}">${icons.close}</button>
            </div>
          </div>
          
          <!-- Message Body -->
          <div class="aiwn-chat-body"></div>
          
          <!-- Quick Suggestions -->
          <div class="aiwn-suggestions-container">
            <div class="aiwn-suggestions-label">${translate('suggestedQuestions')}</div>
            <div class="aiwn-suggestions"></div>
          </div>
          
          <!-- Footer Input -->
          <div class="aiwn-chat-footer">
            <div class="aiwn-input-wrapper">
              <textarea class="aiwn-textarea" placeholder="${translate('askQuestion')}" rows="1"></textarea>
            </div>
            <button class="aiwn-send-btn" disabled>${icons.send}</button>
          </div>
        </div>
  `;

  const wrappedWindowHtml = config.fullScreen
    ? `<div class="aiwn-fullscreen-backdrop">${chatWindowHtml}</div>`
    : chatWindowHtml;

  const html = `
      <div class="aiwn-widget-container ${themeClass} ${fullScreenClass}">
        ${wrappedWindowHtml}
        
        <!-- Floating Launcher -->
        <button class="aiwn-launcher">
          <div class="aiwn-notification-badge"></div>
          <span class="aiwn-launcher-icon">${icons.launcher}</span>
        </button>
      </div>
    `;

  $('body').append(html);

  // Cache jQuery elements
  $container = $('.aiwn-widget-container');
  $backdrop = $container.find('.aiwn-fullscreen-backdrop');
  $window = $container.find('.aiwn-chat-window');
  $body = $container.find('.aiwn-chat-body');
  $input = $container.find('.aiwn-textarea') as JQuery<HTMLTextAreaElement>;
  $launcher = $container.find('.aiwn-launcher');

  // Generate suggested quick-replies
  const $suggestions = $container.find('.aiwn-suggestions');
  if (config.showSuggestions && config.suggestions && config.suggestions.length > 0) {
    config.suggestions.forEach(suggestion => {
      $suggestions.append(`<button class="aiwn-suggestion-pill">${suggestion}</button>`);
    });
  } else {
    $container.find('.aiwn-suggestions-container').hide();
  }
}

function bindEvents() {
  // Open/Close toggle via launcher
  $launcher.on('click', () => {
    toggle();
    $launcher.find('.aiwn-notification-badge').fadeOut();
  });

  // Close window action
  $container.find('.aiwn-btn-close').on('click', () => {
    close();
  });

  // Close when clicking the fullscreen backdrop outside the chat window
  $backdrop.on('click', (e) => {
    if (e.target === e.currentTarget) {
      close();
    }
  });

  // Close on Escape key when open in fullscreen mode
  $(document).off('keydown.aiwn').on('keydown.aiwn', (e) => {
    if (e.key === 'Escape' && isWindowOpen && config.fullScreen) {
      close();
    }
  });

  // Auto-growing input text-area and enabling/disabling send button
  $input.on('input', function () {
    const el = this;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 80) + 'px';

    const val = $(el).val() as string;
    const sendBtn = $container.find('.aiwn-send-btn');
    sendBtn.prop('disabled', val.trim().length === 0);
  });

  // Handle enter key submit (Shift+Enter inserts a new line)
  $input.on('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitMessage();
    }
  });

  // Click trigger on Send Button
  $container.find('.aiwn-send-btn').on('click', () => {
    submitMessage();
  });

  // Click handler for suggestion pills
  $container.on('click', '.aiwn-suggestion-pill', function () {
    const text = $(this).text();
    sendMessage(text);
  });

  // Chat dropdown change handler
  $container.find('.aiwn-chat-select').on('change', function () {
    const val = $(this).val() as string;
    const cid = parseInt(val, 10);
    if (!isNaN(cid)) {
      activeChatId = cid;
      loadHistory(cid);
    }
  });

  // Add Chat click handler
  $container.find('.aiwn-btn-add-chat').on('click', () => {
    let title = prompt(translate('enterChatTitle'));
    if (title === null) return;
    title = title.trim();
    createNewChat(title || undefined);
  });

  // Start New Chat action button click handler (delegated)
  $container.on('click', '.aiwn-btn-start-new-chat', function (e) {
    e.preventDefault();
    createNewChat();
  });

  // Delete Chat click handler
  $container.find('.aiwn-btn-delete-chat').on('click', () => {
    if (activeChatId === null) return;
    const activeChat = chats.find(c => c.id === activeChatId);
    const chatTitle = activeChat ? activeChat.title : translate('thisChat');
    if (!confirm(translate('confirmDeleteChat').replace('%s', chatTitle))) return;

    if (config.apiEndpoint) {
      $.ajax({
        url: `${config.apiEndpoint}/chats`,
        type: 'DELETE',
        data: {
          userId: config.userId,
          chatId: activeChatId,
          lang: config.lang,
          forceLanguage: config.forceLanguage || config.lang
        },
        dataType: 'json',
        success: () => {
          const deletedIndex = chats.findIndex(c => c.id === activeChatId);
          let nextChatId: number | undefined;
          if (chats.length > 1) {
            const nextIndex = deletedIndex > 0 ? deletedIndex - 1 : deletedIndex + 1;
            if (chats[nextIndex]) {
              nextChatId = chats[nextIndex].id;
            }
          }
          loadChats(nextChatId);
        },
        error: (xhr, status, error) => {
          console.error('[AIWidgetNext] Error deleting chat:', error);
          alert(translate('failedDeleteChat'));
        }
      });
    }
  });

  // Click handler for show on map buttons
  $container.on('click', '.aiwn-place-map-btn', function () {
    const placeDataStr = $(this).attr('data-place');
    if (placeDataStr) {
      try {
        const place = JSON.parse(decodeURIComponent(placeDataStr));
        console.log('[AIWidgetNext] Place map button clicked:', place);
        if (config.adapter && typeof config.adapter.onPlaceClicked === 'function') {
          try {
            config.adapter.onPlaceClicked(place);
          } catch (error) {
            console.error('[AIWidgetNext] Error in adapter.onPlaceClicked:', error);
          }
        }
      } catch (e) {
        console.error('[AIWidgetNext] Error parsing place data:', e);
      }
    }
  });

  // Click handler to select a response bubble
  $container.on('click', '.aiwn-message-bubble.aiwn-selectable', function () {
    selectResponse($(this));
  });

  // Click handler for regulation citations/badges
  $container.on('click', '.aiwn-regulation-badge', function (e) {
    e.preventDefault();
    e.stopPropagation();
    const rawData = $(this).attr('data-regulation');
    if (rawData) {
      try {
        const doc = JSON.parse(decodeURIComponent(rawData));
        openRegulationDocument(doc);
      } catch (err) {
        console.error('[AIWidgetNext] Failed to parse regulation data:', err);
      }
    }
  });
}

function toggle() {
  if (isWindowOpen) {
    close();
  } else {
    open();
  }
}

function open() {
  isWindowOpen = true;
  $backdrop.addClass('aiwn-open');
  $window.addClass('aiwn-open');
  $launcher.addClass('aiwn-active');
  setTimeout(() => {
    $input.focus();
  }, 200);
}

function close() {
  isWindowOpen = false;
  $backdrop.removeClass('aiwn-open');
  $window.removeClass('aiwn-open');
  $launcher.removeClass('aiwn-active');
}

function submitMessage() {
  const text = $input.val() as string;
  if (text.trim().length === 0 || isTyping) return;

  // Reset textarea sizing
  $input.val('');
  $input.css('height', 'auto');
  $container.find('.aiwn-send-btn').prop('disabled', true);

  sendMessage(text);
}

function sendMessage(text: string) {
  if (text.trim().length === 0) return;

  // Append user message bubble
  appendMessage(text, 'user');

  if (config.onMessageSent) {
    try {
      config.onMessageSent(text);
    } catch (error) {
      console.error('[AIWidgetNext] Error in onMessageSent callback:', error);
    }
  }

  // Trigger AI response trigger
  triggerBotResponse(text);
}

function appendMessage(text: string, sender: 'user' | 'bot'): JQuery<HTMLElement> {
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const messageClass = sender === 'user' ? 'aiwn-user' : 'aiwn-bot';

  // 1. Convert markdown (bold, lists) to HTML first
  let formattedText = parseMarkdown(text);
  let places: any[] = [];

  // 2. Parse geographical place metadata, action buttons, and regulation citations from bot replies
  if (sender === 'bot') {
    const extraction = processPlacesInText(formattedText);
    formattedText = extraction.cleanedText;
    places = extraction.places;
    formattedText = processRegulationCitations(formattedText);
  }

  const messageHtml = `
      <div class="aiwn-message ${messageClass}">
        <div class="aiwn-message-bubble">${formattedText}</div>
        <div class="aiwn-message-time">${time}</div>
      </div>
    `;

  const $msg = $(messageHtml);
  if (places.length > 0) {
    $msg.find('.aiwn-message-bubble').addClass('aiwn-selectable');
    $msg.data('places', places);
  }

  $body.append($msg);
  scrollToBottom();

  return $msg;
}

function selectResponse($bubble: JQuery<HTMLElement>) {
  const places = $bubble.closest('.aiwn-message').data('places') || [];

  // Deselect previous selected bubble
  $body.find('.aiwn-message-bubble').removeClass('aiwn-selected');

  // Select current bubble
  $bubble.addClass('aiwn-selected');

  // Dispatch clearPlaces
  if (config.adapter && typeof config.adapter.clearPlaces === 'function') {
    try {
      config.adapter.clearPlaces();
    } catch (error) {
      console.error('[AIWidgetNext] Error in adapter.clearPlaces:', error);
    }
  }

  // Dispatch onPlaceDetected for each place in the selected response
  if (config.adapter && typeof config.adapter.onPlaceDetected === 'function') {
    places.forEach(place => {
      try {
        config.adapter.onPlaceDetected(place);
      } catch (error) {
        console.error('[AIWidgetNext] Error in adapter.onPlaceDetected:', error);
      }
    });
  }
}

function triggerBotResponse(userMessage: string) {
  isTyping = true;
  showTypingIndicator();

  const normalizedMsg = userMessage.toLowerCase().trim();

  // Check if we use custom endpoint
  if (config.apiEndpoint) {
    $.ajax({
      url: config.apiEndpoint,
      type: 'GET',
      data: {
        message: userMessage,
        userId: config.userId,
        chatId: activeChatId || undefined,
        lang: config.lang,
        forceLanguage: config.forceLanguage || config.lang
      },
      dataType: 'json',
      success: (response) => {
        hideTypingIndicator();
        let reply = typeof response === 'string' ? response : (response.reply || response.message || translate('defaultChatTitle'));
        if (typeof response === 'object' && response.limitReached && !reply.includes('[action:new_chat]')) {
          reply += '\n\n[action:new_chat]';
        }
        const $msg = appendMessage(reply, 'bot');
        isTyping = false;

        // Auto-select if it has places
        if ($msg.data('places') && $msg.data('places').length > 0) {
          selectResponse($msg.find('.aiwn-message-bubble'));
        }

        if (config.onResponseReceived) {
          try {
            config.onResponseReceived(reply);
          } catch (error) {
            console.error('[AIWidgetNext] Error in onResponseReceived callback:', error);
          }
        }
      },
      error: (xhr, status, error) => {
        console.error('API request error:', error);
        hideTypingIndicator();
        const serverError = xhr.responseJSON && (xhr.responseJSON.error || xhr.responseJSON.message);
        appendMessage(serverError || translate('connectionError'), 'bot');
        isTyping = false;
      }
    });
    return;
  }

  // Default mock response processing
  setTimeout(() => {
    hideTypingIndicator();
    let reply = translate('MOCK_DEFAULT_REPLY');

    if (normalizedMsg.includes('rower') || normalizedMsg.includes('regulamin') || normalizedMsg.includes('taryf')) {
      reply = translate('MOCK_RESP_REGULATION');
    }

    mockUserPromptsCount++;
    if (mockUserPromptsCount > 15) {
      reply = `${translate('LIMIT_REACHED_INFO')}\n\n[action:new_chat]`;
    } else if (typeof config.mockResponses === 'function') {
      reply = config.mockResponses(userMessage);
    } else if (config.mockResponses && typeof config.mockResponses === 'object') {
      // Direct key mapping
      if (config.mockResponses[normalizedMsg]) {
        reply = config.mockResponses[normalizedMsg];
      } else {
        // Substring lookup
        const matchingKey = Object.keys(config.mockResponses).find(key => normalizedMsg.includes(key));
        if (matchingKey) {
          reply = config.mockResponses[matchingKey];
        }
      }
    }

    const $msg = appendMessage(reply, 'bot');
    isTyping = false;

    // Auto-select if it has places
    if ($msg.data('places') && $msg.data('places').length > 0) {
      selectResponse($msg.find('.aiwn-message-bubble'));
    }

    if (config.onResponseReceived) {
      try {
        config.onResponseReceived(reply);
      } catch (error) {
        console.error('[AIWidgetNext] Error in onResponseReceived callback:', error);
      }
    }
  }, config.mockDelay);
}

function showTypingIndicator() {
  $('.aiwn-typing-wrapper').remove();

  const indicatorHtml = `
      <div class="aiwn-message aiwn-bot aiwn-typing-wrapper">
        <div class="aiwn-message-bubble">
          <div class="aiwn-typing-indicator">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>
      </div>
    `;
  $body.append(indicatorHtml);
  scrollToBottom();
}

function hideTypingIndicator() {
  $('.aiwn-typing-wrapper').remove();
}

function scrollToBottom() {
  $body.animate({
    scrollTop: $body.prop('scrollHeight')
  }, 200);
}

function processPlacesInText(text: string): { cleanedText: string; places: any[] } {
  const places: any[] = [];

  const renderPin = (place: any) => {
    places.push(place);
    const placeJson = encodeURIComponent(JSON.stringify(place));
    const pinIconSvg = `<svg class="aiwn-pin-icon" viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>`;

    let debugBadge = '';
    if (config.debugMode) {
      const debugInfo = place.id ? `${place.id} | ${place.lat},${place.lng}` : `${place.lat},${place.lng}`;
      debugBadge = ` <span class="aiwn-debug-id" style="font-size: 10px; color: #ef4444; margin-left: 4px; font-family: monospace; font-weight: bold; background: #fee2e2; padding: 2px 4px; border-radius: 4px;">[${debugInfo}]</span>`;
    }

    const showOnMapTitle = translate('SHOW_ON_MAP');
    if (config.renderPlaceMetadata) {
      return `<strong class="aiwn-place-name">${place.name}</strong> - ${place.description} <button class="aiwn-place-map-btn" data-place="${placeJson}" title="${showOnMapTitle}">${pinIconSvg}</button>${debugBadge}`;
    }

    return `<button class="aiwn-place-map-btn" data-place="${placeJson}" title="${showOnMapTitle}">${pinIconSvg}</button>${debugBadge}`;
  };

  // 1. Match positional format: {'Name', 'Description', lat, lng, 'id'} or unquoted {Name, Description, lat, lng, id}
  const positionalRegex = /\{['"]?([^,'"\\]*?)['"]?\s*,\s*['"]?([^,'"\\]*?)['"]?\s*,\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)(?:\s*,\s*['"]?([^,'"\\]*?)['"]?)?\}/g;
  let cleanedText = text.replace(positionalRegex, (match, name, desc, latStr, lngStr, idStr) => {
    const lat = parseFloat(latStr);
    const lng = parseFloat(lngStr);
    const id = idStr ? idStr.replace(/\\'/g, "'").replace(/\\"/g, '"').trim() : undefined;
    const unescapedName = name.replace(/\\'/g, "'").replace(/\\"/g, '"').trim();
    const unescapedDesc = desc.replace(/\\'/g, "'").replace(/\\"/g, '"').trim();
    const place: any = { name: unescapedName, description: unescapedDesc, lat, lng };
    if (id) place.id = id;
    return renderPin(place);
  });

  // 2. Match key-value format: {name: ..., description: ..., lat: ..., lng: ..., id: ...}
  const kvRegex = /\{name:\s*['"]?([^,'"}]+)['"]?\s*,\s*description:\s*['"]?([^,'"}]+)['"]?\s*,\s*lat:\s*(-?\d+(?:\.\d+)?)\s*,\s*lng:\s*(-?\d+(?:\.\d+)?)(?:\s*,\s*id:\s*['"]?([^,'"}]+)['"]?)?\}/g;
  cleanedText = cleanedText.replace(kvRegex, (match, name, desc, latStr, lngStr, idStr) => {
    const lat = parseFloat(latStr);
    const lng = parseFloat(lngStr);
    const id = idStr ? idStr.trim() : undefined;
    const place: any = { name: name.trim(), description: desc.trim(), lat, lng };
    if (id) place.id = id;
    return renderPin(place);
  });

  // Clean up empty parentheses or brackets that might be left over around the tags
  cleanedText = cleanedText.replace(/\(\s*\)/g, '').replace(/\[\s*\]/g, '');

  // Format action buttons (e.g. [action:new_chat] or [action:new_chat:Custom Label])
  cleanedText = cleanedText.replace(/\[action:new_chat(?::([^\]]+))?\]/g, (match, customLabel) => {
    const label = customLabel ? customLabel.trim() : translate('START_NEW_CHAT');
    const addIconSvg = `<svg class="aiwn-action-icon" viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>`;
    return `<div class="aiwn-action-container"><button type="button" class="aiwn-btn-start-new-chat">${addIconSvg}<span>${label}</span></button></div>`;
  });

  // Format Polregio connection search ID chip if present
  cleanedText = cleanedText.replace(/\[polregio-search-id:\s*([a-zA-Z0-9_\-]+)\]/g, (match, searchId) => {
    return `<div class="aiwn-train-search-chip" title="${translate('POLREGIO_SEARCH_TITLE')}"><span class="aiwn-train-chip-icon">🚆</span> <span class="aiwn-train-chip-label">${translate('POLREGIO_SEARCH_LABEL')}</span> <code>${searchId}</code></div>`;
  });

  return { cleanedText, places };
}

// Canonical Polregio & Railway Regulation Documents Registry
const REGULATION_DOCS: Array<{
  filename: string;
  title: string;
  shortTitle: string;
  aliases: (string | RegExp)[];
}> = [
  {
    filename: 'Taryfa-przewozowa-TPR-obowiązująca-od-1-września-2026-r-.pdf',
    title: 'Taryfa Przewozowa (TPR) POLREGIO',
    shortTitle: 'Taryfa TPR',
    aliases: [/taryf/i, /\btpr\b/i]
  },
  {
    filename: 'Regulamin-Przewozu-RPR-obowiązujący-od-1-września-2026-r-.pdf',
    title: 'Regulamin Przewozu (RPR) POLREGIO',
    shortTitle: 'Regulamin RPR',
    aliases: [/regulamin\s+przewozu/i, /\brpr\b/i, /\bregulamin\b/i]
  },
  {
    filename: 'Regulamin-Kolejowych-Przewozów-Pasażerskich-Samorządu-Województwa-Wielkopolskiego---od-19-06-2026-r-.pdf',
    title: 'Regulamin Samorządu Województwa Wielkopolskiego',
    shortTitle: 'Regulamin Wielkopolska',
    aliases: [/wielkopol/i]
  },
  {
    filename: 'Tabela-uprawnień-do-ulgowych-przejazdów-koleją-w-komunikacji-krajowej-ważna-od-03-03-2025-r-.pdf',
    title: 'Tabela uprawnień do ulgowych przejazdów koleją (ulgi ustawowe)',
    shortTitle: 'Ulgi ustawowe',
    aliases: [/ulg/i, /uprawnie/i]
  },
  {
    filename: 'Regulamin-mPOLREGIO-obowiązujący-od-01-02-2026-r-.pdf',
    title: 'Regulamin aplikacji mPOLREGIO',
    shortTitle: 'mPOLREGIO',
    aliases: [/mpolregio/i]
  },
  {
    filename: 'Regulamin-sprzedaży-przez-Jakdojade-biletów-na-przejazd-pociągami-POLREGIO-ważny-od-1-lipca-2026-r-.pdf',
    title: 'Regulamin sprzedaży Jakdojade',
    shortTitle: 'Jakdojade',
    aliases: [/jakdojade/i]
  },
  {
    filename: 'ROZPORZĄDZENIE-PARLAMENTU-EUROPEJSKIEGO-I-RADY-UE-2021-782-z-dnia-29-kwietnia-2021-r-dotyczące-praw-i-obowiązków-pasażerów-w-ruchu-kolejowym-obowiązuje-od-07-06-2023-r-.pdf',
    title: 'Rozporządzenie UE 2021/782 (Prawa pasażerów)',
    shortTitle: 'UE 2021/782',
    aliases: [/2021\/782/i, /prawa\s+pasażer/i, /rozporządzen/i]
  },
  {
    filename: 'Ustawa---Prawo-przewozowe.pdf',
    title: 'Ustawa - Prawo przewozowe',
    shortTitle: 'Prawo przewozowe',
    aliases: [/prawo\s+przewozowe/i, /ustaw/i]
  },
  {
    filename: 'Zasady-i-warunki-stosowania-Wspólnego-Biletu-ZW-WB-od-3-lipca-2025-r-.pdf',
    title: 'Zasady Wspólnego Biletu (ZW-WB)',
    shortTitle: 'Wspólny Bilet',
    aliases: [/wspólny\s+bilet/i, /zw-wb/i]
  },
  {
    filename: 'SCIC-EWT-Szczegółowe-warunki-międzynarodowego-przewozu-na-podstawie-biletów-stosowanych-w-komunikacji-Wschód-Zachód-od-14-12-2025.pdf',
    title: 'Warunki międzynarodowe SCIC-EWT',
    shortTitle: 'SCIC-EWT',
    aliases: [/scic/i, /wschód-zachód/i]
  },
  {
    filename: 'Warunki-korzystania-z-Eurail-oraz-Interrail-2026.pdf',
    title: 'Warunki Eurail i Interrail',
    shortTitle: 'Eurail / Interrail',
    aliases: [/eurail/i, /interrail/i]
  },
  {
    filename: 'linie-8302-gueltig-von-20.12.2025-bis-06.04.2026-2-3.pdf',
    title: 'Warunki linii transgranicznej 8302',
    shortTitle: 'Linia 8302',
    aliases: [/8302/i]
  }
];

function escapeHtml(str: string): string {
  return (str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function findDocMetadata(identifier: string): { filename: string; title: string; shortTitle: string } | null {
  if (!identifier) return null;
  const clean = identifier.trim().toLowerCase();

  for (const doc of REGULATION_DOCS) {
    if (doc.filename.toLowerCase() === clean || doc.filename.toLowerCase().includes(clean)) {
      return doc;
    }
  }

  for (const doc of REGULATION_DOCS) {
    for (const alias of doc.aliases) {
      if (typeof alias === 'string') {
        if (clean.includes(alias.toLowerCase())) return doc;
      } else if (alias.test(identifier)) {
        return doc;
      }
    }
  }

  if (identifier.endsWith('.pdf')) {
    const fallbackTitle = identifier.replace(/\.pdf$/i, '').replace(/[-_]/g, ' ');
    return {
      filename: identifier,
      title: fallbackTitle,
      shortTitle: fallbackTitle
    };
  }

  return null;
}

function getKbPrefix(): string {
  const prefix = (config.kbPrefix || config.regulationBaseUrl || 'https://dev.sharemap.org/files/Polregio/polregio_kb_pdf/').trim();
  return prefix.endsWith('/') ? prefix : prefix + '/';
}

function buildRegulationUrl(doc: RegulationDocRef): string {
  const cleanBase = getKbPrefix();
  let targetUrl = doc.url;

  if (targetUrl) {
    if (targetUrl.startsWith('/polregio_kb_pdf/')) {
      targetUrl = cleanBase + targetUrl.substring('/polregio_kb_pdf/'.length);
    } else if (targetUrl.startsWith('polregio_kb_pdf/')) {
      targetUrl = cleanBase + targetUrl.substring('polregio_kb_pdf/'.length);
    }
  } else if (doc.filename) {
    targetUrl = cleanBase + encodeURIComponent(doc.filename);
    if (doc.page) {
      targetUrl += `#page=${doc.page}`;
    }
  }

  return targetUrl || '';
}

function openRegulationDocument(doc: RegulationDocRef): void {
  console.log('[AIWidgetNext] openRegulationDocument called with:', doc);

  // 1. Adapter callback
  if (config.adapter && typeof config.adapter.onRegulationClicked === 'function') {
    try {
      config.adapter.onRegulationClicked(doc);
      return;
    } catch (err) {
      console.error('[AIWidgetNext] Error in adapter.onRegulationClicked:', err);
    }
  }

  // 2. Options callback
  if (typeof config.onRegulationClicked === 'function') {
    try {
      config.onRegulationClicked(doc);
      return;
    } catch (err) {
      console.error('[AIWidgetNext] Error in config.onRegulationClicked:', err);
    }
  }

  // 3. Default behavior: open document in new tab
  const targetUrl = buildRegulationUrl(doc);

  if (targetUrl) {
    console.log('[AIWidgetNext] Opening regulation document in new tab:', targetUrl);
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  } else {
    console.warn('[AIWidgetNext] Could not determine target URL for regulation:', doc);
  }
}

function renderRegulationBadge(doc: RegulationDocRef): string {
  const targetUrl = buildRegulationUrl(doc);
  doc.url = targetUrl;

  const docJson = encodeURIComponent(JSON.stringify(doc));
  const lawIconSvg = `<svg class="aiwn-law-icon" viewBox="0 0 24 24"><path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/></svg>`;
  const extIconSvg = `<svg class="aiwn-ext-icon" viewBox="0 0 24 24"><path d="M19 19H5V5h7V3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z"/></svg>`;

  const sectionHtml = doc.section ? ` <span class="aiwn-regulation-section">${escapeHtml(doc.section)}</span>` : '';
  const tooltip = `${translate('OPEN_DOCUMENT')}: ${doc.documentTitle}${doc.section ? ` (${doc.section})` : ''}`;

  return `<a href="${targetUrl || '#'}" target="_blank" rel="noopener noreferrer" class="aiwn-regulation-badge" data-regulation="${docJson}" title="${tooltip}"><span class="aiwn-regulation-icon">${lawIconSvg}</span><span class="aiwn-regulation-label">${escapeHtml(doc.documentTitle)}</span>${sectionHtml}<span class="aiwn-regulation-ext-icon">${extIconSvg}</span></a>`;
}

function replaceInTextNodes(html: string, replacer: (text: string) => string): string {
  const tokens = html.split(/(<[^>]+>)/g);
  let inAnchor = false;
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (token.startsWith('<')) {
      if (/^<a\b/i.test(token)) inAnchor = true;
      if (/^<\/a>/i.test(token)) inAnchor = false;
    } else if (!inAnchor && token.trim().length > 0) {
      tokens[i] = replacer(token);
    }
  }
  return tokens.join('');
}

function processRegulationCitations(text: string): string {
  if (!text) return text;

  // 1. Explicit tags: [doc:Label|filename#page] or [regulation:Title|section|filename#page]
  text = text.replace(/\[(?:doc|regulation|citation):\s*([^|\]]+)(?:\|([^|\]]+))?(?:\|([^|\]]+))?\]/gi, (match, p1, p2, p3) => {
    let label = (p1 || '').trim();
    let section: string | undefined = undefined;
    let fileRef: string | undefined = undefined;
    let page: string | undefined = undefined;

    if (p3) {
      section = (p2 || '').trim();
      fileRef = (p3 || '').trim();
    } else if (p2) {
      fileRef = (p2 || '').trim();
    } else {
      fileRef = label;
    }

    if (fileRef && fileRef.includes('#page=')) {
      const parts = fileRef.split('#page=');
      fileRef = parts[0];
      page = parts[1];
    }

    const meta = findDocMetadata(fileRef || label) || findDocMetadata(label);
    const docTitle = meta ? meta.shortTitle : label;
    const filename = meta ? meta.filename : (fileRef && fileRef.endsWith('.pdf') ? fileRef : undefined);

    if (!section) {
      const matchSection = label.match(/\b(punkt|pkt\.?|§|art(?:ykuł|\.)?|tabel[ai]|tabeli\s+nr)\s*(\d+[a-z]?)/i);
      if (matchSection) {
        section = matchSection[0];
      }
    }

    const docRef: RegulationDocRef = {
      rawText: match,
      documentTitle: docTitle,
      section,
      filename,
      page
    };

    return renderRegulationBadge(docRef);
  });

  // 2. Gemini chunk-header style citations: [DOKUMENT: ...], [ROZDZIAŁ: ...], [§ 25 ...], punkt 1
  text = text.replace(/\[DOKUMENT:\s*([^\]]+)\]((?:,\s*\[[^\]]+\])*(?:,\s*punkt\s*\d+[a-z]?)?)/gi, (match, docName, rest) => {
    const meta = findDocMetadata(docName);
    const docTitle = meta ? meta.shortTitle : docName.trim();
    const filename = meta ? meta.filename : undefined;

    let section: string | undefined = undefined;
    let page: string | undefined = undefined;

    if (rest) {
      const pageMatch = rest.match(/\[STRONA:\s*(\d+)\]/i);
      if (pageMatch) page = pageMatch[1];

      const paraMatch = rest.match(/\[(§\s*\d+[a-z]?[^\]]*)\]/i) || rest.match(/\[(JEDNOSTKA:\s*[^\]]+)\]/i);
      const pointMatch = rest.match(/(?:punkt|pkt\.?)\s*(\d+[a-z]?)/i);

      if (paraMatch && pointMatch) {
        section = `${paraMatch[1].replace(/^JEDNOSTKA:\s*/i, '').trim()}, pkt ${pointMatch[1]}`;
      } else if (paraMatch) {
        section = paraMatch[1].replace(/^JEDNOSTKA:\s*/i, '').trim();
      } else if (pointMatch) {
        section = `punkt ${pointMatch[1]}`;
      }
    }

    const docRef: RegulationDocRef = {
      rawText: match,
      documentTitle: docTitle,
      section,
      filename,
      page
    };

    return renderRegulationBadge(docRef);
  });

  // 3. Natural references in text outside HTML tags
  text = replaceInTextNodes(text, (nodeText) => {
    // 3a. Taryfa / TPR: e.g. "Taryfa punkt 4", "Taryfą punkt 4", "TPR § 4", "Taryfa tabela nr 106"
    nodeText = nodeText.replace(
      /\b(Taryf(?:a|y|ie|ę|ą)(?:\s+przewozow(?:a|ej|ą))?(?:\s+TPR)?|TPR)\s*,?\s*(?:w\s+)?(punkt(?:u)?|pkt\.?|§|art(?:ykuł|\.)?|tabel(?:a|i|ę)?|tabeli\s+nr)\s*(\d+[a-z]?(?:\s*(?:i|oraz|,|-)\s*\d+[a-z]?)*)\b/gi,
      (match, docWord, typeWord, numWord) => {
        const meta = findDocMetadata('TPR');
        const docRef: RegulationDocRef = {
          rawText: match,
          documentTitle: meta ? meta.shortTitle : 'Taryfa TPR',
          section: `${typeWord} ${numWord}`,
          filename: meta ? meta.filename : 'Taryfa-przewozowa-TPR-obowiązująca-od-1-września-2026-r-.pdf'
        };
        return renderRegulationBadge(docRef);
      }
    );

    // 3b. Regulamin / RPR: e.g. "Regulamin punkt 4", "Regulamin Przewozu § 25", "RPR § 25", "Regulaminu § 14"
    nodeText = nodeText.replace(
      /\b(Regulamin(?:u|ie|em)?(?:\s+Przewozu)?(?:\s+POLREGIO)?|RPR)\s*,?\s*(?:w\s+)?(§|art(?:ykuł|\.)?|punkt(?:u)?|pkt\.?)\s*(\d+[a-z]?(?:\s*(?:i|oraz|,|-)\s*\d+[a-z]?)*)\b/gi,
      (match, docWord, typeWord, numWord) => {
        const meta = findDocMetadata('RPR');
        const docRef: RegulationDocRef = {
          rawText: match,
          documentTitle: meta ? meta.shortTitle : 'Regulamin RPR',
          section: `${typeWord} ${numWord}`,
          filename: meta ? meta.filename : 'Regulamin-Przewozu-RPR-obowiązujący-od-1-września-2026-r-.pdf'
        };
        return renderRegulationBadge(docRef);
      }
    );

    // 3c. Rozporządzenie UE 2021/782: e.g. "Rozporządzenie UE 2021/782 art. 17"
    nodeText = nodeText.replace(
      /\b(Rozporządzeni(?:e|a|u)?(?:\s+UE)?(?:\s*nr)?\s*(?:2021\/782)?)\s*,?\s*(art(?:ykuł|\.)?|punkt(?:u)?|pkt\.?)\s*(\d+[a-z]?)\b/gi,
      (match, docWord, typeWord, numWord) => {
        const meta = findDocMetadata('2021/782');
        const docRef: RegulationDocRef = {
          rawText: match,
          documentTitle: meta ? meta.shortTitle : 'Rozporządzenie UE 2021/782',
          section: `${typeWord} ${numWord}`,
          filename: meta ? meta.filename : undefined
        };
        return renderRegulationBadge(docRef);
      }
    );

    // 3d. Prawo przewozowe: e.g. "Prawo przewozowe art. 62"
    nodeText = nodeText.replace(
      /\b(Prawo\s+przewozowe|Prawa\s+przewozowego|Prawie\s+przewozowym|Ustaw(?:a|y|ie)\s+Prawo\s+przewozowe)\s*,?\s*(art(?:ykuł|\.)?|punkt(?:u)?|pkt\.?)\s*(\d+[a-z]?)\b/gi,
      (match, docWord, typeWord, numWord) => {
        const meta = findDocMetadata('prawo przewozowe');
        const docRef: RegulationDocRef = {
          rawText: match,
          documentTitle: meta ? meta.shortTitle : 'Prawo przewozowe',
          section: `${typeWord} ${numWord}`,
          filename: meta ? meta.filename : 'Ustawa---Prawo-przewozowe.pdf'
        };
        return renderRegulationBadge(docRef);
      }
    );

    // 3e. mPOLREGIO / Jakdojade / Wielkopolska / Wspólny Bilet
    nodeText = nodeText.replace(
      /\b(mPOLREGIO|Jakdojade|Wielkopolsk(?:a|iej|iem)|Wspóln(?:y|ego)\s+Bilet(?:u)?)\s*,?\s*(§|art(?:ykuł|\.)?|punkt(?:u)?|pkt\.?)\s*(\d+[a-z]?)\b/gi,
      (match, docWord, typeWord, numWord) => {
        const meta = findDocMetadata(docWord);
        const docRef: RegulationDocRef = {
          rawText: match,
          documentTitle: meta ? meta.shortTitle : docWord,
          section: `${typeWord} ${numWord}`,
          filename: meta ? meta.filename : undefined
        };
        return renderRegulationBadge(docRef);
      }
    );

    return nodeText;
  });

  return text;
}

// Color Utility Helpers
function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
  const fullHex = hex.replace(shorthandRegex, (m, r, g, b) => r + r + g + g + b + b);
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(fullHex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
}

function parseMarkdown(text: string): string {
  let html = text;

  // 1. Escape HTML to prevent XSS injection
  html = html
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // 2. Code blocks: ```js ... ``` -> <pre><code>...</code></pre>
  html = html.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');

  // 3. Inline code: `code` -> <code>code</code>
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');

  // 4. Bold text formatting: **text** -> <strong>text</strong>
  html = html.replace(/\*\*([\s\S]*?)\*\*/g, '<strong>$1</strong>');

  // 5. Links: [text](url) -> <a href="url" target="_blank" rel="noopener noreferrer">text</a>
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');

  // 6. Headings: ### Heading -> <h3>Heading</h3>
  html = html.replace(/^###\s+(.*)$/gm, '<h3>$1</h3>');
  html = html.replace(/^##\s+(.*)$/gm, '<h2>$1</h2>');
  html = html.replace(/^#\s+(.*)$/gm, '<h1>$1</h1>');

  // 7. Unordered and Ordered Lists
  const lines = html.split('\n');
  let inUl = false;
  let inOl = false;

  const processedLines = lines.map(line => {
    const ulMatch = line.match(/^(\s*)([*-])\s+(.*)$/);
    const olMatch = line.match(/^(\s*)(\d+)\.\s+(.*)$/);

    if (ulMatch) {
      const content = ulMatch[3];
      let prefix = '';
      if (inOl) {
        inOl = false;
        prefix += '</ol>';
      }
      if (!inUl) {
        inUl = true;
        prefix += '<ul>';
      }
      return prefix + '<li>' + content + '</li>';
    } else if (olMatch) {
      const content = olMatch[3];
      let prefix = '';
      if (inUl) {
        inUl = false;
        prefix += '</ul>';
      }
      if (!inOl) {
        inOl = true;
        prefix += '<ol>';
      }
      return prefix + '<li>' + content + '</li>';
    } else {
      let prefix = '';
      if (inUl) {
        inUl = false;
        prefix += '</ul>';
      }
      if (inOl) {
        inOl = false;
        prefix += '</ol>';
      }
      return prefix + line;
    }
  });

  if (inUl) processedLines.push('</ul>');
  if (inOl) processedLines.push('</ol>');

  html = processedLines.join('\n');

  // 8. Line breaks clean up
  html = html.replace(/\n/g, '<br>');
  html = html.replace(/<br><\/ul>/g, '</ul>');
  html = html.replace(/<ul><br>/g, '<ul>');
  html = html.replace(/<br><\/ol>/g, '</ol>');
  html = html.replace(/<ol><br>/g, '<ol>');
  html = html.replace(/<\/li><br>/g, '</li>');
  html = html.replace(/<li><br>/g, '<li>');
  html = html.replace(/<br><ul>/g, '<ul>');
  html = html.replace(/<\/ul><br>/g, '</ul>');
  html = html.replace(/<br><ol>/g, '<ol>');
  html = html.replace(/<\/ol><br>/g, '</ol>');

  return html;
}

function adjustColorBrightness(hex: string, percent: number): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;

  const R = Math.min(255, Math.max(0, rgb.r + (rgb.r * percent) / 100));
  const G = Math.min(255, Math.max(0, rgb.g + (rgb.g * percent) / 100));
  const B = Math.min(255, Math.max(0, rgb.b + (rgb.b * percent) / 100));

  const rHex = Math.round(R).toString(16).padStart(2, '0');
  const gHex = Math.round(G).toString(16).padStart(2, '0');
  const bHex = Math.round(B).toString(16).padStart(2, '0');

  return `#${rHex}${gHex}${bHex}`;
}

function createNewChat(title?: string) {
  if (config.apiEndpoint) {
    showTypingIndicator();
    $.ajax({
      url: `${config.apiEndpoint}/chats`,
      type: 'POST',
      data: {
        userId: config.userId,
        title: title || undefined,
        lang: config.lang,
        forceLanguage: config.forceLanguage || config.lang
      },
      dataType: 'json',
      success: (newChat) => {
        hideTypingIndicator();
        loadChats(newChat.id);
      },
      error: (xhr, status, error) => {
        console.error('[AIWidgetNext] Error creating chat:', error);
        hideTypingIndicator();
        alert(translate('failedCreateChat'));
      }
    });
  } else {
    activeChatId = Date.now();
    mockUserPromptsCount = 0;
    $body.empty();
    appendMessage(config.welcomeMessage || '', 'bot');
  }
}

function loadChats(selectedChatId?: number) {
  if (!config.apiEndpoint) return;

  const url = `${config.apiEndpoint}/chats`;
  $.ajax({
    url: url,
    type: 'GET',
    data: {
      userId: config.userId,
      lang: config.lang,
      forceLanguage: config.forceLanguage || config.lang
    },
    dataType: 'json',
    success: (data) => {
      chats = data;
      const $select = $container.find('.aiwn-chat-select');
      $select.empty();

      chats.forEach(chat => {
        $select.append(`<option value="${chat.id}">${chat.title}</option>`);
      });

      // Show container if showChatSelector is enabled
      if (config.showChatSelector !== false) {
        $container.find('.aiwn-chat-selector-container').removeClass('aiwn-hidden');
        $container.find('.aiwn-title-container').addClass('aiwn-hidden');
      } else {
        $container.find('.aiwn-chat-selector-container').addClass('aiwn-hidden');
        $container.find('.aiwn-title-container').removeClass('aiwn-hidden');
      }

      // Determine active chat ID
      if (selectedChatId && chats.some(c => c.id === selectedChatId)) {
        activeChatId = selectedChatId;
      } else if (chats.length > 0) {
        activeChatId = chats[0].id;
      } else {
        activeChatId = null;
      }

      if (activeChatId !== null) {
        $select.val(activeChatId.toString());
        loadHistory(activeChatId);
      }
    },
    error: (xhr, status, error) => {
      console.error('[AIWidgetNext] Error fetching chats:', error);
    }
  });
}

function loadHistory(chatId: number) {
  if (!config.apiEndpoint) return;

  $body.empty();
  showTypingIndicator();

  const url = `${config.apiEndpoint}/history`;
  $.ajax({
    url: url,
    type: 'GET',
    data: {
      userId: config.userId,
      chatId: chatId,
      lang: config.lang,
      forceLanguage: config.forceLanguage || config.lang
    },
    dataType: 'json',
    success: (messages: { role: string, content: string }[]) => {
      hideTypingIndicator();
      $body.empty();

      let $lastMsgWithPlaces: JQuery<HTMLElement> | null = null;
      if (messages.length === 0) {
        appendMessage(config.welcomeMessage || '', 'bot');
      } else {
        messages.forEach(msg => {
          const sender = msg.role === 'user' ? 'user' : 'bot';
          const $msg = appendMessage(msg.content, sender);
          if ($msg.data('places') && $msg.data('places').length > 0) {
            $lastMsgWithPlaces = $msg;
          }
        });
      }

      if ($lastMsgWithPlaces) {
        selectResponse(($lastMsgWithPlaces as JQuery<HTMLElement>).find('.aiwn-message-bubble'));
      }
    },
    error: (xhr, status, error) => {
      console.error('[AIWidgetNext] Error fetching history:', error);
      hideTypingIndicator();
      $body.empty();
      appendMessage(config.welcomeMessage || '', 'bot');
    }
  });
}

// Export API to global namespace for esbuild globalName wrapper
if (typeof window !== 'undefined') {
  window.aiwn_i18n = { ...aiwn_i18n, ...(window.aiwn_i18n || {}) };
  window.initAiwn = () => {
    window.AIWidgetNext = {
      init,
      open,
      close,
      toggle,
      sendMessage,
      openRegulationDocument,
      translate,
      i18n: aiwn_i18n
    };
  };
}

export {
  init,
  open,
  close,
  toggle,
  sendMessage,
  openRegulationDocument,
  translate,
  aiwn_i18n
};
