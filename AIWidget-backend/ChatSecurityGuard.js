/**
 * Klasa zabezpieczająca endpointy czatu AI przed nadużyciami i drenowaniem tokenów.
 */
class ChatSecurityGuard {
    static activeLocks = new Set();
    static rateLimitMap = new Map();
    static janitorTimer = null;

    static MAX_PROMPT_LENGTH = 1000;
    static HOURLY_LIMIT = 50;
    static MIN_INTERVAL_MS = 5000; // 5 sekund minimalnego odstępu
    static WINDOW_MS = 60 * 60 * 1000; // Okno 1 godziny
    static MAX_MESSAGES_PER_CHAT = 15;
    static IN_FLIGHT_TIMEOUT_MS = 60000; // 60 sekund maksymalnego czasu trwania zapytania

    /**
     * Middleware Express weryfikujący długość, współbieżność i limity zapytań.
     */
    static protect() {
        return (req, res, next) => {
            const ip = ChatSecurityGuard.extractClientIp(req);
            req.clientIp = ip;

            // Obsługa payloadu z POST (body) oraz GET (query)
            // Obsługuje zarówno parametr 'prompt', jak i 'message' używany w widgetach
            const prompt = req.body?.prompt ?? req.query?.prompt ?? req.body?.message ?? req.query?.message;
            const chatId = req.body?.chatId ?? req.query?.chatId;
            const userId = req.body?.userId ?? req.query?.userId ?? 'anon';

            // 1. Walidacja obecności i długości tekstu
            if (!prompt || typeof prompt !== 'string') {
                return res.status(400).json({ error: 'Pole "message" lub "prompt" jest wymagane i musi być tekstem.' });
            }

            const cleanPrompt = prompt.trim();
            if (cleanPrompt.length === 0) {
                return res.status(400).json({ error: 'Treść wiadomości nie może być pusta.' });
            }

            if (cleanPrompt.length > ChatSecurityGuard.MAX_PROMPT_LENGTH) {
                return res.status(400).json({
                    error: `Zbyt długa wiadomość. Maksymalna dozwolona liczba znaków wynosi ${ChatSecurityGuard.MAX_PROMPT_LENGTH}.`
                });
            }

            // 2. Blokada równoległych zapytań (in-flight lock)
            const lockKey = `${ip}:${userId}:${chatId || 'initial'}`;
            if (ChatSecurityGuard.activeLocks.has(lockKey)) {
                return res.status(429).json({
                    error: 'Trwa generowanie odpowiedzi na poprzednie pytanie. Poczekaj na zakończenie.'
                });
            }

            // 3. Sprawdzenie limitu częstości (5s minimalnego odstępu + max 50/h)
            const now = Date.now();
            const stats = ChatSecurityGuard.rateLimitMap.get(ip);

            if (stats) {
                // Weryfikacja minimalnego interwału
                if (now - stats.lastRequestAt < ChatSecurityGuard.MIN_INTERVAL_MS) {
                    const waitSec = Math.ceil((ChatSecurityGuard.MIN_INTERVAL_MS - (now - stats.lastRequestAt)) / 1000);
                    return res.status(429).json({
                        error: `Zbyt częste zapytania. Odczekaj ${waitSec}s.`
                    });
                }

                // Weryfikacja okna godzinnego
                if (stats.resetAt > now) {
                    if (stats.count >= ChatSecurityGuard.HOURLY_LIMIT) {
                        const minutesLeft = Math.ceil((stats.resetAt - now) / 60000);
                        return res.status(429).json({
                            error: `Przekroczono limit ${ChatSecurityGuard.HOURLY_LIMIT} zapytań na godzinę. Spróbuj za ${minutesLeft} min.`
                        });
                    }
                    stats.count++;
                    stats.lastRequestAt = now;
                } else {
                    // Reset okna po upływie godziny
                    ChatSecurityGuard.rateLimitMap.set(ip, {
                        count: 1,
                        resetAt: now + ChatSecurityGuard.WINDOW_MS,
                        lastRequestAt: now
                    });
                }
            } else {
                // Pierwsze zapytanie z tego adresu IP
                ChatSecurityGuard.rateLimitMap.set(ip, {
                    count: 1,
                    resetAt: now + ChatSecurityGuard.WINDOW_MS,
                    lastRequestAt: now
                });
            }

            // 4. Założenie blokady in-flight z auto-timeoutem zabezpieczającym
            ChatSecurityGuard.activeLocks.add(lockKey);

            let released = false;
            let lockTimeoutTimer = null;

            const release = () => {
                if (released) return;
                released = true;
                if (lockTimeoutTimer) {
                    clearTimeout(lockTimeoutTimer);
                    lockTimeoutTimer = null;
                }
                ChatSecurityGuard.activeLocks.delete(lockKey);
            };

            lockTimeoutTimer = setTimeout(release, ChatSecurityGuard.IN_FLIGHT_TIMEOUT_MS);

            // Zwalnianie zasobów po zakończeniu lub przerwaniu połączenia
            res.on('finish', release);
            res.on('close', release);

            // Dołączenie oczyszczonego tekstu do requestu
            req.sanitizedPrompt = cleanPrompt;
            if (req.body) {
                req.body.sanitizedPrompt = cleanPrompt;
                req.body.message = cleanPrompt;
            }
            if (req.query) {
                req.query.message = cleanPrompt;
            }

            next();
        };
    }

    /**
     * Sprawdzenie limitu 15 wiadomości użytkownika w tabeli PostgreSQL.
     * @param {import('pg').Pool} db Instancja puli połączeń pg
     * @param {string|number} chatId ID wątku w tabeli aiwn_chats
     * @returns {Promise<boolean>}
     */
    static async assertChatUnderLimit(db, chatId) {
        const query = `
      SELECT COUNT(*)::int AS total 
      FROM aiwn_messages 
      WHERE chat_id = $1 AND role = 'user'
    `;
        const result = await db.query(query, [chatId]);
        const messageCount = result.rows[0]?.total || 0;

        return messageCount < ChatSecurityGuard.MAX_MESSAGES_PER_CHAT;
    }

    /**
     * Uruchomienie cyklicznego sprzątania starych wpisów w pamięci RAM.
     * @param {number} intervalMs Interwał sprzątania (domyślnie 5 min)
     */
    static startJanitor(intervalMs = 300000) {
        if (this.janitorTimer) return;
        this.janitorTimer = setInterval(() => {
            const now = Date.now();
            for (const [ip, data] of this.rateLimitMap.entries()) {
                if (data.resetAt <= now) {
                    this.rateLimitMap.delete(ip);
                }
            }
        }, intervalMs);

        if (this.janitorTimer && typeof this.janitorTimer.unref === 'function') {
            this.janitorTimer.unref();
        }
    }

    /**
     * Zatrzymanie mechanizmu czyszczącego (dla graceful shutdown)
     */
    static stopJanitor() {
        if (this.janitorTimer) {
            clearInterval(this.janitorTimer);
            this.janitorTimer = null;
        }
    }

    /**
     * Pobranie prawdziwego adresu IP klienta z uwzględnieniem nagłówków Nginxa.
     * @param {import('express').Request} req
     * @returns {string}
     */
    static extractClientIp(req) {
        const forwarded = req.headers['x-forwarded-for'];
        if (typeof forwarded === 'string') {
            return forwarded.split(',')[0].trim();
        }
        const realIp = req.headers['x-real-ip'];
        if (typeof realIp === 'string') {
            return realIp.trim();
        }
        return req.ip || req.socket?.remoteAddress || 'unknown';
    }
}

module.exports = { ChatSecurityGuard };