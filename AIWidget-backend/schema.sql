-- Schema for AIWidgetNext Chat Persistence

CREATE TABLE IF NOT EXISTS aiwn_chats (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    title VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS aiwn_messages (
    id SERIAL PRIMARY KEY,
    chat_id INTEGER NOT NULL REFERENCES aiwn_chats(id) ON DELETE CASCADE,
    user_id VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL, -- 'user' or 'model'
    content TEXT NOT NULL,
    ipaddress VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index user_id for faster chat lookups
CREATE INDEX IF NOT EXISTS idx_aiwn_chats_user_id ON aiwn_chats(user_id);
-- Index chat_id for faster message retrieval
CREATE INDEX IF NOT EXISTS idx_aiwn_messages_chat_id ON aiwn_messages(chat_id);
